'use client'

import { useSyncExternalStore } from 'react'
import { FiMoon, FiSun } from 'react-icons/fi'
import { colorModeStorageKey } from '../app/color-mode'
import { useLanguage } from '../lib/language'
import { revealColorMode } from '../lib/reveal-color-mode'
import DockButton from './DockButton'

const systemDarkMode = '(prefers-color-scheme: dark)'
const colorModeChange = 'profile-color-mode-change'

function isInverseMode() {
  const mode = document.documentElement.dataset.colorMode
  return mode ? mode === 'dark' : window.matchMedia(systemDarkMode).matches
}

function subscribeToColorMode(onChange) {
  const preference = window.matchMedia(systemDarkMode)
  const syncStorage = (event) => {
    if (event.key !== colorModeStorageKey && event.key !== null) return

    const mode = event.newValue
    if (mode === 'dark' || mode === 'light') {
      document.documentElement.dataset.colorMode = mode
    } else {
      delete document.documentElement.dataset.colorMode
    }
    onChange()
  }

  preference.addEventListener('change', onChange)
  window.addEventListener(colorModeChange, onChange)
  window.addEventListener('storage', syncStorage)

  return () => {
    preference.removeEventListener('change', onChange)
    window.removeEventListener(colorModeChange, onChange)
    window.removeEventListener('storage', syncStorage)
  }
}

function applyColorMode(mode) {
  document.documentElement.dataset.colorMode = mode
  try {
    window.localStorage.setItem(colorModeStorageKey, mode)
  } catch {
    // Apply the choice for this visit if storage is unavailable.
  }
  window.dispatchEvent(new Event(colorModeChange))
}

function toggleColorMode() {
  if (document.documentElement.hasAttribute('data-color-mode-transition')) return
  const mode = isInverseMode() ? 'light' : 'dark'
  revealColorMode(mode, applyColorMode)
}

const getServerSnapshot = () => false

export function useColorMode() {
  const inverse = useSyncExternalStore(subscribeToColorMode, isInverseMode, getServerSnapshot)
  return [inverse, toggleColorMode]
}

export default function ThemeToggle() {
  const [inverse, toggle] = useColorMode()
  const { site: { labels } } = useLanguage()

  return (
    <DockButton
      icon={inverse ? FiSun : FiMoon}
      tooltip={inverse ? labels.lightMode : labels.darkMode}
      aria-label={labels.darkMode}
      aria-pressed={inverse}
      onClick={toggle}
    />
  )
}
