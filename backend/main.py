from fastapi import (
    FastAPI,
    HTTPException,
    Request,
    Depends
)

from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from auth import (
    router as auth_router,
    get_current_user,
    check_origin
)

from streaming import (
    router as streaming_router
)

from security_config import (
    ALLOWED_ORIGINS,
    ENABLE_DEV_ENDPOINTS
)

from rate_limiter import enforce_rate_limit

from tools.github_tool import get_repository_info
from tools.file_reader import read_source_file


app = FastAPI(
    title="AgentSangam",
    description=(
        "Multi-Agent Software Engineering Intelligence"
    ),
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=sorted(ALLOWED_ORIGINS),
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "OPTIONS"],
    allow_headers=["Content-Type", "Last-Event-ID"]
)


@app.middleware("http")
async def security_headers(
    request: Request,
    call_next
):

    response = await call_next(request)

    response.headers["X-Content-Type-Options"] = (
        "nosniff"
    )

    response.headers["X-Frame-Options"] = "DENY"

    response.headers["Referrer-Policy"] = (
        "no-referrer"
    )

    response.headers["Permissions-Policy"] = (
        "camera=(), microphone=(), geolocation=()"
    )

    if request.url.path.startswith("/api/"):

        response.headers["Cache-Control"] = (
            "no-store"
        )

    return response


@app.get("/")
async def home():

    return {
        "message": "Welcome to AgentSangam",
        "tagline": "Multiple Minds. One Mission."
    }


@app.get("/health")
async def health():

    return {
        "status": "healthy",
        "service": "AgentSangam Backend"
    }


class RepositoryRequest(BaseModel):

    repository_url: str = Field(
        min_length=10,
        max_length=500
    )


class FileRequest(BaseModel):

    repository_url: str = Field(
        min_length=10,
        max_length=500
    )

    file_path: str = Field(
        min_length=1,
        max_length=500
    )


# Optional development tools.
# Disabled by default.

if ENABLE_DEV_ENDPOINTS:

    @app.post("/api/repository")
    async def fetch_repository(
        data: RepositoryRequest,
        request: Request,
        user: dict = Depends(get_current_user)
    ):

        check_origin(request)

        enforce_rate_limit(
            "development_tools",
            user["id"],
            10,
            3600
        )

        try:

            repository = await get_repository_info(
                data.repository_url
            )

            return {
                "status": "success",
                "repository": repository
            }

        except ValueError as error:

            raise HTTPException(
                status_code=400,
                detail=str(error)
            )

        except Exception:

            raise HTTPException(
                status_code=502,
                detail="Repository could not be retrieved."
            )


    @app.post("/api/read-file")
    async def fetch_source_file(
        data: FileRequest,
        request: Request,
        user: dict = Depends(get_current_user)
    ):

        check_origin(request)

        enforce_rate_limit(
            "development_tools",
            user["id"],
            10,
            3600
        )

        try:

            file_data = await read_source_file(
                data.repository_url,
                data.file_path
            )

            return {
                "status": "success",
                "file": file_data
            }

        except ValueError as error:

            raise HTTPException(
                status_code=400,
                detail=str(error)
            )

        except Exception:

            raise HTTPException(
                status_code=502,
                detail="Source file could not be retrieved."
            )


app.include_router(streaming_router)

app.include_router(auth_router)