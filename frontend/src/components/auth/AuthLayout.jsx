
import { useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, Network } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import AuthVisual from "./AuthVisual";
import "../../styles/auth.css";

export default function AuthLayout({
  title,
  subtitle,
  children,
}) {
  const panelRef = useRef(null);
  const cardRef = useRef(null);
  const location = useLocation();
  const reducedMotion = useReducedMotion();

  const isSignUp = location.pathname === "/signup";

  function handlePointerMove(event) {
    const panel = panelRef.current;
    const card = cardRef.current;

    if (!panel || !card) return;

    const panelRect = panel.getBoundingClientRect();

    panel.style.setProperty(
      "--pointer-x",
      `${event.clientX - panelRect.left}px`
    );

    panel.style.setProperty(
      "--pointer-y",
      `${event.clientY - panelRect.top}px`
    );

    const rect = card.getBoundingClientRect();

    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    card.style.setProperty(
      "--glow-x",
      `${x * 100}%`
    );

    card.style.setProperty(
      "--glow-y",
      `${y * 100}%`
    );

    if (reducedMotion || event.pointerType !== "mouse") {
      return;
    }

    const rotateX = Math.max(
      -4,
      Math.min(4, (0.5 - y) * 8)
    );

    const rotateY = Math.max(
      -4,
      Math.min(4, (x - 0.5) * 8)
    );

    card.style.setProperty("--rotate-x", `${rotateX}deg`);
    card.style.setProperty("--rotate-y", `${rotateY}deg`);
  }

  function resetPointer() {
    const card = cardRef.current;

    if (!card) return;

    card.style.setProperty("--rotate-x", "0deg");
    card.style.setProperty("--rotate-y", "0deg");
  }

  return (
    <main className="auth-page">

      <AuthVisual />

      <section
        ref={panelRef}
        className="auth-form-section"
        onPointerMove={handlePointerMove}
        onPointerLeave={resetPointer}
      >
        <div className="auth-panel-spotlight" />

        <Link to="/" className="auth-back">
          <ArrowLeft size={17} />
          Back to home
        </Link>

        <motion.div
          key={location.pathname}
          className="auth-card-container"
          initial={{
            opacity: 0,
            y: reducedMotion ? 0 : 12,
          }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div ref={cardRef} className="auth-card">

            <Link to="/" className="auth-brand">
              <span className="auth-brand-icon">
                <Network size={23} />
              </span>
              <span>AgentSangam</span>
            </Link>

            <nav
              className="auth-tabs"
              aria-label="Authentication"
            >
              <Link
                to="/signin"
                className={!isSignUp ? "active" : ""}
                aria-current={!isSignUp ? "page" : undefined}
              >
                Sign In
              </Link>

              <Link
                to="/signup"
                className={isSignUp ? "active" : ""}
                aria-current={isSignUp ? "page" : undefined}
              >
                Sign Up
              </Link>
            </nav>

            <div className="auth-heading">
              <h1>{title}</h1>
              <p>{subtitle}</p>
            </div>

            {children}

          </div>
        </motion.div>

        <p className="auth-copyright">
          © 2026 AgentSangam · Multiple Minds. One Mission.
        </p>

      </section>
    </main>
  );
}
