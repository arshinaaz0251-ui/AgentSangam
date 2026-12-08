
import { useEffect, useState, useRef } from "react";

import {
  Link,
  useParams,
  useSearchParams,
} from "react-router-dom";

import {
  GitBranch,
  ClipboardList,
  Code2,
  ShieldCheck,
  FileCheck,
  ArrowRight,
  Activity,
  CheckCircle,
  Clock,
  Square,
  AlertCircle,
  Radio,
  Home,
  RefreshCw,
} from "lucide-react";

import useAnalysis, {
  cancelAnalysis,
} from "../hooks/useAnalysis";

import "../styles/mission-control.css";

const agents = [
  {
    name: "GitHub Tool",
    label: "GitHub Tool",
    description: "Fetching repo",
    icon: GitBranch,
    color: "#a78bfa",
  },
  {
    name: "Planner Agent",
    label: "Planner",
    description: "Creating plan",
    icon: ClipboardList,
    color: "#c084fc",
  },
  {
    name: "Code Analyst Agent",
    label: "Code Analyst",
    description: "Analyzing code",
    icon: Code2,
    color: "#22d3ee",
  },
  {
    name: "Security Agent",
    label: "Security",
    description: "Reviewing risks",
    icon: ShieldCheck,
    color: "#facc15",
  },
  {
    name: "Reviewer Agent",
    label: "Reviewer",
    description: "Verifying findings",
    icon: FileCheck,
    color: "#60a5fa",
  },
];

function agentStatus(agent, events) {
  let status = "waiting";

  for (const event of events) {
    if (event.event === "analysis_restarted") {
      status = "waiting";
    }

    if (
      event.event === "revision_started" &&
      !["GitHub Tool", "Planner Agent"].includes(
        agent.name
      )
    ) {
      status = "waiting";
    }

    if (event.agent !== agent.name) continue;

    if (
      event.event === "agent_started" ||
      (
        agent.name === "GitHub Tool" &&
        event.event === "tool_started"
      )
    ) {
      status = "running";
    }

    if (
      event.event === "agent_completed" ||
      (
        agent.name === "Planner Agent" &&
        event.event === "plan_created"
      ) ||
      (
        agent.name === "GitHub Tool" &&
        event.event === "tool_completed"
      )
    ) {
      status = "completed";
    }

    if (
      event.event === "agent_error" ||
      (
        agent.name === "GitHub Tool" &&
        event.event === "tool_error"
      )
    ) {
      status = "failed";
    }
  }

  return status;
}

function formatTime(seconds) {
  return [
    Math.floor(seconds / 3600),
    Math.floor((seconds % 3600) / 60),
    seconds % 60,
  ]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}

function eventColor(type) {
  if (/error|failed|cancelled/.test(type)) {
    return "#f87171";
  }

  if (/retry|revision/.test(type)) {
    return "#facc15";
  }

  if (/completed|plan_created/.test(type)) {
    return "#4ade80";
  }

  return "#a78bfa";
}

export default function MissionControlPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();

  const analysisId =
    id || searchParams.get("analysisId");

  return (
    <MissionContent
      key={analysisId}
      id={analysisId}
    />
  );
}

function MissionContent({ id }) {
  const {
    job,
    events,
    connection,
    error,
    retrying,
    retryAnalysis,
  } = useAnalysis(id);

  const [now, setNow] = useState(Date.now);
  const [stopping, setStopping] = useState(false);
  const [stopError, setStopError] = useState("");

  const logRef = useRef(null);

  const status = job?.status || "connecting";

  const completed = [
    "completed",
    "completed_with_limitations",
  ].includes(status);

  const finished =
    completed ||
    status === "failed" ||
    status === "cancelled";

  const retryCount = job?.retry_count ?? 0;
  const maxRetries = job?.max_retries ?? 2;

  const recoveryMessage = job?.can_retry
    ? "Resume from a saved checkpoint when available."
    : job?.retry_block_reason ||
      (
        retryCount >= maxRetries
          ? "Maximum recovery attempts reached."
          : "This analysis cannot be resumed. Start a new analysis."
      );

  useEffect(() => {
    if (finished) return;

    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(timer);
  }, [finished]);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop =
        logRef.current.scrollHeight;
    }
  }, [events]);

  const states = agents.map((agent) => ({
    ...agent,
    status: completed
      ? "completed"
      : agentStatus(agent, events),
  }));

  const completedCount = states.filter(
    (agent) => agent.status === "completed"
  ).length;

  const progress = Math.round(
    (completedCount / agents.length) * 100
  );

  const startTime = events[0]
    ? new Date(events[0].timestamp).getTime()
    : now;

  const endTime = finished && events.length
    ? new Date(events.at(-1).timestamp).getTime()
    : now;

  const elapsed = Math.max(
    0,
    Math.floor((endTime - startTime) / 1000)
  );

  const planEvent = [...events]
    .reverse()
    .find((event) => event.event === "plan_created");

  const plan =
    job?.report?.plan ||
    planEvent?.data?.plan ||
    planEvent?.data;

  async function resumeMission() {
    if (!job?.can_retry || retrying) return;

    setStopError("");

    try {
      await retryAnalysis();
      setNow(Date.now());
    } catch (err) {
      setStopError(err.message);
    }
  }

  async function stopMission() {
    if (!window.confirm("Stop this analysis?")) {
      return;
    }

    setStopping(true);
    setStopError("");

    try {
      await cancelAnalysis(id);
    } catch (err) {
      setStopError(err.message);
    } finally {
      setStopping(false);
    }
  }

  return (
    <main className="mc-page">
      <div className="mc-container">

        <header className="mc-header">
          <div className="mc-heading">
            <Link
              to="/dashboard"
              className="mc-home"
              aria-label="Dashboard"
            >
              <Home size={22} />
            </Link>

            <div>
              <div className="mc-eyebrow">
                <Radio size={13} />
                LIVE MISSION CONTROL
              </div>

              <h1>
                {completed
                  ? "Analysis Completed"
                  : status === "failed"
                    ? "Analysis Failed"
                    : status === "cancelled"
                      ? "Analysis Cancelled"
                      : "Analysis in Progress"}
              </h1>

              <p>Multiple Minds. One Mission.</p>
            </div>
          </div>

          <div className="mc-controls">
            <span
              className={`mc-status mc-status-${status}`}
            >
              <span />
              {status.replaceAll("_", " ")}
            </span>

            <span className="mc-timer">
              <Clock size={15} />
              {formatTime(elapsed)}
            </span>

            {!finished && (
              <button
                className="mc-stop"
                onClick={stopMission}
                disabled={stopping || !job}
                title="Stop analysis"
                aria-label="Stop analysis"
              >
                <Square size={17} />
              </button>
            )}
          </div>
        </header>

        <section className="mc-repository">
          <div className="mc-repo-name">
            <GitBranch size={22} />

            <strong>
              {job?.repository_url?.replace(
                "https://github.com/",
                ""
              ) || "Loading repository..."}
            </strong>
          </div>

          <p>
            {job?.goal ||
              "Retrieving mission objective..."}
          </p>
        </section>

        {(error || stopError || job?.error) && (
          <div className="mc-error" role="alert">
            <AlertCircle size={18} />
            {error || stopError || job?.error}
          </div>
        )}

        <section className="mc-workflow">
          {states.map((agent, index) => {
            const Icon = agent.icon;

            return (
              <div
                className="mc-agent-group"
                key={agent.name}
              >
                <div
                  className={`mc-agent mc-agent-${agent.status}`}
                  style={{
                    "--agent-color": agent.color,
                  }}
                >
                  <div className="mc-agent-circle">
                    <Icon size={30} />

                    {agent.status === "completed" && (
                      <span className="mc-agent-check">
                        <CheckCircle size={18} />
                      </span>
                    )}
                  </div>

                  <h3>{agent.label}</h3>

                  <p>
                    {agent.status === "completed"
                      ? "Completed"
                      : agent.status === "running"
                        ? agent.description
                        : agent.status === "failed"
                          ? "Failed"
                          : "Waiting"}
                  </p>
                </div>

                {index < states.length - 1 && (
                  <div
                    className={`mc-connector ${
                      agent.status === "completed"
                        ? "mc-connector-active"
                        : ""
                    }`}
                  >
                    <ArrowRight size={20} />
                  </div>
                )}
              </div>
            );
          })}
        </section>

        <div className="mc-grid">

          <section className="mc-panel">
            <div className="mc-panel-header">
              <h2>
                <Activity size={19} />
                Live Execution Events
              </h2>

              <span className="mc-connection">
                {connection}
              </span>
            </div>

            <div className="mc-events" ref={logRef}>
              {events.length === 0 && (
                <div className="mc-empty">
                  Waiting for backend events...
                </div>
              )}

              {events.map((event) => (
                <div
                  className="mc-event"
                  key={event.id}
                >
                  <span
                    className="mc-event-dot"
                    style={{
                      background: eventColor(
                        event.event
                      ),
                    }}
                  />

                  <div className="mc-event-body">
                    <strong>{event.agent}</strong>
                    <p>{event.message}</p>
                  </div>

                  <time>
                    {new Date(
                      event.timestamp
                    ).toLocaleTimeString()}
                  </time>
                </div>
              ))}
            </div>
          </section>

          <section className="mc-panel">
            <div className="mc-panel-header">
              <h2>Overall Progress</h2>
            </div>

            <div className="mc-progress-content">
              <div
                className="mc-progress-ring"
                style={{
                  "--progress": `${progress}%`,
                }}
                role="progressbar"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Completed workflow stages"
              >
                <div className="mc-progress-inner">
                  <strong>{progress}%</strong>

                  <span>
                    {completedCount} of {agents.length} stages
                  </span>
                </div>
              </div>

              <div className="mc-checklist">
                {states.map((agent) => (
                  <div
                    key={agent.name}
                    className={`mc-checklist-${agent.status}`}
                  >
                    {agent.status === "completed" ? (
                      <CheckCircle size={17} />
                    ) : (
                      <span className="mc-small-circle" />
                    )}

                    {agent.label}
                  </div>
                ))}
              </div>
            </div>
          </section>

        </div>

        {plan?.objective && (
          <section className="mc-panel mc-plan">
            <div className="mc-panel-header">
              <h2>
                <ClipboardList size={19} />
                Execution Plan
              </h2>
            </div>

            <p>{plan.objective}</p>

            <div className="mc-plan-tasks">
              {(plan.tasks || []).map((task, index) => (
                <div
                  className="mc-task"
                  key={index}
                >
                  <span>0{index + 1}</span>

                  <div>
                    <strong>
                      {task.agent.replaceAll("_", " ")}
                    </strong>

                    <p>{task.task}</p>

                    {(task.files || []).map((file) => (
                      <code key={file}>
                        {file}
                      </code>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {completed && (
          <section className="mc-complete">
            <CheckCircle size={28} />

            <div>
              <h3>Mission Completed</h3>

              <p>
                {status === "completed_with_limitations"
                  ? "Report ready with unresolved limitations."
                  : "Your analysis report is ready."}
              </p>
            </div>

            <Link
              to={`/analysis/${id}/report`}
              className="mc-primary"
            >
              View Final Report
              <ArrowRight size={18} />
            </Link>
          </section>
        )}

        {status === "failed" && (
          <section className="mc-recovery">
            <div className="mc-recovery-heading">
              <AlertCircle size={26} />

              <div>
                <h3>Mission Interrupted</h3>

                <p>{recoveryMessage}</p>
              </div>
            </div>

            <div className="mc-recovery-info">
              <span>Recovery attempts used</span>

              <strong>
                {retryCount} / {maxRetries}
              </strong>
            </div>

            <div className="mc-recovery-actions">

              {job?.can_retry && (
                <button
                  type="button"
                  className="mc-primary mc-resume-button"
                  onClick={resumeMission}
                  disabled={retrying}
                >
                  <RefreshCw
                    size={17}
                    className={
                      retrying ? "mc-retry-spin" : ""
                    }
                  />

                  {retrying
                    ? "Resuming..."
                    : "Resume Analysis"}
                </button>
              )}

              <Link
                to="/analysis/new"
                className="mc-secondary"
              >
                Start New Analysis
                <ArrowRight size={17} />
              </Link>

            </div>
          </section>
        )}

        {status === "cancelled" && (
          <Link
            to="/analysis/new"
            className="mc-primary"
          >
            Start New Analysis
            <ArrowRight size={18} />
          </Link>
        )}

        <footer className="mc-footer">
          AgentSangam &middot; Multiple Minds. One Mission.
        </footer>

      </div>
    </main>
  );
}
