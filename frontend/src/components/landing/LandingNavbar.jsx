
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Network,
  ArrowUpRight,
  Menu,
  X,
} from 'lucide-react'

import ThemeSwitcher from '../common/ThemeSwitcher'

const navigation = [
  { label: 'Agents', href: '#agents' },
  { label: 'How it works', href: '#workflow' },
  { label: 'Features', href: '#features' },
]

export default function LandingNavbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="landing-navbar">
      <div className="landing-nav-inner">

        {/* Brand */}
        <Link
          to="/"
          className="landing-brand"
          onClick={() => setMenuOpen(false)}
        >
          <div className="landing-brand-icon">
            <Network size={23} />
          </div>

          <span>
            Agent<span className="brand-accent">Sangam</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav
          className="landing-nav-links"
          aria-label="Main navigation"
        >
          {navigation.map(({ label, href }) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="landing-nav-actions">
          <ThemeSwitcher />

          <Link
            to="/signin"
            className="landing-signin"
          >
            Sign In
          </Link>

          <Link
            to="/signup"
            className="landing-start-button"
          >
            Get Started
            <ArrowUpRight size={17} />
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          className="landing-menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={
            menuOpen ? 'Close menu' : 'Open menu'
          }
          aria-expanded={menuOpen}
          aria-controls="landing-mobile-menu"
        >
          {menuOpen ? (
            <X size={24} />
          ) : (
            <Menu size={24} />
          )}
        </button>

      </div>

      {/* Mobile navigation */}
      {menuOpen && (
        <nav
          id="landing-mobile-menu"
          className="landing-mobile-menu"
          aria-label="Mobile navigation"
        >
          {navigation.map(({ label, href }) => (
            <a
              key={href}
              href={href}
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </a>
          ))}

          <ThemeSwitcher />

          <Link
            to="/signin"
            className="landing-signin"
            onClick={() => setMenuOpen(false)}
          >
            Sign In
          </Link>

          <Link
            to="/signup"
            className="landing-start-button"
            onClick={() => setMenuOpen(false)}
          >
            Get Started
            <ArrowUpRight size={17} />
          </Link>
        </nav>
      )}
    </header>
  )
}
