import { motion } from 'framer-motion'
import { fromBottom } from '../lib/motion'

export function ScrollIndicator() {
  return (
    <motion.div
      variants={fromBottom}
      initial="hidden"
      animate="visible"
      transition={{ delay: 1 }}
      className="fixed left-6 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-4 lg:flex"
    >
      <span
        className="whitespace-nowrap font-body text-[11px] uppercase tracking-[0.25em] text-white/50"
        style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
      >
        Scroll Down
      </span>
      <span className="h-10 w-px bg-white/30" />
    </motion.div>
  )
}
