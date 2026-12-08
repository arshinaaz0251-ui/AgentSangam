
from datetime import datetime, timezone

from langgraph.graph import StateGraph, START, END

from state import AnalysisState

from tools.github_tool import get_repository_info

from agents.planner import create_plan
from agents.code_analyst import analyze_code
from agents.security import analyze_security
from agents.reviewer import review_findings

from event_tracker import (
    emit_event,
    set_current_agent,
    reset_current_agent
)


MAX_REVISIONS = 1


# ==========================================
# EXECUTION TRACE
# ==========================================

def add_trace(state, agent, event, message):

    trace = list(state.get("execution_trace", []))

    trace.append({
        "agent": agent,
        "event": event,
        "message": message,
        "timestamp": datetime.now(
            timezone.utc
        ).isoformat()
    })

    print(f"[{agent}] {message}")

    return trace


# ==========================================
# AGENT EXECUTION HELPER
# ==========================================

async def execute_agent(agent, operation, message):

    token = set_current_agent(agent)

    try:

        emit_event(
            "agent_started",
            message
        )

        return await operation()

    except Exception as error:

        emit_event(
            "agent_error",
            f"{agent} could not complete its task.",
            {"error_type": type(error).__name__}
        )

        raise

    finally:

        reset_current_agent(token)


# ==========================================
# AGENT HANDOFF
# ==========================================

def handoff(from_agent, to_agent):

    emit_event(
        "handoff",
        f"{from_agent} handed control to {to_agent}.",
        {
            "from_agent": from_agent,
            "to_agent": to_agent
        },
        agent="Orchestrator"
    )


# ==========================================
# REPOSITORY NODE
# ==========================================

async def repository_node(state):

    repository = await execute_agent(
        "GitHub Tool",
        lambda: get_repository_info(
            state["repository_url"]
        ),
        "Retrieving repository information."
    )

    return {
        "repository": repository,
        "execution_trace": add_trace(
            state,
            "GitHub Tool",
            "tool_completed",
            "Repository retrieved successfully."
        )
    }


# ==========================================
# PLANNER NODE
# ==========================================

async def planner_node(state):

    handoff("GitHub Tool", "Planner Agent")

    plan = await execute_agent(
        "Planner Agent",
        lambda: create_plan(
            state["goal"],
            state["repository"]
        ),
        "Creating the execution plan."
    )

    return {
        "plan": plan,
        "execution_trace": add_trace(
            state,
            "Planner Agent",
            "plan_created",
            "Execution plan created."
        )
    }


# ==========================================
# REVISION CONTEXT
# ==========================================

def get_analysis_goal(state):

    goal = state["goal"]

    instructions = state.get(
        "revision_instructions",
        []
    )

    if instructions:

        goal += (
            "\n\nReviewer feedback "
            "(evaluate critically):\n"
            + "\n".join(instructions)
        )

    return goal


# ==========================================
# CODE ANALYST NODE
# ==========================================

async def code_analyst_node(state):

    previous_agent = (
        "Reviewer Agent"
        if state.get("revision_count", 0) > 0
        else "Planner Agent"
    )

    handoff(
        previous_agent,
        "Code Analyst Agent"
    )

    analysis = await execute_agent(
        "Code Analyst Agent",
        lambda: analyze_code(
            state["repository_url"],
            get_analysis_goal(state),
            state["plan"]
        ),
        "Analyzing source code."
    )

    return {
        "code_analysis": analysis,
        "execution_trace": add_trace(
            state,
            "Code Analyst Agent",
            "agent_completed",
            f"Analysis completed with "
            f"{analysis['total_findings']} findings."
        )
    }


# ==========================================
# SECURITY NODE
# ==========================================

async def security_node(state):

    handoff(
        "Code Analyst Agent",
        "Security Agent"
    )

    analysis = await execute_agent(
        "Security Agent",
        lambda: analyze_security(
            state["repository_url"],
            get_analysis_goal(state),
            state["plan"]
        ),
        "Performing defensive security review."
    )

    return {
        "security_analysis": analysis,
        "execution_trace": add_trace(
            state,
            "Security Agent",
            "agent_completed",
            f"Review completed with "
            f"{analysis['total_findings']} findings."
        )
    }


# ==========================================
# REVIEWER NODE
# ==========================================

async def reviewer_node(state):

    handoff(
        "Security Agent",
        "Reviewer Agent"
    )

    review = await execute_agent(
        "Reviewer Agent",
        lambda: review_findings(
            state["repository_url"],
            state["goal"],
            state["code_analysis"],
            state["security_analysis"]
        ),
        "Verifying evidence and evaluating findings."
    )

    if review.get("revision_required", False):

        emit_event(
            "review_requested",
            "Reviewer requested improvements.",
            {
                "instructions": review.get(
                    "revision_instructions", []
                )
            },
            agent="Reviewer Agent"
        )

    return {
        "review": review,
        "revision_instructions": review.get(
            "revision_instructions", []
        ),
        "execution_trace": add_trace(
            state,
            "Reviewer Agent",
            "agent_completed",
            review["summary"]
        )
    }


# ==========================================
# CONDITIONAL ROUTING
# ==========================================

def decide_next_step(state):

    revision_required = state["review"].get(
        "revision_required", False
    )

    revision_count = state.get(
        "revision_count", 0
    )

    max_revisions = state.get(
        "max_revisions", MAX_REVISIONS
    )

    if (
        revision_required
        and revision_count < max_revisions
    ):

        return "revise"

    return "finish"


# ==========================================
# REVISION NODE
# ==========================================

def revision_node(state):

    revision_count = (
        state.get("revision_count", 0) + 1
    )

    return {
        "revision_count": revision_count,
        "execution_trace": add_trace(
            state,
            "Orchestrator",
            "revision_started",
            f"Starting revision round "
            f"{revision_count}."
        )
    }


# ==========================================
# FINAL RESULT
# ==========================================

def finish_node(state):

    unresolved = state["review"].get(
        "revision_required", False
    )

    status = (
        "completed_with_limitations"
        if unresolved
        else "completed"
    )

    handoff(
        "Reviewer Agent",
        "Orchestrator"
    )

    return {
        "status": status,
        "execution_trace": add_trace(
            state,
            "Orchestrator",
            "analysis_completed",
            f"Workflow finished: {status}."
        )
    }


# ==========================================
# BUILD LANGGRAPH WORKFLOW
# ==========================================

def build_workflow(checkpointer=None):

    graph = StateGraph(AnalysisState)

    graph.add_node(
        "repository", repository_node
    )

    graph.add_node(
        "planner", planner_node
    )

    graph.add_node(
        "code_analyst", code_analyst_node
    )

    graph.add_node(
        "security", security_node
    )

    graph.add_node(
        "reviewer", reviewer_node
    )

    graph.add_node(
        "revision", revision_node
    )

    graph.add_node(
        "finish", finish_node
    )

    graph.add_edge(START, "repository")

    graph.add_edge("repository", "planner")

    graph.add_edge("planner", "code_analyst")

    graph.add_edge("code_analyst", "security")

    graph.add_edge("security", "reviewer")

    graph.add_conditional_edges(
        "reviewer",
        decide_next_step,
        {
            "revise": "revision",
            "finish": "finish"
        }
    )

    graph.add_edge(
        "revision", "code_analyst"
    )

    graph.add_edge("finish", END)

    return graph.compile(
    checkpointer=checkpointer
    )


workflow = build_workflow()


# ==========================================
# RUN COMPLETE WORKFLOW
# ==========================================

async def run_workflow(
    repository_url: str,
    goal: str
):

    initial_state = {
        "repository_url": repository_url,
        "goal": goal,
        "revision_count": 0,
        "max_revisions": MAX_REVISIONS,
        "revision_instructions": [],
        "execution_trace": [],
        "status": "running"
    }

    return await workflow.ainvoke(
        initial_state,
        config={"recursion_limit": 20}
    )
