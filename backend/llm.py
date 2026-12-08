
import os
import asyncio
import random
import json

from pathlib import Path
from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import SystemMessage, HumanMessage
from event_tracker import emit_event

from agent_guard import (
    secure_prompt,
    sanitize_data,
    redact_sensitive_content
)


load_dotenv(Path(__file__).with_name(".env"))

PRIMARY_MODEL = os.getenv(
    "GEMINI_MODEL",
    "gemini-3.5-flash"
).strip()

MAX_ATTEMPTS = 3
REQUEST_TIMEOUT = 60


# ==========================================
# EXCEPTION CHAIN
# ==========================================

def get_exception_chain(error):

    errors = []
    visited = set()

    while error is not None:

        if id(error) in visited:
            break

        visited.add(id(error))
        errors.append(error)

        error = (
            error.__cause__
            or error.__context__
        )

    return errors


def get_error_message(error):

    return " ".join(
        str(item)
        for item in get_exception_chain(error)
    ).upper()


# ==========================================
# ERROR CLASSIFICATION
# ==========================================

def classify_error(error):

    message = get_error_message(error)

    if isinstance(error, TimeoutError):
        return "TIMEOUT"

    if any(x in message for x in [
        "USER LOCATION",
        "UNSUPPORTED REGION",
        "LOCATION IS NOT SUPPORTED",
        "COUNTRY IS NOT SUPPORTED"
    ]):
        return "REGION_UNSUPPORTED"

    if any(x in message for x in [
        "API_KEY_INVALID",
        "INVALID API KEY",
        "UNAUTHENTICATED",
        "GOOGLE API KEY IS MISSING",
        "401"
    ]):
        return "AUTHENTICATION_ERROR"

    if any(x in message for x in [
        "429",
        "RESOURCE_EXHAUSTED",
        "RATE LIMIT",
        "QUOTA"
    ]):
        return "RATE_LIMIT"

    if any(x in message for x in [
        "404",
        "NOT_FOUND",
        "MODEL NOT FOUND",
        "IS NOT FOUND"
    ]):
        return "MODEL_NOT_FOUND"

    if any(x in message for x in [
        "403",
        "PERMISSION_DENIED",
        "PERMISSION DENIED"
    ]):
        return "PERMISSION_DENIED"

    if any(x in message for x in [
        "503",
        "UNAVAILABLE",
        "HIGH DEMAND",
        "OVERLOADED"
    ]):
        return "SERVICE_UNAVAILABLE"

    if any(x in message for x in [
        "504",
        "DEADLINE_EXCEEDED",
        "TIMEOUT"
    ]):
        return "TIMEOUT"

    if any(x in message for x in [
        "500 INTERNAL",
        "502 BAD GATEWAY"
    ]):
        return "SERVER_ERROR"

    if type(error).__name__ in {
        "ValidationError",
        "OutputParserException"
    }:
        return "INVALID_AI_RESPONSE"

    if "FAILED_PRECONDITION" in message:
        return "FAILED_PRECONDITION"

    if any(x in message for x in [
        "400",
        "INVALID_ARGUMENT"
    ]):
        return "INVALID_REQUEST"

    return "UNKNOWN_ERROR"


def is_retryable(error):

    return classify_error(error) in {
        "TIMEOUT",
        "SERVICE_UNAVAILABLE",
        "SERVER_ERROR",
        "RATE_LIMIT",
        "INVALID_AI_RESPONSE"
    }


# ==========================================
# SAFE DIAGNOSTIC LOGGING
# ==========================================

def log_error(error, model, category):

    print(
        f"[Gemini] Model: {model}",
        flush=True
    )

    print(
        f"[Gemini] Error category: {category}",
        flush=True
    )

    allowed_statuses = {
        "NOT_FOUND",
        "INVALID_ARGUMENT",
        "PERMISSION_DENIED",
        "UNAUTHENTICATED",
        "RESOURCE_EXHAUSTED",
        "UNAVAILABLE",
        "INTERNAL",
        "DEADLINE_EXCEEDED",
        "FAILED_PRECONDITION"
    }

    for index, current_error in enumerate(
        get_exception_chain(error)
    ):

        print(
            f"[Gemini] Exception {index + 1}: "
            f"{type(current_error).__name__}",
            flush=True
        )

        for attribute in (
            "status_code",
            "code",
            "status"
        ):

            value = getattr(
                current_error,
                attribute,
                None
            )

            if isinstance(value, int):

                print(
                    f"[Gemini] {attribute}: {value}",
                    flush=True
                )

            elif (
                isinstance(value, str)
                and value in allowed_statuses
            ):

                print(
                    f"[Gemini] {attribute}: {value}",
                    flush=True
                )

    message = get_error_message(error)

    known_phrases = (
        "USER LOCATION IS NOT SUPPORTED",
        "USER LOCATION",
        "UNSUPPORTED REGION",
        "LOCATION IS NOT SUPPORTED",
        "COUNTRY IS NOT SUPPORTED",
        "FAILED_PRECONDITION",
        "INVALID_ARGUMENT",
        "PERMISSION_DENIED",
        "API_KEY_INVALID",
        "RESOURCE_EXHAUSTED",
        "MODEL NOT FOUND",
        "UNAUTHENTICATED",
        "SERVICE_UNAVAILABLE",
        "BILLING",
        "FREE TIER",
        "API KEY RESTRICTION"
    )

    matched = False

    for phrase in known_phrases:

        if phrase in message:

            matched = True

            print(
                f"[Gemini] Provider detail: {phrase}",
                flush=True
            )

    if not matched:

        print(
            "[Gemini] No recognized provider detail.",
            flush=True
        )

    print(
        "[Gemini] API key configured: "
        f"{bool(os.getenv('GOOGLE_API_KEY'))}",
        flush=True
    )

    # Never print raw exceptions, API keys,
    # prompts or repository contents.


# ==========================================
# SECURITY LAYER
# ==========================================

def prepare_secure_messages(messages):

    protected_messages = []
    system_found = False

    for message in messages:

        if isinstance(message, SystemMessage):

            system_found = True

            protected_messages.append(
                SystemMessage(
                    content=secure_prompt(
                        message.content
                    )
                )
            )

        elif isinstance(message, HumanMessage):

            content = message.content

            if isinstance(content, str):

                try:

                    parsed = json.loads(content)

                    content = json.dumps(
                        sanitize_data(parsed),
                        ensure_ascii=False
                    )

                except json.JSONDecodeError:

                    content = redact_sensitive_content(
                        content
                    )

            else:

                content = sanitize_data(content)

            protected_messages.append(
                HumanMessage(content=content)
            )

        else:

            raise ValueError(
                "Unsupported message type."
            )

    if not system_found:

        protected_messages.insert(
            0,
            SystemMessage(
                content=secure_prompt("")
            )
        )

    return protected_messages


def sanitize_response(response):

    if hasattr(response, "model_dump"):

        data = sanitize_data(
            response.model_dump()
        )

        return type(response).model_validate(data)

    if isinstance(response, dict):

        return sanitize_data(response)

    if isinstance(response, str):

        return redact_sensitive_content(response)

    if hasattr(response, "content"):

        return response.model_copy(
            update={
                "content": sanitize_data(
                    response.content
                )
            }
        )

    raise ValueError(
        "Unsupported AI response type."
    )


# ==========================================
# RESILIENT GEMINI CLIENT
# ==========================================

class ResilientGemini:

    def __init__(self, schema=None):

        self.schema = schema

        self.api_key = os.getenv(
            "GOOGLE_API_KEY", ""
        ).strip()

        if not self.api_key:

            raise RuntimeError(
                "Google API key is missing."
            )

    def with_structured_output(self, schema):

        return ResilientGemini(
            schema=schema
        )

    def create_client(self, model):

        client = ChatGoogleGenerativeAI(
            model=model,
            google_api_key=self.api_key,
            max_retries=0,
            timeout=REQUEST_TIMEOUT
        )

        if self.schema is not None:

            client = client.with_structured_output(
                self.schema
            )

        return client

    async def ainvoke(self, messages):

        model = PRIMARY_MODEL

        protected_messages = prepare_secure_messages(
            messages
        )

        for attempt in range(
            1,
            MAX_ATTEMPTS + 1
        ):

            try:

                emit_event(
                    "llm_started",
                    f"Gemini request started. "
                    f"Attempt {attempt}/{MAX_ATTEMPTS}.",
                    {
                        "model": model,
                        "attempt": attempt,
                        "max_attempts": MAX_ATTEMPTS
                    }
                )

                client = self.create_client(model)

                response = await asyncio.wait_for(
                    client.ainvoke(
                        protected_messages
                    ),
                    timeout=REQUEST_TIMEOUT
                )

                if self.schema is not None:

                    response = self.schema.model_validate(
                        response
                    )

                response = sanitize_response(
                    response
                )

                emit_event(
                    "llm_completed",
                    "Gemini response received successfully.",
                    {
                        "model": model,
                        "attempt": attempt,
                        "recovered": attempt > 1
                    }
                )

                return response

            except Exception as error:

                category = classify_error(error)
                retryable = is_retryable(error)

                log_error(
                    error,
                    model,
                    category
                )

                emit_event(
                    "llm_error",
                    f"Gemini request failed: {category}",
                    {
                        "model": model,
                        "attempt": attempt,
                        "category": category,
                        "error_type": type(error).__name__,
                        "retryable": retryable
                    }
                )

                if (
                    not retryable
                    or attempt == MAX_ATTEMPTS
                ):

                    emit_event(
                        "llm_failed",
                        f"Gemini request could not complete: "
                        f"{category}",
                        {
                            "model": model,
                            "attempts": attempt,
                            "category": category
                        }
                    )

                    raise

                base_delay = (
                    10 if category == "RATE_LIMIT"
                    else 4
                )

                delay = min(
                    30,
                    base_delay * (2 ** (attempt - 1))
                    + random.uniform(0, 2)
                )

                emit_event(
                    "llm_retry",
                    f"Retrying Gemini in {delay:.1f} seconds.",
                    {
                        "model": model,
                        "previous_attempt": attempt,
                        "next_attempt": attempt + 1,
                        "max_attempts": MAX_ATTEMPTS,
                        "delay_seconds": delay,
                        "category": category
                    }
                )

                await asyncio.sleep(delay)

        raise RuntimeError(
            "Gemini request could not be completed."
        )


# ==========================================
# PUBLIC LLM INTERFACE
# ==========================================

def get_llm():

    return ResilientGemini()


async def ask_ai(system_prompt, user_prompt):

    response = await get_llm().ainvoke([
        SystemMessage(content=system_prompt),
        HumanMessage(content=user_prompt)
    ])

    content = response.content

    if isinstance(content, str):

        return content

    return "".join(
        block.get("text", "")
        for block in content
        if isinstance(block, dict)
        and block.get("type") == "text"
    )
