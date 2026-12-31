import { useMemo } from 'react'

type Flake = {
  left: number
  size: number
  duration: number
  delay: number
  drift: number
  opacity: number
}

/**
 * Lightweight snow: a fixed set of absolutely positioned dots drifting down
 * with CSS transforms only (no JS loop), so it stays cheap on phones.
 */
export function Snowfall({ count = 42 }: { count?: number }) {
  const flakes = useMemo<Flake[]>(() => {
    let seed = 7
    const random = () => {
      seed = (seed * 9301 + 49297) % 233280
      return seed / 233280
    }
    return Array.from({ length: count }, () => ({
      left: random() * 100,
      size: 2 + random() * 4,
      duration: 16 + random() * 22,
      delay: -random() * 30,
      drift: -40 + random() * 80,
      opacity: 0.35 + random() * 0.55,
    }))
  }, [count])

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {flakes.map((flake, index) => (
        <span
          key={index}
          className="snow"
          style={{
            left: `${flake.left}%`,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            animationDuration: `${flake.duration}s`,
            animationDelay: `${flake.delay}s`,
            ['--snow-drift' as string]: `${flake.drift}px`,
            ['--snow-opacity' as string]: flake.opacity,
            filter: flake.size > 4.4 ? 'blur(0.4px)' : undefined,
          }}
        />
      ))}
    </div>
  )
}
