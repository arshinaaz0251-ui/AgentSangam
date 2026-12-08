
# AgentSangam

### Multiple Minds. One Mission.

An intelligent multi-agent software engineering workspace
that transforms public GitHub repositories into structured,
evidence-backed engineering insights.

![React](https://img.shields.io/badge/Frontend-React-61DAFB)
![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688)
![LangGraph](https://img.shields.io/badge/Orchestration-LangGraph-purple)
![Gemini](https://img.shields.io/badge/AI-Gemini%202.5%20Flash-blue)
![SQLite](https://img.shields.io/badge/Database-SQLite-003B57)

---

## Overview

AgentSangam is a collaborative AI engineering system
designed to analyze public GitHub repositories through
four specialized AI agents.

Instead of relying on a single AI response, AgentSangam
coordinates planning, code analysis, defensive security
review and evidence verification through a structured
multi-agent workflow.

Users can observe agent activities, tool calls, handoffs,
execution progress and recovery events in real time.

## Problem Statement

Understanding unfamiliar codebases and identifying
potential software quality issues can be time-consuming.

Single-agent AI systems may produce unsupported findings,
lack transparent execution and struggle to recover from
temporary service failures.

AgentSangam addresses these challenges through specialized
agent collaboration, source evidence checking and
checkpoint-based workflow recovery.

## Hackathon Theme

Theme 3: Multi-Agent Collaboration

AgentSangam demonstrates:

- Specialized AI agents with distinct responsibilities.
- Centralized workflow orchestration.
- Structured agent-to-agent handoffs.
- Real-time agent activity visualization.
- A reviewer-driven critique and revision mechanism.
- Bounded execution and recovery attempts.
- Real GitHub API integration.
- Evidence-backed report generation.

## Meet the Agents

| Agent | Role | Responsibility |
|---|---|---|
| Planner | The Strategist | Understands the objective and creates an execution plan. |
| Code Analyst | The Engineer | Identifies potential bugs, performance and maintainability issues. |
| Security | The Guardian | Performs defensive security analysis. |
| Reviewer | The Verifier | Evaluates findings, checks evidence and requests revisions when necessary. |

All four agents use Gemini 2.5 Flash with specialized
instructions and structured outputs.

## System Architecture

```mermaid
flowchart TD
    U[User] --> F[React Frontend]
    F --> A[FastAPI Backend]
    A --> O[LangGraph Orchestrator]

    O --> G[GitHub Repository Tool]
    G --> P[Planner Agent]
    P --> C[Code Analyst Agent]
    C --> S[Security Agent]
    S --> R[Reviewer Agent]

    C --> T[Source File Reader]
    S --> T
    R --> E[Evidence Validator]

    R --> D{Revision Required?}
    D -->|Yes - within limit| C
    D -->|No or limit reached| Q[Final Report]

    O --> K[SQLite Checkpoints]
    O --> L[Live Execution Events]
    L --> F
    Q --> F
```

## Execution Workflow

1. The user submits a public GitHub repository URL
   and an analysis objective.
2. The GitHub tool retrieves repository metadata
   and supported source file paths.
3. The Planner creates a structured execution plan.
4. The Code Analyst examines selected source files.
5. The Security Agent performs a defensive review.
6. The Reviewer checks findings against source evidence.
7. If necessary, one additional revision round is allowed.
8. The system generates the final structured report.

The workflow supports a maximum of one revision round,
keeping agent collaboration bounded.

## Key Features

### Multi-Agent Collaboration

Four specialized agents collaborate through a structured
LangGraph workflow with explicit task handoffs.

### Live Mission Control

- Agent execution status.
- Live tool activity.
- Execution timeline.
- Progress indicators.
- Structured execution plan.
- Error and recovery events.
- Analysis cancellation.

### Evidence-Backed Reports

- Finding severity and category.
- Source file paths.
- Source line references.
- Evidence snippets.
- Finding explanations.
- Suggested improvements.
- Reviewer decisions.
- JSON report export.

### Intelligent Failure Recovery

- Automatic retries for temporary AI service failures.
- Checkpoint-based workflow recovery.
- Permanent and temporary error classification.
- Maximum of two manual recovery attempts.
- Duplicate active-analysis protection.
- Recovery from the last available workflow checkpoint.

### User Workspace

- User registration and authentication.
- Personalized dashboard.
- Analysis history.
- Search and status filters.
- Profile management.
- Password management.
- Session management.
- Light, dark and system themes.

### Security and Privacy

- Read-only public repository access.
- No execution of repository source code.
- No modification of repository contents.
- Argon2 password hashing.
- HTTP-only session cookies.
- Server-side session management.
- User-specific analysis access.
- Request rate limiting.
- Sensitive-content redaction.
- Prompt injection mitigation.
- Restricted source file access.
- Backend-only API credentials.

## Integrated Tools

| Tool | Purpose |
|---|---|
| GitHub Repository Tool | Retrieves public repository metadata and file structure. |
| Source File Reader | Retrieves supported source files with line references. |
| Evidence Validator | Checks whether reported evidence matches source content. |

## Technology Stack

### Frontend

- React
- Vite
- React Router
- Motion
- Three.js
- React Three Fiber
- React Three Drei
- Lucide React
- Recharts
- CSS

### Backend

- Python
- FastAPI
- LangGraph
- LangChain Google GenAI
- Gemini 2.5 Flash
- Pydantic
- HTTPX
- Uvicorn

### Database and Communication

- SQLite
- LangGraph SQLite Checkpoints
- REST APIs
- Server-Sent Events (SSE)

## Project Structure

```text
AgentSangam/
|
|-- backend/
|   |-- agents/
|   |   |-- planner.py
|   |   |-- code_analyst.py
|   |   |-- security.py
|   |   |-- reviewer.py
|   |
|   |-- tools/
|   |   |-- github_tool.py
|   |   |-- file_reader.py
|   |   |-- evidence_validator.py
|   |
|   |-- main.py
|   |-- workflow.py
|   |-- streaming.py
|   |-- state.py
|   |-- schemas.py
|   |-- llm.py
|   |-- auth.py
|   |-- database.py
|   |-- analysis_store.py
|   |-- checkpoint_manager.py
|   |-- event_tracker.py
|   |-- failure_policy.py
|   |-- submission_guard.py
|   |-- rate_limiter.py
|   |-- security_config.py
|   |-- agent_guard.py
|   |-- requirements.txt
|   |-- .env.example
|
|-- frontend/
|   |-- public/
|   |-- src/
|   |   |-- assets/
|   |   |-- components/
|   |   |-- context/
|   |   |-- hooks/
|   |   |-- pages/
|   |   |-- services/
|   |   |-- styles/
|   |   |-- App.jsx
|   |   |-- main.jsx
|   |
|   |-- package.json
|   |-- package-lock.json
|   |-- vite.config.js
|   |-- .env.example
|
|-- .gitignore
|-- README.md
```

## Getting Started

### Prerequisites

- Python 3.14 (local development version)
- Node.js 24
- npm
- Git
- Google Gemini API key
- GitHub API token for authenticated API access

### 1. Clone the Repository

Clone this repository and open the AgentSangam folder
in your preferred development environment.

### 2. Backend Setup

Open a terminal in the backend directory.

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```cmd
venv\Scripts\activate
```

Install the dependencies:

```bash
pip install -r requirements.txt
```

Create a local environment file on Windows:

```cmd
copy .env.example .env
```

Configure the environment variables in `.env`.

```env
GOOGLE_API_KEY=your_google_api_key_here
GEMINI_MODEL=gemini-2.5-flash
GITHUB_TOKEN=your_github_token_here
SECURE_COOKIE=false
ENABLE_DEV_ENDPOINTS=false
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:5174,http://127.0.0.1:5173,http://127.0.0.1:5174
```

Start the backend:

```bash
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

Backend:

http://localhost:8000

API Documentation:

http://localhost:8000/docs

### 3. Frontend Setup

Open a separate terminal from the project root.

```bash
cd frontend
npm ci
```

Create the frontend environment file on Windows:

```cmd
copy .env.example .env
```

Configure:

```env
VITE_API_URL=http://localhost:8000
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite.

### 4. Production Build

```bash
npm run build
npm run lint
```

## Example Analysis

Repository:

https://github.com/mdn/todo-react

Objective:

> Analyze this React application for bugs, code quality,
> performance and potential security issues. Provide
> evidence-backed findings with file names, line numbers,
> severity levels and practical recommendations.
> Verify all findings before generating the final report.

The system creates an execution plan, coordinates the
agents, checks source evidence and generates a report.

## API Endpoints

### Authentication

| Method | Endpoint |
|---|---|
| POST | /api/auth/signup |
| POST | /api/auth/signin |
| GET | /api/auth/me |
| PATCH | /api/auth/profile |
| POST | /api/auth/change-password |
| GET | /api/auth/sessions |
| POST | /api/auth/signout-others |
| POST | /api/auth/signout |

### Analysis and Dashboard

| Method | Endpoint |
|---|---|
| POST | /api/analyses |
| GET | /api/analyses |
| GET | /api/analyses/{id} |
| GET | /api/analyses/{id}/events |
| POST | /api/analyses/{id}/cancel |
| POST | /api/analyses/{id}/retry |
| GET | /api/dashboard |

Interactive API documentation is available at `/docs`.

## Validation and Testing

Local development validation has included:

- Successful frontend production builds.
- Successful ESLint checks.
- User registration and authentication.
- Protected dashboard access.
- Complete multi-agent repository analysis.
- Analysis history and dashboard statistics.
- Source evidence validation.
- JSON report export.
- Invalid repository failure handling.
- Recovery after a temporary Gemini service failure.

Further testing is required for all revision paths,
concurrent usage and production deployment behavior.

## Performance Optimizations

- Route-based lazy loading.
- Separate asynchronous 3D visualization loading.
- Page-specific JavaScript and CSS bundles.
- Local variable fonts.
- Bounded agent execution.
- Limited source file context.
- Checkpoint-based recovery to reduce repeated work.

## Current Limitations

- Supports public GitHub repositories only.
- Primarily designed for small JavaScript, TypeScript,
  React and Node.js projects.
- Repository and source file selection is bounded.
- Analysis quality depends on the selected source files
  and AI model responses.
- Evidence matching does not guarantee that every
  interpretation or recommendation is correct.
- Findings require human review before implementation.
- Sensitive-content filtering and prompt injection
  mitigation are best-effort safeguards.
- GitHub and Gemini API limits may affect availability.
- SQLite storage and the single-worker architecture
  are intended for prototype-scale usage.
- Production deployment requires secure cookie settings,
  trusted origins and persistent database storage.
- This project is not a replacement for comprehensive
  security auditing or professional code review.

## Responsible AI

AgentSangam is designed as a defensive engineering
assistant.

It does not execute repository code, modify repositories,
automatically apply fixes or perform destructive actions.

Its findings are intended to support human decision-making.

## Future Scope

- Additional programming language support.
- Commit-pinned repository analysis.
- Pull request analysis.
- Repository comparison.
- Automated test recommendations.
- Advanced static analysis integrations.
- Scalable database and worker infrastructure.
- Human-approved remediation workflows.

## Project Status

Functional hackathon prototype.

Production deployment and additional reliability
validation are in progress.

---

## AgentSangam

**Multiple Minds. One Mission.**
