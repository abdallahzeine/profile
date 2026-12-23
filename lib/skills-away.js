import { useSyncExternalStore } from 'react'

// Whether the skill chips have left the Skills section to rain on the footer.
let away = false
const listeners = new Set()

export function setSkillsAway(value) {
  if (away === value) return
  away = value
  listeners.forEach((listener) => listener())
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const useSkillsAway = () => useSyncExternalStore(subscribe, () => away, () => false)
