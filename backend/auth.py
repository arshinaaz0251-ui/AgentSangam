import time
import secrets
import hashlib
import sqlite3

from fastapi import (
    APIRouter,
    HTTPException,
    Request,
    Response,
    Depends
)

from pydantic import BaseModel, EmailStr, Field
from pwdlib import PasswordHash

from database import get_db

from security_config import (
    ALLOWED_ORIGINS,
    SECURE_COOKIE,
    SIGNIN_LIMIT,
    SIGNIN_WINDOW,
    SIGNUP_LIMIT,
    SIGNUP_WINDOW,
    PASSWORD_LIMIT,
    PASSWORD_WINDOW
)

from rate_limiter import (
    enforce_rate_limit,
    get_client_ip
)


router = APIRouter(prefix="/api/auth")

password_hasher = PasswordHash.recommended()

COOKIE_NAME = "agentsangam_session"

SESSION_DURATION = 7 * 24 * 60 * 60

DUMMY_HASH = password_hasher.hash(
    secrets.token_urlsafe(32)
)


# ==========================================
# REQUEST MODELS
# ==========================================

class SignupRequest(BaseModel):

    name: str = Field(
        min_length=2,
        max_length=100
    )

    email: EmailStr

    password: str = Field(
        min_length=8,
        max_length=128
    )


class SigninRequest(BaseModel):

    email: EmailStr

    password: str = Field(
        min_length=1,
        max_length=128
    )


class ProfileUpdateRequest(BaseModel):

    name: str = Field(
        min_length=2,
        max_length=100
    )


class PasswordChangeRequest(BaseModel):

    current_password: str = Field(
        min_length=1,
        max_length=128
    )

    new_password: str = Field(
        min_length=8,
        max_length=128
    )


# ==========================================
# SECURITY HELPERS
# ==========================================

def check_origin(request: Request):

    if request.headers.get("origin") not in ALLOWED_ORIGINS:

        raise HTTPException(
            status_code=403,
            detail="Untrusted request origin."
        )


def hash_token(token):

    return hashlib.sha256(
        token.encode()
    ).hexdigest()


def create_session(
    user_id,
    response,
    request,
    expected_password_hash=None
):

    token = secrets.token_urlsafe(32)

    expires_at = int(time.time()) + SESSION_DURATION

    old_token = request.cookies.get(COOKIE_NAME)

    with get_db() as db:

        db.execute("BEGIN IMMEDIATE")

        if expected_password_hash is not None:

            account = db.execute("""
                SELECT password_hash
                FROM users
                WHERE id = ?
            """, (user_id,)).fetchone()

            if (
                account is None
                or account["password_hash"]
                != expected_password_hash
            ):

                raise HTTPException(
                    status_code=401,
                    detail="Credentials changed. Please sign in again."
                )

        db.execute(
            "DELETE FROM sessions WHERE expires_at <= ?",
            (int(time.time()),)
        )

        if old_token:

            db.execute(
                "DELETE FROM sessions WHERE token_hash = ?",
                (hash_token(old_token),)
            )

        db.execute("""
            INSERT INTO sessions
            (token_hash, user_id, expires_at)
            VALUES (?, ?, ?)
        """, (
            hash_token(token),
            user_id,
            expires_at
        ))

    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        httponly=True,
        secure=SECURE_COOKIE,
        samesite="lax",
        max_age=SESSION_DURATION,
        path="/"
    )


def get_current_user(request: Request):

    token = request.cookies.get(COOKIE_NAME)

    if not token:

        raise HTTPException(
            status_code=401,
            detail="Please sign in."
        )

    with get_db() as db:

        user = db.execute("""
            SELECT users.id, users.name, users.email
            FROM sessions
            JOIN users
                ON users.id = sessions.user_id
            WHERE sessions.token_hash = ?
                AND sessions.expires_at > ?
        """, (
            hash_token(token),
            int(time.time())
        )).fetchone()

    if user is None:

        raise HTTPException(
            status_code=401,
            detail="Session expired. Please sign in."
        )

    return dict(user)


# ==========================================
# CREATE ACCOUNT
# ==========================================

@router.post("/signup", status_code=201)
def signup(
    data: SignupRequest,
    request: Request,
    response: Response
):

    check_origin(request)

    enforce_rate_limit(
        "signup",
        get_client_ip(request),
        SIGNUP_LIMIT,
        SIGNUP_WINDOW
    )

    name = data.name.strip()
    email = data.email.lower().strip()

    if len(name) < 2:

        raise HTTPException(
            status_code=400,
            detail="Please enter a valid name."
        )

    password_hash = password_hasher.hash(
        data.password
    )

    try:

        with get_db() as db:

            cursor = db.execute("""
                INSERT INTO users
                (name, email, password_hash)
                VALUES (?, ?, ?)
            """, (
                name,
                email,
                password_hash
            ))

            user_id = cursor.lastrowid

    except sqlite3.IntegrityError:

        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists."
        )

    create_session(
        user_id,
        response,
        request
    )

    return {
        "id": user_id,
        "name": name,
        "email": email
    }


# ==========================================
# SIGN IN
# ==========================================

@router.post("/signin")
def signin(
    data: SigninRequest,
    request: Request,
    response: Response
):

    check_origin(request)

    enforce_rate_limit(
        "signin",
        get_client_ip(request),
        SIGNIN_LIMIT,
        SIGNIN_WINDOW
    )

    email = data.email.lower().strip()

    with get_db() as db:

        user = db.execute("""
            SELECT * FROM users
            WHERE email = ?
        """, (email,)).fetchone()

    stored_hash = (
        user["password_hash"]
        if user is not None
        else DUMMY_HASH
    )

    valid_password = password_hasher.verify(
        data.password,
        stored_hash
    )

    if user is None or not valid_password:

        raise HTTPException(
            status_code=401,
            detail="Incorrect email or password."
        )

    create_session(
        user["id"],
        response,
        request,
        expected_password_hash=stored_hash
    )

    return {
        "id": user["id"],
        "name": user["name"],
        "email": user["email"]
    }


# ==========================================
# CURRENT USER
# ==========================================

@router.get("/me")
def current_user(request: Request):

    return get_current_user(request)


# ==========================================
# UPDATE PROFILE
# ==========================================

@router.patch("/profile")
def update_profile(
    data: ProfileUpdateRequest,
    request: Request,
    user: dict = Depends(get_current_user)
):

    check_origin(request)

    name = data.name.strip()

    if len(name) < 2:

        raise HTTPException(
            status_code=400,
            detail="Please enter a valid name."
        )

    with get_db() as db:

        db.execute("""
            UPDATE users
            SET name = ?
            WHERE id = ?
        """, (
            name,
            user["id"]
        ))

    return {
        "id": user["id"],
        "name": name,
        "email": user["email"]
    }


# ==========================================
# CHANGE PASSWORD
# ==========================================

@router.post("/change-password")
def change_password(
    data: PasswordChangeRequest,
    request: Request,
    user: dict = Depends(get_current_user)
):

    check_origin(request)

    enforce_rate_limit(
        "change_password",
        user["id"],
        PASSWORD_LIMIT,
        PASSWORD_WINDOW
    )

    if data.current_password == data.new_password:

        raise HTTPException(
            status_code=400,
            detail="New password must be different."
        )

    with get_db() as db:

        account = db.execute("""
            SELECT password_hash
            FROM users
            WHERE id = ?
        """, (
            user["id"],
        )).fetchone()

    if account is None:

        raise HTTPException(
            status_code=401,
            detail="Account not found."
        )

    if not password_hasher.verify(
        data.current_password,
        account["password_hash"]
    ):

        raise HTTPException(
            status_code=400,
            detail="Current password is incorrect."
        )

    new_hash = password_hasher.hash(
        data.new_password
    )

    current_token_hash = hash_token(
        request.cookies.get(COOKIE_NAME)
    )

    with get_db() as db:

        result = db.execute("""
            UPDATE users
            SET password_hash = ?
            WHERE id = ?
            AND password_hash = ?
        """, (
            new_hash,
            user["id"],
            account["password_hash"]
        ))

        if result.rowcount != 1:

            raise HTTPException(
                status_code=409,
                detail="Password changed elsewhere. Please try again."
            )

        db.execute("""
            DELETE FROM sessions
            WHERE user_id = ?
            AND token_hash != ?
        """, (
            user["id"],
            current_token_hash
        ))

    return {
        "message": "Password changed successfully."
    }


# ==========================================
# SESSION INFORMATION
# ==========================================

@router.get("/sessions")
def get_sessions(
    user: dict = Depends(get_current_user)
):

    with get_db() as db:

        row = db.execute("""
            SELECT COUNT(*) AS total
            FROM sessions
            WHERE user_id = ?
            AND expires_at > ?
        """, (
            user["id"],
            int(time.time())
        )).fetchone()

    return {
        "active_sessions": row["total"]
    }


# ==========================================
# SIGN OUT OTHER SESSIONS
# ==========================================

@router.post("/signout-others")
def signout_others(
    request: Request,
    user: dict = Depends(get_current_user)
):

    check_origin(request)

    current_token_hash = hash_token(
        request.cookies.get(COOKIE_NAME)
    )

    with get_db() as db:

        result = db.execute("""
            DELETE FROM sessions
            WHERE user_id = ?
            AND token_hash != ?
        """, (
            user["id"],
            current_token_hash
        ))

        revoked = result.rowcount

    return {
        "message": "Other sessions signed out.",
        "revoked_sessions": revoked
    }


# ==========================================
# SIGN OUT
# ==========================================

@router.post("/signout")
def signout(
    request: Request,
    response: Response
):

    check_origin(request)

    token = request.cookies.get(COOKIE_NAME)

    if token:

        with get_db() as db:

            db.execute("""
                DELETE FROM sessions
                WHERE token_hash = ?
            """, (
                hash_token(token),
            ))

    response.delete_cookie(
        key=COOKIE_NAME,
        path="/",
        httponly=True,
        secure=SECURE_COOKIE,
        samesite="lax"
    )

    return {
        "message": "Signed out successfully."
    }