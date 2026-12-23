import './globals.css'
import { IBM_Plex_Sans_Arabic, Space_Grotesk } from 'next/font/google'
import LanguageSync from '../components/LanguageSync'
import site from '../content/site.json'
import { initializeColorMode } from './color-mode'
import { initializeLanguage } from './language'

// One Latin font for the whole website — consistent across headings, body, and labels.
const latin = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-latin',
  display: 'swap',
})

// Space Grotesk has no Arabic glyphs.
const arabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '700'],
  variable: '--font-arabic',
  display: 'swap',
})

export const metadata = {
  title: site.labels.pageTitle,
  icons: { icon: '/favicon.svg' },
}

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-theme="Claude"
      className={`${latin.variable} ${arabic.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: initializeColorMode }} />
        <script dangerouslySetInnerHTML={{ __html: initializeLanguage }} />
      </head>
      <body>
        {children}
        <LanguageSync />
      </body>
    </html>
  )
}
