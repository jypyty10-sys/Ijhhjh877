import { ArrowLeft, CalendarDays, Users, Wallet } from 'lucide-react'
import { PageShell } from '../components/PageShell'
import { InviteCard } from '../components/InviteCard'
import { DrawCard } from '../components/DrawCard'
import { WishlistCard } from '../components/WishlistCard'
import { Snowfall } from '../components/Snowfall'
import { getEvent, recipientFor, useStore } from '../lib/store'
import { useIdentity } from '../lib/identity'

function countdown(date: string) {
  if (!date) return null
  const target = new Date(`${date}T12:00:00`).getTime()
  const days = Math.ceil((target - Date.now()) / 86_400_000)
  if (Number.isNaN(days)) return null
  if (days === 0) return 'Today'
  if (days === 1) return 'Tomorrow'
  if (days < 0) return 'Passed'
  return `${days} days to go`
}

export function EventPage({ id }: { id: string }) {
  const store = useStore()
  const event = getEvent(id, store)
  const [identity, setIdentity] = useIdentity(id)

  if (!event) {
    return (
      <PageShell width="narrow">
        <div className="card p-8 text-center">
          <h1 className="display text-3xl text-dark">This event is not here</h1>
          <p className="mt-2 text-sm text-dark/60">
            Events live in the browser that created them. Open your invitation link again, or start a
            new exchange.
          </p>
          <a href="#/create" className="btn btn-red mt-6 px-6 py-3 text-sm">
            Create a Secret Santa
          </a>
        </div>
      </PageShell>
    )
  }

  const me = event.participants.find((person) => person.id === identity) ?? null
  const recipient = event.drawnAt && me ? recipientFor(event, me.id) : null
  const when = countdown(event.date)

  return (
    <PageShell>
      <a
        href="#/dashboard"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-dark/55 transition-colors hover:text-dark"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={2.2} />
        My events
      </a>

      <div className="hero-red relative mt-4 overflow-hidden rounded-[26px] px-6 py-7 text-white sm:px-9 sm:py-9">
        <div aria-hidden className="hero-vignette absolute inset-0" />
        <Snowfall count={16} />
        <div className="relative z-10">
          <span className="eyebrow text-white/65">{event.group || 'Secret Santa'}</span>
          <h1 className="display mt-2 max-w-2xl text-[clamp(2.1rem,5.6vw,3.4rem)]">{event.name}</h1>
          {event.description && (
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/75">{event.description}</p>
          )}

          <div className="mt-5 flex flex-wrap gap-2 text-xs font-medium">
            {event.date && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1.5">
                <CalendarDays className="h-3.5 w-3.5" strokeWidth={2.2} />
                {new Date(`${event.date}T12:00:00`).toLocaleDateString(undefined, {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
                {when && <span className="text-white/60">· {when}</span>}
              </span>
            )}
            {event.budget && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1.5">
                <Wallet className="h-3.5 w-3.5" strokeWidth={2.2} />
                {event.budget}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1.5">
              <Users className="h-3.5 w-3.5" strokeWidth={2.2} />
              {event.participants.length} people
            </span>
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <InviteCard event={event} />
        <DrawCard event={event} me={identity} setMe={setIdentity} />
      </div>

      <div className="mt-5">
        <WishlistCard event={event} me={me} recipient={recipient} />
      </div>
    </PageShell>
  )
}
