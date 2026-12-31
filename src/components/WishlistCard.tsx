import { useState } from 'react'
import { ExternalLink, Gift, Plus, Trash2 } from 'lucide-react'
import { addWish, removeWish, type Participant, type SantaEvent } from '../lib/store'

export function WishlistCard({
  event,
  me,
  recipient,
}: {
  event: SantaEvent
  me: Participant | null
  recipient: Participant | null
}) {
  const [title, setTitle] = useState('')
  const [note, setNote] = useState('')
  const [link, setLink] = useState('')

  const submit = (submitEvent: React.FormEvent) => {
    submitEvent.preventDefault()
    if (!me || !title.trim()) return
    addWish(event.id, me.id, {
      title: title.trim(),
      note: note.trim() || undefined,
      link: link.trim() || undefined,
    })
    setTitle('')
    setNote('')
    setLink('')
  }

  return (
    <section id="wishlist" className="card p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-dark">Wishlists</h2>
          <p className="mt-1 text-xs text-dark/55">A little hint goes a long way</p>
        </div>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand/10 text-brand">
          <Gift className="h-4 w-4" strokeWidth={2.2} />
        </span>
      </div>

      {me ? (
        <>
          <form onSubmit={submit} className="mt-4 space-y-2">
            <input
              className="field"
              placeholder="What would you love? e.g. a good cookbook"
              aria-label="Gift idea"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                className="field"
                placeholder="Note (optional)"
                aria-label="Gift note"
                value={note}
                onChange={(event) => setNote(event.target.value)}
              />
              <input
                className="field"
                placeholder="Link (optional)"
                aria-label="Gift link"
                value={link}
                onChange={(event) => setLink(event.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-quiet w-full px-4 py-2.5 text-sm">
              <Plus className="h-4 w-4" strokeWidth={2.4} />
              Add to my wishlist
            </button>
          </form>

          {me.wishlist.length > 0 && (
            <ul className="mt-4 space-y-2">
              {me.wishlist.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-dark/8 bg-white p-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-dark">{item.title}</p>
                    {item.note && <p className="mt-0.5 text-xs text-dark/55">{item.note}</p>}
                    {item.link && (
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline"
                      >
                        View item
                        <ExternalLink className="h-3 w-3" strokeWidth={2.4} />
                      </a>
                    )}
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove ${item.title}`}
                    onClick={() => removeWish(event.id, me.id, item.id)}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-dark/35 transition-colors hover:bg-brand/10 hover:text-brand"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={2.2} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      ) : (
        <p className="mt-4 rounded-xl bg-brand/5 p-3 text-xs leading-relaxed text-dark/60">
          Pick your name in The Secret Draw to keep your own wishlist.
        </p>
      )}

      <div className="mt-6 border-t border-dark/8 pt-4">
        <h3 className="label">For your Secret Santa</h3>
        {recipient ? (
          recipient.wishlist.length > 0 ? (
            <ul className="space-y-2">
              {recipient.wishlist.map((item) => (
                <li key={item.id} className="rounded-xl bg-[#FFF3EA] p-3">
                  <p className="text-sm font-medium text-dark">{item.title}</p>
                  {item.note && <p className="mt-0.5 text-xs text-dark/55">{item.note}</p>}
                  {item.link && (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline"
                    >
                      View item
                      <ExternalLink className="h-3 w-3" strokeWidth={2.4} />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs leading-relaxed text-dark/55">
              {recipient.name} has not added any ideas yet. The surprise is part of the fun.
            </p>
          )
        ) : (
          <p className="text-xs leading-relaxed text-dark/55">
            Reveal your Secret Santa to see what they are hoping for.
          </p>
        )}
      </div>
    </section>
  )
}
