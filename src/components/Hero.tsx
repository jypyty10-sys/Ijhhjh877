import type { RefObject } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { fromBottom, stagger } from '../lib/motion'

export function Hero({ surfaceRef }: { surfaceRef: RefObject<HTMLElement | null> }) {
  return (
    <section
      ref={surfaceRef}
      className="relative z-10 flex min-h-screen touch-pan-y select-none flex-col items-center justify-center px-6 pt-24 text-center lg:px-16"
    >
      <motion.div
        variants={stagger(0.15, 0.14)}
        initial="hidden"
        animate="visible"
        className="flex w-full max-w-6xl flex-col items-center"
      >
        <div className="flex w-full flex-col items-center gap-1 lg:flex-row lg:items-start lg:justify-between lg:gap-0">
          <motion.div
            variants={fromBottom}
            className="flex flex-col items-center text-center lg:items-start lg:text-left"
          >
            <span className="font-serif italic text-lg text-white/60 sm:text-xl">between</span>
            <span className="font-serif italic text-7xl leading-none tracking-tight text-white sm:text-8xl lg:text-[7.5rem]">
              Design
            </span>
          </motion.div>

          <motion.div
            variants={fromBottom}
            className="flex flex-col items-center text-center lg:mt-16 lg:items-end lg:text-right xl:mt-24"
          >
            <span className="font-serif italic text-lg text-white/60 sm:text-xl">&amp;</span>
            <span className="font-serif italic text-7xl leading-none tracking-tight text-white sm:text-8xl lg:text-[7.5rem]">
              Code
            </span>
          </motion.div>
        </div>

        <motion.p
          variants={fromBottom}
          className="mt-10 max-w-md font-body text-base text-white/70 sm:text-lg"
        >
          AI WebForge — a studio forging brands and building the sites that carry them.
        </motion.p>

        <motion.div variants={fromBottom} className="mt-9 flex flex-col items-center gap-3 sm:flex-row">
          <a
            href="#claim"
            className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-6 py-3 font-body text-sm font-medium text-black transition-transform hover:scale-[1.03]"
          >
            Claim a Spot
            <ArrowUpRight className="h-4 w-4" strokeWidth={2.25} />
          </a>
          <a
            href="#projects"
            className="liquid-glass-strong rounded-full px-6 py-3 font-body text-sm font-medium text-white transition-transform hover:scale-[1.03]"
          >
            View Our Work
          </a>
        </motion.div>
      </motion.div>

      <motion.div
        variants={fromBottom}
        initial="hidden"
        animate="visible"
        transition={{ delay: 1.2 }}
        className="fixed inset-x-0 bottom-8 z-40 flex justify-center"
      >
        <span className="liquid-glass rounded-full px-4 py-1.5 font-body text-sm font-medium text-white/85">
          AI‑Powered Creative Studio
        </span>
      </motion.div>
    </section>
  )
}
