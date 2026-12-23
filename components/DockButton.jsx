'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

// Desktop dock action that matches the link items in Navbar.
export default function DockButton({ icon, tooltip, ...props }) {
  const Icon = icon
  const [hovered, setHovered] = useState(false)

  return (
    <motion.button
      type="button"
      className="relative flex cursor-pointer items-center justify-center w-10 h-10 rounded-xl text-[color:var(--dock-color)] hover:text-[color:var(--dock-hover-color)] transition-colors duration-200"
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      whileHover={{ scale: 1.15, y: -4 }}
      whileTap={{ scale: 0.95 }}
      {...props}
    >
      <Icon aria-hidden="true" className="w-5 h-5 relative z-10" />

      <AnimatePresence>
        {hovered && (
          <motion.span
            initial={{ opacity: 0, y: 10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.8 }}
            transition={{ duration: 0.15 }}
            className="absolute -top-10 left-1/2 -translate-x-1/2 px-3 py-1.5 bg-[var(--dock-tooltip)] text-primary-content text-xs font-medium rounded-lg whitespace-nowrap shadow-lg"
          >
            {tooltip}
            <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-[color:var(--dock-tooltip)]" />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  )
}
