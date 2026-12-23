'use client'

import { LuLanguages } from 'react-icons/lu'
import site from '../content/site.json'
import DockButton from './DockButton'

const { labels } = site

// Visual only for now: translation is not wired up yet.
export default function TranslateButton() {
  return (
    <DockButton
      icon={LuLanguages}
      tooltip={labels.translate}
      aria-label={labels.translate}
    />
  )
}
