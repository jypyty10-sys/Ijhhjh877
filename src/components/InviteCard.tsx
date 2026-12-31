import { useState } from 'react'
import { Check, Copy, Link2, Share2, UserCheck, UserPlus } from 'lucide-react'
import { inviteUrl, type SantaEvent } from '../lib/store'

export function InviteCard({ event }: { event: SantaEvent }) {
  const [copied, setCopied] = useState(false)
  const link = inviteUrl(event)
  const joined = event.participants.filter((person) => person.joined).length

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
    }
  }

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: `${event.name} — My Santa`, text: 'Join my Secret Santa', url: link })
      } catch {
        // the sheet was dismissed
      }
    } else {
      copy()
    }
  }

  return (
    <section className="card p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-dark">Invite your people</h2>
          <p className="mt-1 text-xs text-dark/55">
            {joined} of {event.participants.length} joined
          </p>
        </div>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand/10 text-brand">
          <Link2 className="h-4 w-4" strokeWidth={2.2} />
        </span>
      </div>

      <label className="label mt-5" htmlFor="invite-link">
        Invitation link
      </label>
      <input id="invite-link" className="field text-xs" readOnly value={link} onFocus={(event) => event.target.select()} />

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={copy} className="btn btn-red flex-1 px-4 py-2.5 text-sm sm:flex-none">
          {copied ? <Check className="h-4 w-4" strokeWidth={2.6} /> : <Copy className="h-4 w-4" strokeWidth={2.2} />}
          {copied ? 'Copied' : 'Copy link'}
        </button>
        <button type="button" onClick={share} className="btn btn-quiet flex-1 px-4 py-2.5 text-sm sm:flex-none">
          <Share2 className="h-4 w-4" strokeWidth={2.2} />
          Share
        </button>
      </div>

      <ul className="mt-5 divide-y divide-dark/8">
        {event.participants.map((person) => (
          <li key={person.id} className="flex items-center justify-between gap-3 py-2.5">
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium text-dark">{person.name}</span>
              <span className="block truncate text-xs text-dark/45">{person.email}</span>
            </span>
            {person.joined ? (
              <span className="flex items-center gap-1 rounded-full bg-brand/10 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-wide text-brand">
                <UserCheck className="h-3 w-3" strokeWidth={2.6} />
                Joined
              </span>
            ) : (
              <span className="flex items-center gap-1 rounded-full bg-dark/5 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-wide text-dark/45">
                <UserPlus className="h-3 w-3" strokeWidth={2.6} />
                Invited
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
