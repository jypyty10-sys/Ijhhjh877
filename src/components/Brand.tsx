export function Brand({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  return (
    <a
      href="#/"
      aria-label="MY SANTA — home"
      className={`script text-[1.7rem] leading-none tracking-wide transition-opacity hover:opacity-80 sm:text-[1.95rem] ${
        tone === 'light' ? 'text-white' : 'text-dark'
      }`}
    >
      My Santa
    </a>
  )
}
