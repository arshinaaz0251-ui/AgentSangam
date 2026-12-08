
import { useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Line, OrbitControls } from '@react-three/drei'
import { motion, useReducedMotion } from 'motion/react'
import {
  ClipboardList,
  Code2,
  ShieldCheck,
  FileCheck,
} from 'lucide-react'

const agents = [
  {
    name: 'Planner',
    role: 'Strategize',
    icon: ClipboardList,
    color: '#c084fc',
    position: 'top-left',
    point: [-2.1, 1.5, 0],
  },
  {
    name: 'Code Analyst',
    role: 'Analyze',
    icon: Code2,
    color: '#22d3ee',
    position: 'top-right',
    point: [2.1, 1.5, 0],
  },
  {
    name: 'Security',
    role: 'Secure',
    icon: ShieldCheck,
    color: '#fbbf24',
    position: 'bottom-left',
    point: [-2.1, -1.5, 0],
  },
  {
    name: 'Reviewer',
    role: 'Verify',
    icon: FileCheck,
    color: '#38bdf8',
    position: 'bottom-right',
    point: [2.1, -1.5, 0],
  },
]

function IntelligenceCore({ reduced }) {
  const cube = useRef(null)
  const rings = useRef(null)

  useFrame((_, delta) => {
    if (reduced) return

    if (cube.current) {
      cube.current.rotation.y += delta * 0.25
      cube.current.rotation.x += delta * 0.1
    }

    if (rings.current) {
      rings.current.rotation.y += delta * 0.15
    }
  })

  return (
    <group>
      <Float
        speed={reduced ? 0 : 1.5}
        rotationIntensity={0}
        floatIntensity={reduced ? 0 : 0.4}
      >
        <group ref={cube} rotation={[0.35, 0.5, 0.1]}>
          <mesh>
            <boxGeometry args={[1.3, 1.3, 1.3]} />
            <meshStandardMaterial
              color="#8b5cf6"
              emissive="#7c3aed"
              emissiveIntensity={0.9}
              metalness={0.45}
              roughness={0.2}
              transparent
              opacity={0.75}
            />
          </mesh>

          <mesh>
            <boxGeometry args={[1.38, 1.38, 1.38]} />
            <meshBasicMaterial
              color="#ddd6fe"
              wireframe
              transparent
              opacity={0.85}
            />
          </mesh>

          <mesh>
            <octahedronGeometry args={[0.55, 0]} />
            <meshBasicMaterial color="#e0e7ff" />
          </mesh>
        </group>
      </Float>

      <group ref={rings}>
        {[0, 1, 2].map((index) => (
          <mesh
            key={index}
            rotation={[
              Math.PI / 2 + index * 0.22,
              index * 0.3,
              index * 0.15,
            ]}
          >
            <torusGeometry
              args={[1.65 + index * 0.32, 0.018, 12, 120]}
            />
            <meshBasicMaterial
              color={index === 1 ? '#22d3ee' : '#a855f7'}
              transparent
              opacity={0.7}
            />
          </mesh>
        ))}
      </group>

      {agents.map((agent) => (
        <Line
          key={agent.name}
          points={[[0, 0, 0], agent.point]}
          color={agent.color}
          lineWidth={1.5}
          transparent
          opacity={0.5}
        />
      ))}

      <mesh
        position={[0, -2.1, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <torusGeometry args={[1.2, 0.025, 12, 100]} />
        <meshBasicMaterial color="#8b5cf6" />
      </mesh>

      <mesh
        position={[0, -2.1, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <circleGeometry args={[1.2, 64]} />
        <meshBasicMaterial
          color="#7c3aed"
          transparent
          opacity={0.12}
          side={2}
        />
      </mesh>
    </group>
  )
}

export default function AgentConvergence() {
  const reduced = useReducedMotion()
  const [hovered, setHovered] = useState(null)

  return (
    <div className="agent-convergence">
      <div className="convergence-glow" />
      <div className="convergence-orbit orbit-one" />
      <div className="convergence-orbit orbit-two" />

      <div className="convergence-scene">
        <Canvas
          camera={{ position: [0, 0, 7], fov: 48 }}
          dpr={[1, 1.5]}
          fallback={<div className="core-fallback">AS</div>}
        >
          <ambientLight intensity={1.5} />

          <pointLight
            position={[3, 4, 5]}
            intensity={22}
            color="#c084fc"
          />

          <pointLight
            position={[-3, -2, 3]}
            intensity={15}
            color="#22d3ee"
          />

          <IntelligenceCore reduced={reduced} />

          <OrbitControls
            enableZoom={false}
            enablePan={false}
            enableDamping={!reduced}
            autoRotate={!reduced}
            autoRotateSpeed={0.4}
          />
        </Canvas>
      </div>

      {agents.map((agent, index) => {
        const Icon = agent.icon

        return (
          <motion.div
            key={agent.name}
            className={`floating-agent ${agent.position}`}
            style={{ '--agent-color': agent.color }}
            initial={reduced ? false : { opacity: 0 }}
            animate={
              reduced
                ? { opacity: 1 }
                : {
                    opacity: 1,
                    y: [0, -9, 0],
                  }
            }
            transition={{
              opacity: { duration: 0.5 },
              y: {
                duration: 3.5 + index * 0.5,
                repeat: Infinity,
                ease: 'easeInOut',
              },
            }}
            whileHover={
              reduced ? undefined : { scale: 1.08 }
            }
            onHoverStart={() => setHovered(agent.name)}
            onHoverEnd={() => setHovered(null)}
          >
            <Icon size={32} strokeWidth={1.6} />

            <strong>{agent.name}</strong>

            <span>{agent.role}</span>

            <div className="floating-agent-indicator" />
          </motion.div>
        )
      })}

      <div className="core-caption">
        <span className="core-status-dot" />
        {hovered
          ? `${hovered.toUpperCase()} / SPECIALIZED AGENT`
          : 'AGENTSANGAM / INTELLIGENCE CORE'}
      </div>

      <div className="core-hint">
        Drag to explore · Architecture visualization
      </div>
    </div>
  )
}
