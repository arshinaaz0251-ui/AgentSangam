import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";

import {
  GitBranch,
  ClipboardList,
  Code2,
  ShieldCheck,
  FileCheck,
  Rocket,
  ArrowRight,
  AlertCircle,
  LoaderCircle,
  Sparkles,
  LockKeyhole,
} from "lucide-react";

import DashboardLayout from "../components/layout/DashboardLayout";
import { startAnalysis } from "../services/analysisApi";

import "../styles/new-analysis.css";

const objectives = [
  {
    label: "Find Bugs",
    goal: "Identify bugs, logical errors and potential reliability issues.",
  },
  {
    label: "Code Quality",
    goal: "Review code quality, maintainability and architecture.",
  },
  {
    label: "Security",
    goal: "Perform a defensive security review and recommend safe improvements.",
  },
  {
    label: "Performance",
    goal: "Identify performance bottlenecks and optimization opportunities.",
  },
  {
    label: "Full Analysis",
    goal: "Analyze the repository for bugs, code quality, maintainability, performance and security improvements.",
  },
];

const agents = [
  {
    name: "Planner",
    role: "Strategize",
    description: "Creates the execution plan.",
    icon: ClipboardList,
    color: "#a855f7",
  },
  {
    name: "Code Analyst",
    role: "Analyze",
    description: "Reviews source code and logic.",
    icon: Code2,
    color: "#22d3ee",
  },
  {
    name: "Security",
    role: "Secure",
    description: "Identifies security concerns.",
    icon: ShieldCheck,
    color: "#eab308",
  },
  {
    name: "Reviewer",
    role: "Verify",
    description: "Validates findings and evidence.",
    icon: FileCheck,
    color: "#60a5fa",
  },
];

export default function NewAnalysisPage() {
  const navigate = useNavigate();

  const [repositoryUrl, setRepositoryUrl] = useState("");
  const [goal, setGoal] = useState("");
  const [selectedObjective, setSelectedObjective] =
    useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function selectObjective(objective) {
    setSelectedObjective(objective.label);
    setGoal(objective.goal);
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    setError("");

    const url = repositoryUrl.trim();

    const validRepository =
      /^https:\/\/github\.com\/[a-zA-Z0-9-]+\/[a-zA-Z0-9_.-]+\/?$/;

    if (!validRepository.test(url)) {
      setError("Enter a valid public GitHub repository URL.");
      return;
    }

    if (goal.trim().length < 3) {
      setError("Please enter an analysis objective.");
      return;
    }

    setLoading(true);

    try {
      const result = await startAnalysis(
        url,
        goal.trim()
      );

      if (!result.analysis_id) {
        throw new Error("No analysis ID was returned.");
      }

      navigate(
        `/mission-control?analysisId=${encodeURIComponent(
          result.analysis_id
        )}`
      );
    } catch (err) {
      setError(
        err instanceof TypeError
          ? "Cannot connect to the backend. Make sure the FastAPI server is running."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <DashboardLayout>
      <div className="as-analysis-page">

        <header className="as-analysis-heading">
          <div className="as-analysis-eyebrow">
            <Sparkles size={15} />
            AI ENGINEERING WORKSPACE
          </div>

          <h1>New Analysis</h1>

          <p>
            Launch your next mission with four
            specialized AI agents.
          </p>
        </header>

        <form
          className="as-analysis-form"
          onSubmit={handleSubmit}
        >

          <section className="as-analysis-panel">

            <div className="as-analysis-panel-title">
              <div className="as-analysis-icon">
                <GitBranch size={23} />
              </div>

              <div>
                <h2>Repository Configuration</h2>
                <p>
                  Tell our agents what to investigate.
                </p>
              </div>
            </div>

            <label
              className="as-analysis-label"
              htmlFor="repository-url"
            >
              GitHub Repository URL
            </label>

            <div className="as-analysis-input-wrapper">
              <GitBranch size={20} />

              <input
                id="repository-url"
                type="url"
                placeholder="https://github.com/owner/repository"
                value={repositoryUrl}
                onChange={(event) =>
                  setRepositoryUrl(event.target.value)
                }
                required
                disabled={loading}
              />
            </div>

            <p className="as-analysis-hint">
              Currently supports public GitHub repositories.
            </p>

            <label
              className="as-analysis-label"
              htmlFor="analysis-goal"
            >
              Analysis Objective
            </label>

            <textarea
              id="analysis-goal"
              placeholder="Describe what you want our agents to analyze..."
              value={goal}
              maxLength={2000}
              onChange={(event) => {
                setGoal(event.target.value);
                setSelectedObjective("");
              }}
              required
              disabled={loading}
            />

            <div className="as-analysis-counter">
              {goal.length}/2000
            </div>

            <p className="as-analysis-quick-label">
              Quick objectives
            </p>

            <div className="as-analysis-objectives">
              {objectives.map((objective) => (
                <button
                  key={objective.label}
                  type="button"
                  disabled={loading}
                  aria-pressed={
                    selectedObjective === objective.label
                  }
                  className={
                    selectedObjective === objective.label
                      ? "as-objective-btn as-selected"
                      : "as-objective-btn"
                  }
                  onClick={() =>
                    selectObjective(objective)
                  }
                >
                  {objective.label}
                </button>
              ))}
            </div>

          </section>

          <section className="as-analysis-panel">

            <div className="as-analysis-team-heading">
              <h2>Your AI Engineering Team</h2>
              <p>
                Four specialized agents. One shared mission.
              </p>
            </div>

            <div className="as-analysis-agent-grid">
              {agents.map((agent) => {
                const Icon = agent.icon;

                return (
                  <motion.div
                    key={agent.name}
                    className="as-analysis-agent-card"
                    style={{
                      "--agent-color": agent.color,
                    }}
                    whileHover={{ y: -5 }}
                  >
                    <div className="as-agent-ready">
                      <span />
                      Ready
                    </div>

                    <div className="as-agent-icon">
                      <Icon size={28} />
                    </div>

                    <h3>{agent.name}</h3>
                    <strong>{agent.role}</strong>
                    <p>{agent.description}</p>
                  </motion.div>
                );
              })}
            </div>

          </section>

          <div className="as-analysis-safety">
            <LockKeyhole size={22} />

            <div>
              <strong>Safe, read-only analysis</strong>
              <p>
                Agents inspect repository files without
                executing or modifying your code.
              </p>
            </div>
          </div>

          {error && (
            <div
              className="as-analysis-error"
              role="alert"
            >
              <AlertCircle size={20} />
              {error}
            </div>
          )}

          <motion.button
            type="submit"
            className="as-launch-analysis"
            disabled={loading}
            whileHover={loading ? {} : { scale: 1.015 }}
            whileTap={loading ? {} : { scale: 0.98 }}
          >
            {loading ? (
              <>
                <LoaderCircle
                  size={23}
                  className="as-analysis-spinner"
                />
                Launching Mission...
              </>
            ) : (
              <>
                <Rocket size={23} />
                Launch Analysis
                <ArrowRight size={21} />
              </>
            )}
          </motion.button>

          <p className="as-analysis-footer">
            Powered by Gemini Flash and LangGraph
          </p>

        </form>
      </div>
    </DashboardLayout>
  );
}