import { useState } from 'react'
import { ArrowRight, Gift, Sparkles } from 'lucide-react'
import { PageShell } from '../components/PageShell'
import { Santa } from '../components/Santa'
import { Snowfall } from '../components/Snowfall'
import { currentUser, signIn, useStore } from '../lib/store'
import { navigate } from '../lib/router'

export function Login({ query }: { query: URLSearchParams }) {
  const store = useStore()
  const user = currentUser(store)
  const joining = query.get('mode') === 'join'
  const next = query.get('next') || '/dashboard'

  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [error, setError] = useState('')

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!name.trim()) return setError('Tell us your name.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('That email does not look right.')
    setError('')
    signIn(name, email)
    navigate(next)
  }

  return (
    <PageShell width="narrow">
      <div className="grid overflow-hidden rounded-[28px] border border-dark/10 bg-white shadow-[0_40px_80px_-60px_rgba(90,8,15,0.7)] md:grid-cols-[0.85fr_1fr]">
        <div className="hero-red relative hidden overflow-hidden p-7 md:block">
          <div aria-hidden className="hero-vignette absolute inset-0" />
          <Snowfall count={16} />
          <div className="relative z-10 flex h-full flex-col justify-between">
            <span className="script text-2xl text-white">My Santa</span>
            <div className="relative mx-auto -mb-6 mt-2 h-52 w-40">
              <Santa className="h-full w-full drop-shadow-[0_20px_30px_rgba(80,8,14,0.5)]" />
            </div>
            <p className="relative text-sm leading-relaxed text-white/85">
              “The easiest Secret Santa we have ever organised — and the reveal was genuinely
              magical.”
              <span className="mt-2 block text-xs text-white/60">— a very happy elf</span>
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-9">
          <span className="eyebrow text-brand">{joining ? 'Join the fun' : 'Welcome back'}</span>
          <h1 className="display mt-2 text-[2.4rem] text-dark">
            {joining ? 'Join My Santa' : 'Log In'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-dark/60">
            No passwords to remember. Your name and email keep your events together on this device.
          </p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <label className="label" htmlFor="name">
                Your name
              </label>
              <input
                id="name"
                className="field"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Holly Berry"
                autoComplete="name"
              />
            </div>
            <div>
              <label className="label" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                type="email"
                className="field"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="holly@example.com"
                autoComplete="email"
              />
            </div>
            {error && <p className="text-sm font-medium text-brand">{error}</p>}

            <button type="submit" className="btn btn-red w-full py-3.5">
              {joining ? 'Join' : 'Log In'}
              <ArrowRight className="h-4 w-4" strokeWidth={2.4} />
            </button>
          </form>

          <div className="mt-6 flex items-start gap-2 rounded-2xl bg-brand/5 p-3 text-xs leading-relaxed text-dark/60">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-brand" strokeWidth={2} />
            <span>
              Your events, invitations and wishlists stay in this browser — perfect for a quick
              exchange with people you know.
            </span>
          </div>

          <a
            href="#/create"
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-dark/60 underline-offset-4 hover:text-dark hover:underline"
          >
            <Gift className="h-4 w-4" strokeWidth={2} />
            Start a Secret Santa instead
          </a>
        </div>
      </div>
    </PageShell>
  )
}
