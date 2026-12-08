
import { motion, useReducedMotion } from "motion/react";
import character from "../../assets/images/auth-character.webp";
export default function AuthVisual() {
  const reducedMotion = useReducedMotion();

  return (
    <section className="auth-visual">
      <div className="auth-scene">

        <motion.img
          src={character}
          alt="Anime AI engineer with glowing holographic agents"
          className="auth-anime-image"
          animate={
            reducedMotion
              ? {}
              : { scale: [1, 1.045, 1] }
          }
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        <div className="auth-image-overlay" />
        <div className="auth-energy-ring ring-a" />
        <div className="auth-energy-ring ring-b" />
        <div className="auth-light-sweep" />

        <div className="auth-particles" aria-hidden="true">
          {Array.from({ length: 18 }, (_, i) => (
            <span
              key={i}
              style={{
                left: `${(i * 37 + 11) % 100}%`,
                top: `${(i * 23 + 7) % 100}%`,
                animationDelay: `${i * 0.45}s`,
                animationDuration: `${4 + (i % 5)}s`,
              }}
            />
          ))}
        </div>

        <div className="auth-art-label">
          <span />
          COLLABORATIVE INTELLIGENCE
        </div>

        <div className="auth-art-caption">
          <h2>
            Four Minds.
            <br />
            <span>One Intelligence.</span>
          </h2>
          <p>Multiple Minds. One Mission.</p>
        </div>

      </div>
    </section>
  );
}
