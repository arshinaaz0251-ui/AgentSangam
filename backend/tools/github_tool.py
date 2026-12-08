
import os
import re
import httpx

from pathlib import Path
from dotenv import load_dotenv
from urllib.parse import quote

from event_tracker import emit_event
from agent_guard import redact_sensitive_content


load_dotenv(
    Path(__file__).resolve().parent.parent / ".env"
)

MAX_REPOSITORY_FILES = 200


# ==========================================
# CLASSIFIED GITHUB ERRORS
# ==========================================

class GitHubError(ValueError):

    def __init__(
        self,
        message,
        category,
        retryable=False
    ):

        super().__init__(message)

        self.category = category
        self.retryable = retryable


# ==========================================
# GITHUB HEADERS
# ==========================================

def get_github_headers():

    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "AgentSangam",
        "X-GitHub-Api-Version": "2022-11-28"
    }

    token = os.getenv("GITHUB_TOKEN")

    if token:

        headers["Authorization"] = f"Bearer {token}"

    return headers


# ==========================================
# RESPONSE VALIDATION
# ==========================================

def check_github_response(response):

    status = response.status_code

    if status == 401:

        raise GitHubError(
            "GitHub token is invalid or expired.",
            "GITHUB_AUTHENTICATION_ERROR"
        )

    if status == 404:

        raise GitHubError(
            "Repository or file not found.",
            "GITHUB_NOT_FOUND"
        )

    if status == 429 or (
        status == 403
        and (
            response.headers.get(
                "X-RateLimit-Remaining"
            ) == "0"
            or response.headers.get("Retry-After")
        )
    ):

        raise GitHubError(
            "GitHub API rate limit reached.",
            "GITHUB_RATE_LIMIT",
            retryable=True
        )

    if status == 403:

        raise GitHubError(
            "GitHub access denied.",
            "GITHUB_ACCESS_DENIED"
        )

    if 500 <= status <= 599:

        raise GitHubError(
            "GitHub is temporarily unavailable.",
            "GITHUB_SERVICE_UNAVAILABLE",
            retryable=True
        )

    if 300 <= status <= 399:

        raise GitHubError(
            "Repository redirect is not supported.",
            "GITHUB_REDIRECT"
        )

    response.raise_for_status()


# ==========================================
# REPOSITORY URL VALIDATION
# ==========================================

def parse_github_url(repository_url: str):

    if not isinstance(repository_url, str):

        raise GitHubError(
            "Invalid GitHub repository URL.",
            "INVALID_REPOSITORY_URL"
        )

    repository_url = repository_url.strip()

    if len(repository_url) > 500:

        raise GitHubError(
            "Repository URL is too long.",
            "INVALID_REPOSITORY_URL"
        )

    match = re.fullmatch(
        r"https://github\.com/"
        r"([a-zA-Z0-9-]+)/"
        r"([a-zA-Z0-9_.-]+)/?",
        repository_url
    )

    if not match:

        raise GitHubError(
            "Enter a valid public GitHub repository URL.",
            "INVALID_REPOSITORY_URL"
        )

    owner, repo = match.groups()

    repo = repo.removesuffix(".git")

    if repo in {"", ".", ".."}:

        raise GitHubError(
            "Invalid repository name.",
            "INVALID_REPOSITORY_URL"
        )

    return owner, repo


# ==========================================
# REPOSITORY INFORMATION
# ==========================================

async def get_repository_info(
    repository_url: str
):

    emit_event(
        "tool_started",
        "Retrieving GitHub repository information.",
        {
            "tool": "GitHub Repository Tool"
        }
    )

    try:

        owner, repo = parse_github_url(
            repository_url
        )

        headers = get_github_headers()

        repository_api = (
            f"https://api.github.com/repos/{owner}/{repo}"
        )

        async with httpx.AsyncClient(
            timeout=30.0,
            follow_redirects=False
        ) as client:

            metadata_response = await client.get(
                repository_api,
                headers=headers
            )

            check_github_response(
                metadata_response
            )

            metadata = metadata_response.json()

            if metadata.get("private") is not False:

                raise GitHubError(
                    "Only public repositories are supported.",
                    "PRIVATE_REPOSITORY"
                )

            default_branch = metadata.get(
                "default_branch"
            )

            if not default_branch:

                raise GitHubError(
                    "Repository has no available default branch.",
                    "EMPTY_REPOSITORY"
                )

            emit_event(
                "tool_observation",
                "Public repository metadata retrieved.",
                {
                    "tool": "GitHub Repository Tool",
                    "repository": f"{owner}/{repo}",
                    "language": metadata.get("language")
                }
            )

            encoded_branch = quote(
                default_branch,
                safe=""
            )

            tree_api = (
                f"{repository_api}/git/trees/"
                f"{encoded_branch}?recursive=1"
            )

            tree_response = await client.get(
                tree_api,
                headers=headers
            )

            check_github_response(
                tree_response
            )

            tree_data = tree_response.json()

        files = []

        for item in tree_data.get("tree", []):

            if item.get("type") != "blob":

                continue

            # Ignore symbolic links.

            if item.get("mode") == "120000":

                continue

            file_path = item.get("path")

            if not isinstance(file_path, str):

                continue

            files.append({
                "path": file_path,
                "size": item.get("size", 0)
            })

        total_files = len(files)

        if not files:

            raise GitHubError(
                "No source files were found.",
                "EMPTY_REPOSITORY"
            )

        result = {
            "name": metadata.get(
                "name", repo
            ),
            "owner": owner,
            "description": redact_sensitive_content(
                metadata.get("description") or ""
            ),
            "language": metadata.get("language"),
            "default_branch": default_branch,
            "stars": metadata.get(
                "stargazers_count", 0
            ),
            "repository_url": (
                f"https://github.com/{owner}/{repo}"
            ),
            "total_files": total_files,
            "tree_truncated": (
                tree_data.get("truncated", False)
                or total_files > MAX_REPOSITORY_FILES
            ),
            "files": files[:MAX_REPOSITORY_FILES]
        }

        emit_event(
            "tool_observation",
            f"Discovered {total_files} repository files.",
            {
                "tool": "GitHub Repository Tool",
                "total_files": total_files,
                "selected_files": len(result["files"]),
                "tree_truncated": result["tree_truncated"]
            }
        )

        emit_event(
            "tool_completed",
            "Repository information retrieved successfully.",
            {
                "tool": "GitHub Repository Tool",
                "repository": f"{owner}/{repo}"
            }
        )

        return result

    except Exception as error:

        if isinstance(error, httpx.TimeoutException):

            error = GitHubError(
                "GitHub request timed out.",
                "GITHUB_TIMEOUT",
                retryable=True
            )

        elif isinstance(error, httpx.RequestError):

            error = GitHubError(
                "Unable to connect to GitHub.",
                "GITHUB_NETWORK_ERROR",
                retryable=True
            )

        message = (
            str(error)
            if isinstance(error, GitHubError)
            else "Repository retrieval failed."
        )

        emit_event(
            "tool_error",
            message,
            {
                "tool": "GitHub Repository Tool",
                "category": getattr(
                    error,
                    "category",
                    "UNKNOWN_ERROR"
                ),
                "retryable": getattr(
                    error,
                    "retryable",
                    False
                )
            }
        )

        raise error
