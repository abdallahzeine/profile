'use client'

import { useEffect } from 'react'
import { useLanguage } from '../lib/language'

// Brings the document in line with the page once it renders in the chosen language.
export default function LanguageSync() {
  const { language, site } = useLanguage()

  useEffect(() => {
    // Hydration renders English first; wait for the render that matches <html>.
    if (language !== document.documentElement.lang) return
    delete document.documentElement.dataset.languagePending

    // Next writes its English <title> again when metadata hydrates and on navigation.
    const { pageTitle } = site.labels
    const applyTitle = () => {
      if (document.title !== pageTitle) document.title = pageTitle
    }
    applyTitle()
    const observer = new MutationObserver(applyTitle)
    observer.observe(document.head, { childList: true, subtree: true, characterData: true })
    return () => observer.disconnect()
  }, [language, site])

  return null
}
