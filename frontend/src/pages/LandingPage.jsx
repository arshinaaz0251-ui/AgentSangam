
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { lazy, Suspense } from 'react'
import {
  Network,
  ArrowRight,
  ArrowUpRight,
  Play,
  GitBranch,
  ShieldCheck,
  ClipboardList,
  Code2,
  FileCheck,
  Radio,
  RefreshCw,
  Eye,
  Layers,
  Sparkles,
} from 'lucide-react'

import LandingNavbar from '../components/landing/LandingNavbar'
import EnergyBackground from '../components/landing/EnergyBackground'
const AgentConvergence = lazy(
  () => import('../components/landing/AgentConvergence')
)

import '../styles/landing.css'
import '../styles/landing-final.css'

const highlights = [
  {
    icon: Network,
    title: 'Multi-Agent Collaboration',
    description: 'Specialized AI agents working together.',
  },
  {
    icon: FileCheck,
    title: 'Evidence-Backed Results',
    description: 'Findings checked against source code.',
  },
  {
    icon: Radio,
    title: 'Real-Time Execution',
    description: 'Watch agents as they work.',
  },
]

const agents = [
  {
    number: '01',
    name: 'Planner',
    role: 'The Strategist',
    icon: ClipboardList,
    color: '#a78bfa',
    description:
      'Understands your objective and creates a focused repository analysis strategy.',
    tags: ['Goal understanding', 'Task planning'],
  },
  {
    number: '02',
    name: 'Code Analyst',
    role: 'The Engineer',
    icon: Code2,
    color: '#22d3ee',
    description:
      'Examines source code for potential bugs, performance and maintainability issues.',
    tags: ['Code quality', 'Static analysis'],
  },
  {
    number: '03',
    name: 'Security',
    role: 'The Guardian',
    icon: ShieldCheck,
    color: '#fbbf24',
    description:
      'Performs defensive security analysis and identifies potential risks.',
    tags: ['Risk detection', 'Defensive review'],
  },
  {
    number: '04',
    name: 'Reviewer',
    role: 'The Verifier',
    icon: FileCheck,
    color: '#38bdf8',
    description:
      'Checks source evidence, evaluates findings and requests revisions when needed.',
    tags: ['Evidence checking', 'Critique loop'],
  },
]

const workflow = [
  {
    icon: GitBranch,
    title: 'Connect',
    description:
      'Provide a public GitBranch repository and define your objective.',
  },
  {
    icon: ClipboardList,
    title: 'Plan',
    description:
      'The Planner selects relevant files and creates an execution plan.',
  },
  {
    icon: Network,
    title: 'Collaborate',
    description:
      'Specialized agents analyze the repository and hand off their findings.',
  },
  {
    icon: FileCheck,
    title: 'Verify',
    description:
      'The Reviewer evaluates findings and produces the final report.',
  },
]

const features = [
  {
    icon: Radio,
    title: 'Live Mission Control',
    description:
      'Observe actual agent activity, tool calls, handoffs and execution events.',
  },
  {
    icon: Network,
    title: 'Intelligent Orchestration',
    description:
      'Four specialized agents coordinated through a structured LangGraph workflow.',
  },
  {
    icon: FileCheck,
    title: 'Source Evidence Checking',
    description:
      'Findings include source file paths, line numbers and checked evidence.',
  },
  {
    icon: RefreshCw,
    title: 'Resilient Execution',
    description:
      'Automatic retries and a bounded revision loop handle temporary failures and critique.',
  },
  {
    icon: Eye,
    title: 'Transparent Collaboration',
    description:
      'Understand which agent performed each action throughout the analysis.',
  },
  {
    icon: ShieldCheck,
    title: 'Read-only by Design',
    description:
      'Review supported public repositories without executing or modifying their code.',
  },
]

function Reveal({ children, className = '', delay = 0 }) {
  const reduced = useReducedMotion()

  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration: reduced ? 0 : 0.6,
        delay: reduced ? 0 : delay,
      }}
    >
      {children}
    </motion.div>
  )
}

function SectionHeading({ label, title, accent, description }) {
  return (
    <Reveal className="as-section-heading">
      <span className="as-eyebrow">{label}</span>

      <h2>
        {title}{' '}
        <span className="as-gradient-text">{accent}</span>
      </h2>

      <p>{description}</p>
    </Reveal>
  )
}

export default function LandingPage() {
  return (
    <div className="landing-page as-landing">

      <LandingNavbar />

      <main>

        {/* FINAL SPLIT-SCREEN HERO */}

        <section className="as-hero" id="home">

          <EnergyBackground />

          <div className="as-hero-grid">

            <Reveal className="as-hero-copy">

              <div className="as-hero-label">
                <Sparkles size={15} />
                THE NEXT ERA OF AI COLLABORATION
              </div>

              <div className="as-hero-brand">
                AgentSangam
              </div>

              <h1>
                Four Minds.
                <br />
                <span className="as-gradient-text">
                  One Intelligence.
                </span>
              </h1>

              <p className="as-hero-description">
                Meet the AI engineering team that plans,
                analyzes, secures and verifies your code
                — together.
              </p>

              <p className="as-tagline">
                Multiple Minds. One Mission.
              </p>

              <div className="as-actions">

                <Link
                  to="/signin"
                  className="as-primary-button"
                >
                  Launch Workspace
                  <ArrowRight size={19} />
                </Link>

                <a
                  href="#workflow"
                  className="as-secondary-button"
                >
                  <Play size={16} />
                  Explore Workflow
                </a>

              </div>

              <div className="as-hero-highlights">

                {highlights.map((item) => {
                  const Icon = item.icon

                  return (
                    <div
                      className="as-highlight"
                      key={item.title}
                    >
                      <div className="as-highlight-icon">
                        <Icon size={19} />
                      </div>

                      <div>
                        <strong>{item.title}</strong>
                        <p>{item.description}</p>
                      </div>
                    </div>
                  )
                })}

              </div>

            </Reveal>

            <Reveal
  className="as-hero-visual"
  delay={0.15}
>
  <Suspense
    fallback={
      <div
        className="convergence-loading"
        role="status"
      >
        <div className="convergence-loading-core">
          AS
        </div>

        <span>Initializing Intelligence Core</span>
      </div>
    }
  >
    <AgentConvergence />
  </Suspense>
</Reveal>

          </div>

        </section>

        {/* TECHNOLOGY STRIP */}

        <section className="as-tech-strip">

          <span>POWERED BY</span>

          <div><Network size={22} /> LangGraph</div>
          <div><Sparkles size={22} /> Gemini</div>
          <div><GitBranch size={22} /> GitBranch</div>
          <div><Layers size={22} /> FastAPI</div>
          <div><Code2 size={22} /> React</div>

        </section>

        {/* AGENT SHOWCASE */}

        <section className="as-section" id="agents">

          <SectionHeading
            label="01 / MEET THE TEAM"
            title="Not one agent."
            accent="An entire team."
            description="Four specialized perspectives. One coordinated engineering objective."
          />

          <div className="as-agent-grid">

            {agents.map((agent, index) => {
              const Icon = agent.icon

              return (
                <Reveal
                  key={agent.name}
                  delay={index * 0.08}
                >
                  <article
                    className="as-agent-card"
                    style={{ '--agent-color': agent.color }}
                  >
                    <div className="as-agent-card-top">

                      <div className="as-agent-icon">
                        <Icon size={28} />
                      </div>

                      <span>AGENT / {agent.number}</span>

                    </div>

                    <span className="as-agent-role">
                      {agent.role}
                    </span>

                    <h3>{agent.name}</h3>

                    <p>{agent.description}</p>

                    <div className="as-agent-tags">
                      {agent.tags.map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>

                  </article>
                </Reveal>
              )
            })}

          </div>

        </section>

        {/* WORKFLOW */}

        <section className="as-section" id="workflow">

          <SectionHeading
            label="02 / HOW IT WORKS"
            title="From repository"
            accent="to intelligence."
            description="Follow a transparent execution pipeline from your objective to the final reviewed findings."
          />

          <div className="as-workflow-grid">

            {workflow.map((step, index) => {
              const Icon = step.icon

              return (
                <Reveal
                  key={step.title}
                  delay={index * 0.08}
                >
                  <article className="as-workflow-card">

                    <span className="as-step-number">
                      STEP 0{index + 1}
                    </span>

                    <div className="as-workflow-icon">
                      <Icon size={30} />
                    </div>

                    <h3>{step.title}</h3>

                    <p>{step.description}</p>

                  </article>
                </Reveal>
              )
            })}

          </div>

          <Reveal className="as-revision-banner">

            <RefreshCw size={28} />

            <div>
              <strong>Intelligence that critiques itself.</strong>

              <p>
                When the Reviewer identifies findings
                that require improvement, the workflow
                can perform one additional revision round.
              </p>
            </div>

          </Reveal>

        </section>

        {/* FEATURES */}

        <section className="as-section" id="features">

          <SectionHeading
            label="03 / BUILT DIFFERENTLY"
            title="Intelligence you"
            accent="can follow."
            description="Observable, evidence-driven multi-agent software engineering."
          />

          <div className="as-feature-grid">

            {features.map((feature, index) => {
              const Icon = feature.icon

              return (
                <Reveal
                  key={feature.title}
                  delay={(index % 3) * 0.08}
                >
                  <article className="as-feature-card">

                    <Icon size={28} />

                    <h3>{feature.title}</h3>

                    <p>{feature.description}</p>

                  </article>
                </Reveal>
              )
            })}

          </div>

        </section>

        {/* FINAL CALL TO ACTION */}

        <section className="as-cta-section">

          <Reveal className="as-cta-panel">

            <Network size={46} />

            <span className="as-eyebrow">
              YOUR NEXT MISSION STARTS HERE
            </span>

            <h2>
              Better code.
              <br />
              <span className="as-gradient-text">
                Collective intelligence.
              </span>
            </h2>

            <p>
              Bring four specialized AI agents
              to your next repository review.
            </p>

            <Link
              to="/signin"
              className="as-primary-button"
            >
              Launch Workspace
              <ArrowUpRight size={19} />
            </Link>

          </Reveal>

        </section>

      </main>

      {/* FOOTER */}

      <footer className="as-footer">

        <div>
          <Link to="/" className="as-footer-brand">
            <Network size={26} />
            AgentSangam
          </Link>

          <p>Multiple Minds. One Mission.</p>
        </div>

        <nav aria-label="Footer navigation">
          <a href="#agents">Agents</a>
          <a href="#workflow">How it works</a>
          <a href="#features">Features</a>
          <Link to="/signin">Sign In</Link>
        </nav>

        <span className="as-copyright">
          © 2026 AgentSangam
        </span>

      </footer>

    </div>
  )
}
