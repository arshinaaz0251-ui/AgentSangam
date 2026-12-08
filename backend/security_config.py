import os

from pathlib import Path
from dotenv import load_dotenv


load_dotenv(
    Path(__file__).with_name(".env")
)


DEFAULT_ORIGINS = (
    "http://localhost:5173,"
    "http://localhost:5174,"
    "http://127.0.0.1:5173,"
    "http://127.0.0.1:5174"
)


ALLOWED_ORIGINS = {
    origin.strip().rstrip("/")
    for origin in os.getenv(
        "ALLOWED_ORIGINS",
        DEFAULT_ORIGINS
    ).split(",")
    if origin.strip()
}


SECURE_COOKIE = (
    os.getenv(
        "SECURE_COOKIE",
        "false"
    ).lower() == "true"
)


ENABLE_DEV_ENDPOINTS = (
    os.getenv(
        "ENABLE_DEV_ENDPOINTS",
        "false"
    ).lower() == "true"
)


SIGNIN_LIMIT = 5
SIGNIN_WINDOW = 300

SIGNUP_LIMIT = 3
SIGNUP_WINDOW = 3600

PASSWORD_LIMIT = 5
PASSWORD_WINDOW = 900

ANALYSIS_LIMIT = 10
ANALYSIS_WINDOW = 3600