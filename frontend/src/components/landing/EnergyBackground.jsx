
import { useEffect, useRef } from 'react'
import './EnergyBackground.css'

const particles = Array.from(
  { length: 36 },
  (_, index) => ({
    id: index,
    x: (index * 37.7 + 11) % 100,
    y: (index * 23.9 + 7) % 100,
    size: 2 + (index % 4),
    delay: -(index % 12),
    duration: 7 + (index % 8),
  })
)

export default function EnergyBackground() {
  const backgroundRef = useRef(null)

  useEffect(() => {
    const background = backgroundRef.current

    if (!background) return

    let frameId = 0

    function handlePointerMove(event) {
      cancelAnimationFrame(frameId)

      frameId = requestAnimationFrame(() => {
        const rect = background.getBoundingClientRect()

        const x = event.clientX - rect.left
        const y = event.clientY - rect.top

        background.style.setProperty(
          '--mouse-x',
          `${x}px`
        )

        background.style.setProperty(
          '--mouse-y',
          `${y}px`
        )
      })
    }

    window.addEventListener(
      'pointermove',
      handlePointerMove,
      { passive: true }
    )

    return () => {
      window.removeEventListener(
        'pointermove',
        handlePointerMove
      )

      cancelAnimationFrame(frameId)
    }
  }, [])

  return (
    <div
      ref={backgroundRef}
      className="energy-background"
      aria-hidden="true"
    >
      {/* Background grid */}
      <div className="energy-grid" />

      {/* Ambient lighting */}
      <div className="energy-ambient energy-ambient-left" />
      <div className="energy-ambient energy-ambient-right" />
      <div className="energy-ambient energy-ambient-center" />

      {/* Left energy streams */}
      <div className="energy-streams energy-streams-left">
        <span className="energy-beam beam-one" />
        <span className="energy-beam beam-two" />
        <span className="energy-beam beam-three" />
        <span className="energy-beam beam-four" />
        <span className="energy-beam beam-five" />
      </div>

      {/* Right energy streams */}
      <div className="energy-streams energy-streams-right">
        <span className="energy-beam beam-one" />
        <span className="energy-beam beam-two" />
        <span className="energy-beam beam-three" />
        <span className="energy-beam beam-four" />
        <span className="energy-beam beam-five" />
      </div>

      {/* Floating particles */}
      <div className="energy-particles">
        {particles.map((particle) => (
          <span
            key={particle.id}
            className="energy-particle"
            style={{
              '--particle-x': `${particle.x}%`,
              '--particle-y': `${particle.y}%`,
              '--particle-size': `${particle.size}px`,
              '--particle-delay': `${particle.delay}s`,
              '--particle-duration': `${particle.duration}s`,
            }}
          />
        ))}
      </div>

      {/* Cursor-reactive light */}
      <div className="energy-cursor-glow" />

      {/* Subtle texture */}
      <div className="energy-texture" />

      {/* Bottom fade */}
      <div className="energy-fade" />
    </div>
  )
}
