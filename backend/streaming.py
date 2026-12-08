
import asyncio
import json

from uuid import uuid4

from fastapi import (
    APIRouter,
    HTTPException,
    Request,
    Depends
)

from fastapi.responses import StreamingResponse

from schemas import AnalysisRequest
from workflow import build_workflow, MAX_REVISIONS

from rate_limiter import enforce_rate_limit

from security_config import (
    ANALYSIS_LIMIT,
    ANALYSIS_WINDOW
)

from checkpoint_manager import (
    checkpoint_manager,
    get_workflow_config,
    MAX_MANUAL_RETRIES
)

from event_tracker import (
    set_event_handler,
    reset_event_handler
)

from tools.github_tool import parse_github_url
from auth import get_current_user, check_origin

from failure_policy import (
    get_failure_category,
    get_failure_message,
    get_saved_failure_category,
    recovery_allowed,
    get_recovery_block_reason
)

from submission_guard import find_duplicate_analysis

from analysis_store import (
    now,
    save_analysis,
    get_saved_analysis,
    list_analyses,
    get_dashboard_stats,
    recover_interrupted_analyses
)


router = APIRouter(prefix="/api")

analyses = {}
tasks = {}

MAX_ACTIVE_JOBS = 1

TERMINAL_STATUSES = {
    "completed",
    "completed_with_limitations",
    "failed",
    "cancelled"
}

recover_interrupted_analyses()


# ==========================================
# OWNERSHIP AND CAPACITY
# ==========================================

def get_owned_job(analysis_id, user_id):

    job = analyses.get(analysis_id)

    if job is not None:

        if job["user_id"] != user_id:

            raise HTTPException(
                status_code=404,
                detail="Analysis not found."
            )

        return job

    job = get_saved_analysis(
        analysis_id,
        user_id
    )

    if job is None:

        raise HTTPException(
            status_code=404,
            detail="Analysis not found."
        )

    return job


def public_job(job):

    result = {
        key: value
        for key, value in job.items()
        if key != "user_id"
    }

    result["max_retries"] = MAX_MANUAL_RETRIES

    result["can_retry"] = (
        recovery_allowed(job)
        and job.get("retry_count", 0)
        < MAX_MANUAL_RETRIES
    )

    result["retry_block_reason"] = (
        get_recovery_block_reason(
            job,
            MAX_MANUAL_RETRIES
        )
    )

    result["failure_category"] = (
        get_saved_failure_category(job)
        if job["status"] == "failed"
        else None
    )

    return result


def ensure_capacity():

    active_jobs = sum(
        not task.done()
        for task in tasks.values()
    )

    if active_jobs >= MAX_ACTIVE_JOBS:

        raise HTTPException(
            status_code=429,
            detail="Another analysis is running."
        )


# ==========================================
# EVENT STORAGE
# ==========================================

def emit(job, event, agent, message, data=None):

    item = {
        "id": len(job["events"]) + 1,
        "event": event,
        "agent": agent,
        "message": message,
        "timestamp": now(),
        "data": data or {}
    }

    job["events"].append(item)

    save_analysis(job)


def publish_trace(job, result, trace_position):

    trace = result.get("execution_trace", [])

    for item in trace[trace_position:]:

        event = item["event"]
        agent = item["agent"]

        if event == "analysis_completed":
            continue

        data = {}

        if event == "plan_created":

            data = result.get("plan", {})

        elif event == "revision_started":

            data = {
                "revision_count": result.get(
                    "revision_count", 0
                ),
                "max_revisions": MAX_REVISIONS
            }

        elif event == "agent_completed":

            if agent == "Code Analyst Agent":

                data = {
                    "total_findings": result.get(
                        "code_analysis", {}
                    ).get("total_findings", 0)
                }

            elif agent == "Security Agent":

                data = {
                    "total_findings": result.get(
                        "security_analysis", {}
                    ).get("total_findings", 0)
                }

            elif agent == "Reviewer Agent":

                review = result.get("review", {})

                data = {
                    "revision_required": review.get(
                        "revision_required", False
                    ),
                    "evidence_validation": review.get(
                        "evidence_validation", {}
                    )
                }

        emit(
            job,
            event,
            agent,
            item["message"],
            data
        )

        if event == "plan_created":

            emit(
                job,
                "agent_completed",
                "Planner Agent",
                "Execution planning completed."
            )

    return len(trace)


# ==========================================
# EXECUTE OR RESUME ANALYSIS
# ==========================================

async def execute_analysis(
    analysis_id,
    resume=False
):

    job = analyses[analysis_id]

    job["status"] = "running"
    job["error"] = None

    initial_state = {
        "repository_url": job["repository_url"],
        "goal": job["goal"],
        "revision_count": 0,
        "max_revisions": MAX_REVISIONS,
        "revision_instructions": [],
        "execution_trace": [],
        "status": "running"
    }

    result = dict(initial_state)

    trace_position = 0

    def live_event_handler(
        event,
        agent,
        message,
        data
    ):

        emit(
            job,
            event,
            agent,
            message,
            data
        )

    token = set_event_handler(
        live_event_handler
    )

    try:

        async with checkpoint_manager() as saver:

            graph = build_workflow(
                checkpointer=saver
            )

            config = get_workflow_config(
                analysis_id
            )

            graph_input = initial_state
            snapshot = None

            if resume:

                snapshot = await graph.aget_state(
                    config
                )

                if snapshot.values:

                    result.update(snapshot.values)

                    trace_position = len(
                        result.get(
                            "execution_trace", []
                        )
                    )

                    graph_input = None

                    emit(
                        job,
                        "analysis_resumed",
                        "Orchestrator",
                        "Resuming from saved workflow checkpoint.",
                        {
                            "retry_count": job.get(
                                "retry_count", 0
                            ),
                            "next_nodes": list(
                                snapshot.next
                            )
                        }
                    )

                else:

                    emit(
                        job,
                        "analysis_restarted",
                        "Orchestrator",
                        "No checkpoint available. "
                        "Restarting the workflow."
                    )

            else:

                emit(
                    job,
                    "analysis_started",
                    "Orchestrator",
                    "Analysis started."
                )

            already_finished = (
                resume
                and snapshot is not None
                and graph_input is None
                and result.get("status") in {
                    "completed",
                    "completed_with_limitations"
                }
                and not snapshot.next
            )

            if not already_finished:

                async for update in graph.astream(
                    graph_input,
                    config=config,
                    stream_mode="updates"
                ):

                    for node, changes in update.items():

                        if not isinstance(
                            changes, dict
                        ):
                            continue

                        result.update(changes)

                        trace_position = publish_trace(
                            job,
                            result,
                            trace_position
                        )

            final_snapshot = await graph.aget_state(
                config
            )

            result.update(
                final_snapshot.values
            )

            if (
                final_snapshot.next
                or result.get("status") not in {
                    "completed",
                    "completed_with_limitations"
                }
            ):

                raise RuntimeError(
                    "Workflow did not finish."
                )

            final_report = {
                "status": result["status"],
                "repository": result["repository"]["name"],
                "goal": result["goal"],
                "plan": result["plan"],
                "code_analysis": result["code_analysis"],
                "security_analysis": result["security_analysis"],
                "review": result["review"],
                "revision_count": result["revision_count"],
                "max_revisions": result["max_revisions"],
                "execution_trace": result["execution_trace"]
            }

        job["report"] = final_report
        job["status"] = result["status"]

        emit(
            job,
            "analysis_completed",
            "Orchestrator",
            "Final report is ready.",
            {
                "status": job["status"],
                "analysis_id": analysis_id,
                "revision_count": result["revision_count"]
            }
        )

    except asyncio.CancelledError:

        job["status"] = "cancelled"

        emit(
            job,
            "analysis_cancelled",
            "Orchestrator",
            "Analysis cancelled."
        )

        raise

    except Exception as error:

        category = get_failure_category(error)

        print(
            "[Streaming] Analysis failed:",
            category
        )

        job["status"] = "failed"
        job["report"] = None
        job["error"] = get_failure_message(error)

        emit(
            job,
            "analysis_failed",
            "Orchestrator",
            job["error"],
            {
                "status": "failed",
                "category": category,
                "retry_count": job.get(
                    "retry_count", 0
                ),
                "max_retries": MAX_MANUAL_RETRIES
            }
        )

    finally:

        reset_event_handler(token)

        try:

            save_analysis(job)

        finally:

            analyses.pop(analysis_id, None)
            tasks.pop(analysis_id, None)


# ==========================================
# HISTORY AND DASHBOARD
# ==========================================

@router.get("/analyses")
async def analysis_history(
    user: dict = Depends(get_current_user)
):

    return {
        "analyses": list_analyses(user["id"])
    }


@router.get("/dashboard")
async def dashboard(
    user: dict = Depends(get_current_user)
):

    return {
        "stats": get_dashboard_stats(user["id"]),
        "recent_analyses": list_analyses(
            user["id"]
        )[:5]
    }


# ==========================================
# START ANALYSIS
# ==========================================

@router.post("/analyses", status_code=202)
async def start_analysis(
    request: AnalysisRequest,
    http_request: Request,
    user: dict = Depends(get_current_user)
):

    check_origin(http_request)

    try:

        owner, repo = parse_github_url(
            request.repository_url
        )

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    repository_url = (
        f"https://github.com/{owner}/{repo}"
    )

    goal = request.goal.strip()

    if len(goal) < 3:

        raise HTTPException(
            status_code=400,
            detail="Enter a valid analysis goal."
        )

    # Return an existing identical active analysis.

    duplicate = find_duplicate_analysis(
        analyses,
        user["id"],
        repository_url,
        goal
    )

    if duplicate is not None:

        return {
            "analysis_id": duplicate["analysis_id"],
            "status": duplicate["status"],
            "duplicate": True
        }

    ensure_capacity()

    enforce_rate_limit(
        "analysis",
        user["id"],
        ANALYSIS_LIMIT,
        ANALYSIS_WINDOW
    )

    analysis_id = str(uuid4())

    job = {
        "analysis_id": analysis_id,
        "user_id": user["id"],
        "repository_url": repository_url,
        "goal": goal,
        "status": "queued",
        "created_at": now(),
        "events": [],
        "report": None,
        "error": None,
        "retry_count": 0
    }

    save_analysis(job)

    analyses[analysis_id] = job

    tasks[analysis_id] = asyncio.create_task(
        execute_analysis(analysis_id)
    )

    return {
        "analysis_id": analysis_id,
        "status": "queued",
        "duplicate": False
    }


# ==========================================
# RETRY ANALYSIS
# ==========================================

@router.post(
    "/analyses/{analysis_id}/retry",
    status_code=202
)
async def retry_analysis(
    analysis_id: str,
    request: Request,
    user: dict = Depends(get_current_user)
):

    check_origin(request)

    job = get_owned_job(
        analysis_id,
        user["id"]
    )

    if job["status"] != "failed":

        raise HTTPException(
            status_code=409,
            detail="Only failed analyses can be resumed."
        )

    retry_count = job.get("retry_count", 0)

    block_reason = get_recovery_block_reason(
        job,
        MAX_MANUAL_RETRIES
    )

    if block_reason is not None:

        raise HTTPException(
            status_code=409,
            detail=block_reason
        )

    if not recovery_allowed(job):

        raise HTTPException(
            status_code=409,
            detail="This analysis cannot be resumed."
        )

    ensure_capacity()

    enforce_rate_limit(
        "analysis",
        user["id"],
        ANALYSIS_LIMIT,
        ANALYSIS_WINDOW
    )

    job["retry_count"] = retry_count + 1
    job["status"] = "queued"
    job["error"] = None
    job["report"] = None

    emit(
        job,
        "analysis_retry_requested",
        "Orchestrator",
        f"Recovery attempt "
        f"{job['retry_count']}/{MAX_MANUAL_RETRIES}.",
        {
            "retry_count": job["retry_count"],
            "max_retries": MAX_MANUAL_RETRIES
        }
    )

    analyses[analysis_id] = job

    tasks[analysis_id] = asyncio.create_task(
        execute_analysis(
            analysis_id,
            resume=True
        )
    )

    return {
        "analysis_id": analysis_id,
        "status": "queued",
        "retry_count": job["retry_count"]
    }


# ==========================================
# GET ANALYSIS
# ==========================================

@router.get("/analyses/{analysis_id}")
async def get_analysis(
    analysis_id: str,
    user: dict = Depends(get_current_user)
):

    return public_job(
        get_owned_job(
            analysis_id,
            user["id"]
        )
    )


# ==========================================
# LIVE EVENT STREAM
# ==========================================

@router.get("/analyses/{analysis_id}/events")
async def stream_events(
    analysis_id: str,
    request: Request,
    user: dict = Depends(get_current_user)
):

    job = get_owned_job(
        analysis_id,
        user["id"]
    )

    last_event_id = request.headers.get(
        "Last-Event-ID", "0"
    )

    try:

        start_position = max(
            0,
            min(
                int(last_event_id),
                len(job["events"])
            )
        )

    except ValueError:

        start_position = 0

    async def event_generator():

        position = start_position
        idle_ticks = 0

        yield "retry: 2000\n\n"

        while True:

            if await request.is_disconnected():
                break

            try:

                current_user = get_current_user(
                    request
                )

                if current_user["id"] != user["id"]:
                    break

            except HTTPException:
                break

            while position < len(job["events"]):

                event = job["events"][position]

                payload = json.dumps(
                    event,
                    ensure_ascii=False
                )

                yield (
                    f"id: {event['id']}\n"
                    f"event: {event['event']}\n"
                    f"data: {payload}\n\n"
                )

                position += 1
                idle_ticks = 0

            if job["status"] in TERMINAL_STATUSES:
                break

            await asyncio.sleep(0.25)

            idle_ticks += 1

            if idle_ticks >= 40:

                yield ": heartbeat\n\n"

                idle_ticks = 0

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache, no-store",
            "X-Accel-Buffering": "no"
        }
    )


# ==========================================
# CANCEL ANALYSIS
# ==========================================

@router.post("/analyses/{analysis_id}/cancel")
async def cancel_analysis(
    analysis_id: str,
    request: Request,
    user: dict = Depends(get_current_user)
):

    check_origin(request)

    job = get_owned_job(
        analysis_id,
        user["id"]
    )

    if job["status"] in TERMINAL_STATUSES:

        return {
            "analysis_id": analysis_id,
            "status": job["status"]
        }

    task = tasks.get(analysis_id)

    if task and not task.done():

        task.cancel()

        try:

            await task

        except asyncio.CancelledError:
            pass

    tasks.pop(analysis_id, None)

    if job["status"] not in TERMINAL_STATUSES:

        job["status"] = "cancelled"

        emit(
            job,
            "analysis_cancelled",
            "Orchestrator",
            "Analysis cancelled by user."
        )

    save_analysis(job)

    analyses.pop(analysis_id, None)

    return {
        "analysis_id": analysis_id,
        "status": job["status"]
    }
