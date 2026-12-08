import time
import math

from fastapi import HTTPException
from database import get_db


def init_rate_limits():

    with get_db() as db:

        db.execute("""
            CREATE TABLE IF NOT EXISTS rate_limits (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                scope TEXT NOT NULL,
                identity TEXT NOT NULL,
                created_at REAL NOT NULL
            )
        """)

        db.execute("""
            CREATE INDEX IF NOT EXISTS rate_limit_index
            ON rate_limits(scope, identity, created_at)
        """)


def enforce_rate_limit(
    scope,
    identity,
    limit,
    window_seconds
):

    current_time = time.time()
    cutoff = current_time - window_seconds

    with get_db() as db:

        db.execute("BEGIN IMMEDIATE")

        db.execute("""
            DELETE FROM rate_limits
            WHERE created_at <= ?
        """, (current_time - 86400,))

        row = db.execute("""
            SELECT
                COUNT(*) AS total,
                MIN(created_at) AS oldest
            FROM rate_limits
            WHERE scope = ?
            AND identity = ?
            AND created_at > ?
        """, (
            scope,
            str(identity),
            cutoff
        )).fetchone()

        if row["total"] >= limit:

            retry_after = max(
                1,
                math.ceil(
                    row["oldest"]
                    + window_seconds
                    - current_time
                )
            )

            raise HTTPException(
                status_code=429,
                detail=(
                    "Too many requests. "
                    f"Please try again in "
                    f"{retry_after} seconds."
                ),
                headers={
                    "Retry-After": str(retry_after)
                }
            )

        db.execute("""
            INSERT INTO rate_limits (
                scope,
                identity,
                created_at
            )
            VALUES (?, ?, ?)
        """, (
            scope,
            str(identity),
            current_time
        ))


def get_client_ip(request):

    if request.client:
        return request.client.host

    return "unknown"


init_rate_limits()