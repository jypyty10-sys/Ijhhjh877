import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { fromTop, stagger } from '../lib/motion'

const NAV_LINKS = ['Home', 'Projects', 'Contact', 'Plan Launch']

export function Navbar() {
  return (
    <motion.nav
      variants={stagger(0, 0.08)}
      initial="hidden"
      animate="visible"
      className="fixed top-4 inset-x-0 z-50 flex items-center justify-between px-8 lg:px-16"
    >
      <motion.a
        href="#"
        variants={fromTop}
        aria-label="AI WebForge home"
        className="liquid-glass flex h-12 w-12 shrink-0 items-center justify-center rounded-full p-2"
      >
        <img src="/assets/logo.png" alt="AI WebForge" className="h-full w-full object-contain" />
      </motion.a>

      <motion.div
        variants={fromTop}
        className="liquid-glass hidden items-center rounded-full p-1.5 lg:flex"
      >
        {NAV_LINKS.map((link) => (
          <a
            key={link}
            href="#"
            className="rounded-full px-3 py-2 font-body text-sm font-medium text-white/90 transition-colors hover:text-white"
          >
            {link}
          </a>
        ))}
        <a
          href="#claim"
          className="ml-1 flex items-center gap-1 whitespace-nowrap rounded-full bg-white px-4 py-2 text-sm font-medium text-black transition-transform hover:scale-[1.03]"
        >
          Claim a Spot
          <ArrowUpRight className="h-4 w-4" strokeWidth={2.25} />
        </a>
      </motion.div>

      <motion.div variants={fromTop} aria-hidden="true" className="h-12 w-12 shrink-0 invisible" />
    </motion.nav>
  )
}
