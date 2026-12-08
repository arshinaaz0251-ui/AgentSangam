
import base64
import httpx

from pathlib import PurePosixPath
from urllib.parse import quote

from tools.github_tool import (
    parse_github_url,
    get_github_headers,
    check_github_response
)

from agent_guard import redact_sensitive_content
from event_tracker import emit_event


MAX_FILE_SIZE = 50000

ALLOWED_EXTENSIONS = {
    ".py", ".js", ".jsx", ".ts", ".tsx",
    ".html", ".css", ".json", ".md",
    ".java", ".cpp", ".c", ".sql",
    ".txt", ".yaml", ".yml", ".cjs", ".mjs"
}

BLOCKED_DIRECTORIES = {
    "node_modules",
    "venv",
    ".venv",
    ".git",
    "dist",
    "build",
    "__pycache__",
    ".ssh",
    ".aws",
    ".next"
}

BLOCKED_FILES = {
    "credentials.json",
    "secrets.json",
    "service-account.json",
    "id_rsa",
    "id_ed25519",
    ".npmrc",
    ".pypirc",
    ".netrc"
}


def validate_file_path(file_path):

    if (
        not isinstance(file_path, str)
        or not file_path
        or len(file_path) > 500
        or "\\" in file_path
        or "\x00" in file_path
        or file_path.startswith("/")
    ):
        raise ValueError("Invalid file path.")

    parts = file_path.split("/")

    if any(part in {"", ".", ".."} for part in parts):
        raise ValueError("Invalid file path.")

    path = PurePosixPath(file_path)

    if any(
        part.lower() in BLOCKED_DIRECTORIES
        for part in path.parts
    ):
        raise ValueError("Restricted directory.")

    filename = path.name.lower()

    if (
        filename.startswith(".env")
        or filename in BLOCKED_FILES
    ):
        raise ValueError("Sensitive file access blocked.")

    if (
        path.suffix.lower() not in ALLOWED_EXTENSIONS
        and filename not in {"readme", "license"}
    ):
        raise ValueError("Unsupported file type.")

    return path


async def read_source_file(
    repository_url: str,
    file_path: str
):

    safe_path = redact_sensitive_content(file_path)

    emit_event(
        "tool_started",
        f"Reading source file: {safe_path}",
        {
            "tool": "GitHub File Reader",
            "file_path": safe_path
        }
    )

    try:

        owner, repo = parse_github_url(
            repository_url
        )

        path = validate_file_path(file_path)

        headers = get_github_headers()

        repository_api = (
            f"https://api.github.com/repos/{owner}/{repo}"
        )

        encoded_path = quote(
            file_path,
            safe="/"
        )

        file_api = (
            f"{repository_api}/contents/{encoded_path}"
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

                raise ValueError(
                    "Only public repositories are supported."
                )

            response = await client.get(
                file_api,
                headers=headers
            )

            check_github_response(response)

            file_data = response.json()

        if (
            not isinstance(file_data, dict)
            or file_data.get("type") != "file"
        ):

            raise ValueError(
                "Requested path is not a regular file."
            )

        if file_data.get("size", 0) > MAX_FILE_SIZE:

            raise ValueError(
                "File exceeds the allowed size limit."
            )

        if file_data.get("encoding") != "base64":

            raise ValueError(
                "Unsupported file encoding."
            )

        encoded_content = file_data.get(
            "content", ""
        )

        if not isinstance(encoded_content, str):

            raise ValueError(
                "Invalid file content."
            )

        encoded_content = "".join(
            encoded_content.split()
        )

        max_encoded_size = (
            4 * ((MAX_FILE_SIZE + 2) // 3)
        )

        if len(encoded_content) > max_encoded_size:

            raise ValueError(
                "File exceeds the allowed size limit."
            )

        raw_content = base64.b64decode(
            encoded_content,
            validate=True
        )

        if len(raw_content) > MAX_FILE_SIZE:

            raise ValueError(
                "File exceeds the allowed size limit."
            )

        try:

            content = raw_content.decode("utf-8")

        except UnicodeDecodeError:

            raise ValueError(
                "Only UTF-8 text files are supported."
            )

        if "\x00" in content:

            raise ValueError(
                "Binary files are not supported."
            )

        # Apply shared credential masking.
        # Redact before sending content to any agent.

        safe_content = redact_sensitive_content(
            content
        )

        redaction_applied = (
            safe_content != content
        )

        original_lines = content.splitlines()
        safe_lines = safe_content.splitlines()

        # Preserve original source line numbering.

        if len(safe_lines) < len(original_lines):

            safe_lines.extend(
                [""] * (
                    len(original_lines)
                    - len(safe_lines)
                )
            )

        if len(safe_lines) != len(original_lines):

            raise ValueError(
                "Unable to preserve source line numbering."
            )

        numbered_lines = [
            {
                "line": index,
                "content": line
            }
            for index, line in enumerate(
                safe_lines,
                start=1
            )
        ]

        result = {
            "file_name": path.name,
            "file_path": file_path,
            "size": len(raw_content),
            "total_lines": len(numbered_lines),
            "sha": file_data.get("sha"),
            "content": "\n".join(safe_lines),
            "numbered_lines": numbered_lines,
            "redaction_applied": redaction_applied
        }

        if redaction_applied:

            emit_event(
                "tool_observation",
                "Potential sensitive values were masked.",
                {
                    "tool": "GitHub File Reader",
                    "file_path": safe_path,
                    "redaction_applied": True
                }
            )

        emit_event(
            "tool_observation",
            f"Read {len(numbered_lines)} source lines.",
            {
                "tool": "GitHub File Reader",
                "file_path": safe_path,
                "total_lines": len(numbered_lines),
                "size": len(raw_content)
            }
        )

        emit_event(
            "tool_completed",
            f"Successfully read {safe_path}.",
            {
                "tool": "GitHub File Reader",
                "file_path": safe_path
            }
        )

        return result

    except Exception as error:

        message = (
            redact_sensitive_content(str(error))
            if isinstance(error, ValueError)
            else "Source file could not be retrieved."
        )

        emit_event(
            "tool_error",
            message,
            {
                "tool": "GitHub File Reader",
                "file_path": safe_path,
                "error_type": type(error).__name__
            }
        )

        raise
