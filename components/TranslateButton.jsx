'use client'

import { LuLanguages } from 'react-icons/lu'
import { toggleLanguage, useLanguage } from '../lib/language'
import DockButton from './DockButton'

export default function TranslateButton() {
  const { otherLanguage, site: { labels } } = useLanguage()

  return (
    <DockButton
      icon={LuLanguages}
      tooltip={labels.switchLanguage}
      aria-label={labels.switchLanguage}
      lang={otherLanguage}
      onClick={toggleLanguage}
    />
  )
}
