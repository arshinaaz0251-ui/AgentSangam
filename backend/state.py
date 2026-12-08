
from typing import TypedDict


class AnalysisState(TypedDict, total=False):

    repository_url: str

    goal: str

    repository: dict

    plan: dict

    code_analysis: dict

    security_analysis: dict

    review: dict

    revision_count: int

    max_revisions: int

    revision_instructions: list[str]

    execution_trace: list[dict]

    status: str
