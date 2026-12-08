
from contextvars import ContextVar


# Stores the event handler for the current analysis.
_event_handler = ContextVar(
    "event_handler",
    default=None
)


# Stores the name of the currently active agent.
_current_agent = ContextVar(
    "current_agent",
    default="Orchestrator"
)


def set_event_handler(handler):

    return _event_handler.set(handler)


def reset_event_handler(token):

    _event_handler.reset(token)


def set_current_agent(agent):

    return _current_agent.set(agent)


def reset_current_agent(token):

    _current_agent.reset(token)


def get_current_agent():

    return _current_agent.get()


def emit_event(
    event,
    message,
    data=None,
    agent=None
):

    agent_name = agent or get_current_agent()

    handler = _event_handler.get()

    print(
        f"[{agent_name}] "
        f"[{event}] {message}"
    )

    if handler is not None:

        handler(
            event,
            agent_name,
            message,
            data or {}
        )
