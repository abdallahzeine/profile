'use client'

import { useLanguage } from '../../lib/language'

export default function CVPage() {
  const { site: { labels } } = useLanguage()

  return (
    <iframe
      src="/cv.pdf"
      className="w-full h-screen"
      title={labels.cvTitle}
    />
  )
}
