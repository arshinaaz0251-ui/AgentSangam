import {
  ClipboardList,
  CodeXml,
  ShieldCheck,
  FileCheck,
} from "lucide-react";

import { motion } from "motion/react";

const agents = [
  {
    name: "Planner",
    role: "Mission Strategy",
    description:
      "Creates intelligent execution plans.",
    icon: ClipboardList,
    color: "#A78BFA",
    rgb: "139, 92, 246",
  },
  {
    name: "Code Analyst",
    role: "Code Intelligence",
    description:
      "Identifies bugs and code quality issues.",
    icon: CodeXml,
    color: "#22D3EE",
    rgb: "34, 211, 238",
  },
  {
    name: "Security",
    role: "Defensive Review",
    description:
      "Reviews potential security weaknesses.",
    icon: ShieldCheck,
    color: "#FBBF24",
    rgb: "251, 191, 36",
  },
  {
    name: "Reviewer",
    role: "Evidence Verification",
    description:
      "Evaluates findings and source evidence.",
    icon: FileCheck,
    color: "#60A5FA",
    rgb: "96, 165, 250",
  },
];

export default function AgentStatus() {
  return (
    <section className="as-agents-panel">
      <div className="as-panel-header">
        <div>
          <h2>Your AI Engineering Team</h2>

          <p>
            Four specialized agents. One
            collaborative mission.
          </p>
        </div>

        <span className="as-team-label">
          04 AGENTS
        </span>
      </div>

      <div className="as-agent-grid">
        {agents.map((agent, index) => {
          const Icon = agent.icon;

          return (
            <motion.article
              key={agent.name}
              className="as-agent-card"
              style={{
                "--agent-color": agent.color,
                "--agent-rgb": agent.rgb,
              }}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.4,
                delay: index * 0.08,
              }}
            >
              <div className="as-agent-card-top">
                <div className="as-agent-icon">
                  <Icon size={23} />
                </div>

                <span className="as-agent-id">
                  0{index + 1}
                </span>
              </div>

              <h3>{agent.name}</h3>

              <span className="as-agent-role">
                {agent.role}
              </span>

              <p>{agent.description}</p>

              <div className="as-agent-state">
                <span />
                Awaiting Mission
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}