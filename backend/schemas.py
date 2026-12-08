
from typing import Literal
from pydantic import BaseModel, Field


class AnalysisRequest(BaseModel):
    repository_url: str
    goal: str = Field(min_length=3, max_length=2000)


class AgentTask(BaseModel):
    agent: Literal[
        "code_analyst",
        "security",
        "reviewer"
    ]

    task: str
    files: list[str]


class ExecutionPlan(BaseModel):
    objective: str
    project_summary: str
    selected_files: list[str] = Field(max_length=10)
    tasks: list[AgentTask] = Field(
        min_length=3,
        max_length=6
    )


class Finding(BaseModel):
    title: str

    category: Literal[
        "bug",
        "code_quality",
        "performance",
        "maintainability",
        "security"
    ]

    severity: Literal[
        "low",
        "medium",
        "high",
        "critical"
    ]

    file_path: str
    start_line: int = Field(ge=1)
    end_line: int = Field(ge=1)
    evidence: str
    explanation: str
    suggested_improvement: str


class AgentReport(BaseModel):
    summary: str
    findings: list[Finding] = Field(max_length=15)
    limitations: list[str]


class ReviewDecision(BaseModel):

    finding_id: str

    decision: Literal[
        "accepted",
        "rejected",
        "needs_revision",
        "duplicate"
    ]

    reason: str

    revised_severity: Literal[
        "low",
        "medium",
        "high",
        "critical"
    ]

    duplicate_of: str = ""


class ReviewReport(BaseModel):

    summary: str

    decisions: list[ReviewDecision]

    revision_required: bool

    revision_instructions: list[str]

    limitations: list[str]
