import { useEffect, useState } from 'react'
import { Gift, Lock, Sparkles } from 'lucide-react'
import { Snowfall } from './Snowfall'
import { recipientFor, startDraw, type Participant, type SantaEvent } from '../lib/store'

export function DrawCard({
  event,
  me,
  setMe,
}: {
  event: SantaEvent
  me: string
  setMe: (id: string) => void
}) {
  const [confirming, setConfirming] = useState(false)
  const [revealing, setRevealing] = useState(false)
  const [drawing, setDrawing] = useState(false)
  const [recipient, setRecipient] = useState<Participant | null>(null)

  const enough = event.participants.length >= 3

  useEffect(() => {
    if (!revealing) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setRevealing(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [revealing])

  const reveal = () => {
    if (!me) return
    setRevealing(true)
    setDrawing(true)
    setRecipient(null)
    window.setTimeout(() => {
      setRecipient(recipientFor(event, me))
      setDrawing(false)
    }, 1600)
  }

  return (
    <section id="draw" className="card p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-dark">The Secret Draw</h2>
          <p className="mt-1 text-xs text-dark/55">
            {event.drawnAt
              ? `Sealed on ${new Date(event.drawnAt).toLocaleDateString()}`
              : 'Names are shuffled at random, once'}
          </p>
        </div>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand/10 text-brand">
          <Lock className="h-4 w-4" strokeWidth={2.2} />
        </span>
      </div>

      {!event.drawnAt ? (
        <div className="mt-4">
          <p className="text-sm leading-relaxed text-dark/65">
            Everyone gets exactly one recipient, and nobody can draw themselves. The result is
            locked in the moment you start, so later invitations never change the pairs.
          </p>

          {!enough && (
            <p className="mt-3 rounded-xl bg-brand/5 px-3 py-2 text-xs text-brand">
              Add at least three people before you draw.
            </p>
          )}

          {confirming ? (
            <div className="mt-4 rounded-2xl border border-brand/20 bg-brand/5 p-4">
              <p className="text-sm font-medium text-dark">Seal the draw now?</p>
              <p className="mt-1 text-xs text-dark/60">
                Once it is sealed, the pairs cannot be re-shuffled.
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  className="btn btn-red flex-1 px-4 py-2.5 text-sm"
                  onClick={() => {
                    startDraw(event.id)
                    setConfirming(false)
                  }}
                >
                  Yes, draw
                </button>
                <button
                  type="button"
                  className="btn btn-quiet px-4 py-2.5 text-sm"
                  onClick={() => setConfirming(false)}
                >
                  Not yet
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              disabled={!enough}
              onClick={() => setConfirming(true)}
              className="btn btn-red mt-4 w-full py-3 text-sm"
            >
              <Gift className="h-4 w-4" strokeWidth={2.2} />
              Start the Secret Draw
            </button>
          )}
        </div>
      ) : (
        <div className="mt-4">
          <label className="label" htmlFor="who">
            I am
          </label>
          <select
            id="who"
            className="field"
            value={me}
            onChange={(changeEvent) => setMe(changeEvent.target.value)}
          >
            <option value="">Choose your name…</option>
            {event.participants.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={!me}
            onClick={reveal}
            className="btn btn-red mt-3 w-full py-3 text-sm"
          >
            <Sparkles className="h-4 w-4" strokeWidth={2.2} />
            Reveal my Secret Santa
          </button>

          <p className="mt-3 flex items-start gap-1.5 text-[0.7rem] leading-relaxed text-dark/45">
            <Lock className="mt-0.5 h-3 w-3 shrink-0" strokeWidth={2.4} />
            Private: only the person you pick here sees the name.
          </p>
        </div>
      )}

      {revealing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-5" role="dialog" aria-modal="true">
          <button
            type="button"
            aria-label="Close"
            onClick={() => setRevealing(false)}
            className="absolute inset-0 cursor-default bg-dark/70 backdrop-blur-sm"
          />
          <div className="hero-red relative w-full max-w-md overflow-hidden rounded-[28px] p-7 text-center shadow-[0_40px_90px_-30px_rgba(60,4,10,0.9)] sm:p-9">
            <div aria-hidden className="hero-vignette absolute inset-0" />
            <Snowfall count={20} />
            <div className="relative z-10">
              {drawing || !recipient ? (
                <>
                  <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-3xl bg-white/15 ring-1 ring-white/30">
                    <Gift className="shake-gift h-12 w-12 text-white" strokeWidth={1.6} />
                  </div>
                  <p className="script mt-6 text-3xl text-white">Drawing a name…</p>
                  <p className="mt-2 text-xs text-white/60">Shuffling the wishes of everyone involved</p>
                </>
              ) : (
                <>
                  <span className="script text-2xl text-white/80">Your Secret Santa recipient is</span>
                  <p className="display mt-3 text-[3.2rem] leading-none text-white">{recipient.name}</p>
                  <p className="mt-4 text-sm text-white/75">
                    Shhh — this stays between you and the reindeer.
                  </p>
                  <div className="mt-7 flex flex-col gap-2">
                    <button
                      type="button"
                      className="btn btn-white w-full py-3 text-sm"
                      onClick={() => {
                        setRevealing(false)
                        document.getElementById('wishlist')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                      }}
                    >
                      See their wishlist
                    </button>
                    <button
                      type="button"
                      onClick={() => setRevealing(false)}
                      className="btn btn-outline w-full py-3 text-sm"
                    >
                      Keep it secret
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
