'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { FiFileText, FiMenu, FiMoon, FiSun, FiX } from 'react-icons/fi'
import { LuLanguages } from 'react-icons/lu'
import { icons } from '../lib/icons'
import { toggleLanguage, useLanguage } from '../lib/language'
import { useColorMode } from './ThemeToggle'

const surface = 'dock-surface rounded-2xl'
const tone = 'rounded-xl text-[color:var(--dock-color)] hover:text-[color:var(--dock-hover-color)] transition-colors duration-200'
const dockItem = `flex min-w-0 flex-1 flex-col items-center justify-center gap-1 py-2 ${tone}`
const menuItem = `flex h-11 w-full cursor-pointer items-center gap-3 px-3 text-sm font-medium ${tone}`

const spring = { type: 'spring', stiffness: 320, damping: 26 }

// x is where the menu slides in from: the screen edge its button is on.
const slideFrom = (x) => ({
  menu: {
    closed: { opacity: 0, x, scale: 0.9, transition: { duration: 0.18, ease: 'easeIn' } },
    open: {
      opacity: 1,
      x: 0,
      scale: 1,
      // Bottom item first, so the menu unfolds away from its button.
      transition: { ...spring, delayChildren: 0.04, staggerChildren: 0.05, staggerDirection: -1 },
    },
  },
  item: {
    closed: { opacity: 0, x, transition: { duration: 0.15, ease: 'easeIn' } },
    open: { opacity: 1, x: 0, transition: spring },
  },
})

const slides = { en: slideFrom(24), ar: slideFrom(-24) }

function MenuItem({ children }) {
  const { language } = useLanguage()

  return (
    <motion.li variants={slides[language].item} whileTap={{ scale: 0.95 }}>
      {children}
    </motion.li>
  )
}

export default function MobileDock({ onSectionClick }) {
  const [open, setOpen] = useState(false)
  const { language, otherLanguage, site: { navLinks, socialLinks, labels } } = useLanguage()
  const [inverse, toggleColorMode] = useColorMode()
  const menuRef = useRef(null)
  const buttonRef = useRef(null)
  const close = () => setOpen(false)

  useEffect(() => {
    if (!open) return

    const onPointerDown = ({ target }) => {
      if (menuRef.current?.contains(target) || buttonRef.current?.contains(target)) return
      setOpen(false)
    }
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus()
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const MenuIcon = open ? FiX : FiMenu
  const ThemeIcon = inverse ? FiSun : FiMoon

  return (
    <motion.nav
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="fixed bottom-4 left-4 right-4 z-50 md:hidden"
    >
      <div data-color-mode-foreground className={`flex items-center justify-around px-2 py-3 ${surface}`}>
        {navLinks.map((link) => {
          const Icon = icons[link.icon]
          return (
            <motion.a
              key={link.href}
              href={link.href}
              onClick={(event) => onSectionClick(event, link.href)}
              className={dockItem}
              whileTap={{ scale: 0.9 }}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium rtl:text-[11px]">{link.name}</span>
            </motion.a>
          )
        })}
        <motion.button
          ref={buttonRef}
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className={`cursor-pointer ${dockItem}`}
          whileTap={{ scale: 0.9 }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={open ? 'close' : 'menu'}
              initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
              transition={{ duration: 0.12 }}
            >
              <MenuIcon aria-hidden="true" className="w-5 h-5" />
            </motion.span>
          </AnimatePresence>
          <span className="text-[10px] font-medium rtl:text-[11px]">{labels.menu}</span>
        </motion.button>
      </div>

      {/* Sibling of the dock surface: nested backdrop blurs would not see the page. */}
      <AnimatePresence>
        {open && (
          <motion.ul
            ref={menuRef}
            data-color-mode-foreground
            variants={slides[language].menu}
            initial="closed"
            animate="open"
            exit="closed"
            className={`absolute bottom-full end-0 mb-3 w-44 origin-bottom-right p-2 rtl:origin-bottom-left ${surface}`}
          >
            {socialLinks.map((link) => {
              const Icon = icons[link.icon]
              return (
                <MenuItem key={link.href}>
                  <a href={link.href} target="_blank" rel="noopener noreferrer" onClick={close} className={menuItem}>
                    <Icon aria-hidden="true" className="w-5 h-5" />
                    {link.name}
                  </a>
                </MenuItem>
              )
            })}
            <MenuItem>
              <Link href="/cv" onClick={close} className={menuItem}>
                <FiFileText aria-hidden="true" className="w-5 h-5" />
                {labels.viewCV}
              </Link>
            </MenuItem>
            <MenuItem>
              <button type="button" lang={otherLanguage} onClick={toggleLanguage} className={menuItem}>
                <LuLanguages aria-hidden="true" className="w-5 h-5" />
                {labels.switchLanguage}
              </button>
            </MenuItem>
            <MenuItem>
              <button type="button" onClick={toggleColorMode} className={menuItem}>
                <ThemeIcon aria-hidden="true" className="w-5 h-5" />
                {inverse ? labels.lightMode : labels.darkMode}
              </button>
            </MenuItem>
          </motion.ul>
        )}
      </AnimatePresence>
    </motion.nav>
  )
}
