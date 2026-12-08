
import httpx

from llm import classify_error
from tools.github_tool import GitHubError


PERMANENT_ERRORS = {
    "INVALID_REPOSITORY_URL",
    "PRIVATE_REPOSITORY",
    "EMPTY_REPOSITORY",
    "GITHUB_NOT_FOUND",
    "GITHUB_ACCESS_DENIED",
    "GITHUB_AUTHENTICATION_ERROR",
    "GITHUB_REDIRECT",
    "AUTHENTICATION_ERROR"
}


ERROR_MESSAGES = {
    "INVALID_REPOSITORY_URL":
        "Enter a valid GitHub repository URL.",

    "PRIVATE_REPOSITORY":
        "Only public repositories are supported.",

    "EMPTY_REPOSITORY":
        "No source files were found in the repository.",

    "GITHUB_NOT_FOUND":
        "The GitHub repository could not be found.",

    "GITHUB_ACCESS_DENIED":
        "GitHub denied access to the repository.",

    "GITHUB_AUTHENTICATION_ERROR":
        "GitHub authentication failed. Check backend configuration.",

    "GITHUB_REDIRECT":
        "The repository has moved. Use its current URL.",

    "GITHUB_RATE_LIMIT":
        "GitHub rate limit reached. Try again later.",

    "GITHUB_TIMEOUT":
        "GitHub request timed out. You can resume the analysis.",

    "GITHUB_NETWORK_ERROR":
        "Unable to connect to GitHub. Try again later.",

    "GITHUB_SERVICE_UNAVAILABLE":
        "GitHub is temporarily unavailable.",

    "RATE_LIMIT":
        "Gemini API quota or rate limit reached. Try again later.",

    "SERVICE_UNAVAILABLE":
        "Gemini is temporarily unavailable.",

    "TIMEOUT":
        "The request timed out. You can resume the analysis.",

    "SERVER_ERROR":
        "An external service encountered an error.",

    "AUTHENTICATION_ERROR":
        "API authentication failed. Check backend configuration.",

    "UNKNOWN_ERROR":
        "Analysis could not be completed. Please try again later."
}


def get_failure_category(error):

    if isinstance(error, GitHubError):
        return error.category

    if isinstance(error, httpx.TimeoutException):
        return "GITHUB_TIMEOUT"

    if isinstance(error, httpx.RequestError):
        return "GITHUB_NETWORK_ERROR"

    return classify_error(error)


def get_failure_message(error):

    category = get_failure_category(error)

    return ERROR_MESSAGES.get(
        category,
        ERROR_MESSAGES["UNKNOWN_ERROR"]
    )


def get_saved_failure_category(job):

    for event in reversed(job.get("events", [])):

        if event.get("event") == "analysis_failed":

            return event.get(
                "data", {}
            ).get(
                "category",
                "UNKNOWN_ERROR"
            )

    return "UNKNOWN_ERROR"


def recovery_allowed(job):

    if job.get("status") != "failed":
        return False

    category = get_saved_failure_category(job)

    return category not in PERMANENT_ERRORS


def get_recovery_block_reason(job, max_retries):

    if job.get("status") != "failed":
        return None

    category = get_saved_failure_category(job)

    if category in PERMANENT_ERRORS:

        return ERROR_MESSAGES.get(
            category,
            "This failure cannot be recovered."
        )

    if job.get("retry_count", 0) >= max_retries:

        return "Maximum recovery attempts reached."

    return None
