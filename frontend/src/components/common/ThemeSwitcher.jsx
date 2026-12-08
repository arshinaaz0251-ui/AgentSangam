
import { Sun, Moon, Monitor } from 'lucide-react'
import useTheme from '../../hooks/useTheme'
import './ThemeSwitcher.css'

const themes = [
  {
    value: 'light',
    label: 'Light mode',
    Icon: Sun,
  },
  {
    value: 'dark',
    label: 'Dark mode',
    Icon: Moon,
  },
  {
    value: 'system',
    label: 'System theme',
    Icon: Monitor,
  },
]

export default function ThemeSwitcher() {
  const { theme, setTheme } = useTheme()

  return (
    <div
      className="theme-switcher"
      role="group"
      aria-label="Appearance settings"
    >
      {themes.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          className={`theme-option ${
            theme === value ? 'active' : ''
          }`}
          onClick={() => setTheme(value)}
          aria-label={label}
          aria-pressed={theme === value}
          title={label}
        >
          <Icon size={18} />
        </button>
      ))}
    </div>
  )
}
