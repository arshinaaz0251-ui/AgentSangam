from pathlib import Path
from contextlib import asynccontextmanager

from langgraph.checkpoint.sqlite.aio import AsyncSqliteSaver

CHECKPOINT_PATH = Path(__file__).with_name(
    "checkpoints.db"
)

MAX_MANUAL_RETRIES = 2


@asynccontextmanager
async def checkpoint_manager():

    async with AsyncSqliteSaver.from_conn_string(
        str(CHECKPOINT_PATH)
    ) as checkpointer:

        await checkpointer.setup()

        yield checkpointer


def get_workflow_config(analysis_id):

    return {
        "configurable": {
            "thread_id": analysis_id
        },
        "recursion_limit": 20
    }