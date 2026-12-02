import { ArrowUpRight } from 'lucide-react'

const LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Projects', href: '#projects' },
  { label: 'Contact', href: '#contact' },
  { label: 'Plan Launch', href: '#plan-launch' },
]

export default function Navbar() {
  return (
    <nav className="nav" aria-label="Primary">
      <div className="nav__shell">
        <a className="nav__logo" href="#home" aria-label="AI WebForge — home">
          <img src="/logo.png" alt="" width="40" height="40" decoding="async" />
        </a>

        <ul className="nav__links">
          {LINKS.map((link) => (
            <li key={link.label}>
              <a className="nav__link" href={link.href}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <button className="nav__cta" type="button">
          <span>Claim a Spot</span>
          <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>
    </nav>
  )
}
