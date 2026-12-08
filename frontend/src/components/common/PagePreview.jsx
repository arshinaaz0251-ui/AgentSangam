
import { Link } from 'react-router-dom'
import { Network, ArrowRight } from 'lucide-react'
import ThemeSwitcher from './ThemeSwitcher'

const links = [
  { label: 'Home', path: '/' },
  { label: 'Sign In', path: '/signin' },
  { label: 'Sign Up', path: '/signup' },
  { label: 'Dashboard', path: '/dashboard' },
  { label: 'New Analysis', path: '/analysis/new' },
  { label: 'Mission Control', path: '/analysis/demo/live' },
  { label: 'Final Report', path: '/analysis/demo/report' },
  { label: 'History', path: '/history' },
  { label: 'Settings', path: '/settings' },
]

export default function PagePreview({ title, description }) {
  return (
    <div className="page-preview">
      <header className="preview-navbar">
        <Link to="/" className="preview-brand">
          <Network size={28} />
          <span>AgentSangam</span>
        </Link>

        <ThemeSwitcher />
      </header>

      <main className="preview-content">
        <span className="preview-eyebrow">
          AGENTSANGAM WORKSPACE
        </span>

        <h1>{title}</h1>
        <p>{description}</p>

        <div className="preview-navigation">
          {links.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className="preview-link"
            >
              {link.label}
              <ArrowRight size={16} />
            </Link>
          ))}
        </div>

        <p className="preview-note">
          Development preview — final interface coming next.
        </p>
      </main>
    </div>
  )
}
