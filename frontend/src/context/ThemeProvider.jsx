
import { useState, useEffect } from 'react'
import { ThemeContext } from './ThemeContext'

const STORAGE_KEY = 'agentsangam-theme'

const VALID_THEMES = ['dark', 'light', 'system']

function getSavedTheme() {
  try {
    const savedTheme = localStorage.getItem(STORAGE_KEY)

    return VALID_THEMES.includes(savedTheme)
      ? savedTheme
      : 'dark'
  } catch {
    return 'dark'
  }
}

function getSystemTheme() {
  return window.matchMedia(
    '(prefers-color-scheme: dark)'
  ).matches
    ? 'dark'
    : 'light'
}

export default function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(getSavedTheme)

  const [systemTheme, setSystemTheme] =
    useState(getSystemTheme)

  const resolvedTheme =
    theme === 'system' ? systemTheme : theme

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      '(prefers-color-scheme: dark)'
    )

    function handleChange(event) {
      setSystemTheme(
        event.matches ? 'dark' : 'light'
      )
    }

    mediaQuery.addEventListener(
      'change',
      handleChange
    )

    return () => {
      mediaQuery.removeEventListener(
        'change',
        handleChange
      )
    }
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme =
      resolvedTheme

    document.documentElement.style.colorScheme =
      resolvedTheme
  }, [resolvedTheme])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      // Theme still works if storage is unavailable.
    }
  }, [theme])

  function setTheme(newTheme) {
    if (VALID_THEMES.includes(newTheme)) {
      setThemeState(newTheme)
    }
  }

  function toggleTheme() {
    setTheme(
      resolvedTheme === 'dark' ? 'light' : 'dark'
    )
  }

  return (
    <ThemeContext.Provider
      value={{
        theme,
        resolvedTheme,
        setTheme,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  )
}
