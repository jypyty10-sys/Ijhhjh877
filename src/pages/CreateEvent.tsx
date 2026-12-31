import { useState } from 'react'
import { ArrowLeft, ArrowRight, Plus, Trash2, Users } from 'lucide-react'
import { PageShell } from '../components/PageShell'
import { createEvent, currentUser, useStore } from '../lib/store'
import { navigate } from '../lib/router'

type Person = { name: string; email: string }

const inThreeWeeks = () => {
  const date = new Date()
  date.setDate(date.getDate() + 21)
  return date.toISOString().slice(0, 10)
}

export function CreateEvent() {
  const store = useStore()
  const user = currentUser(store)

  const [step, setStep] = useState(1)
  const [error, setError] = useState('')
  const [details, setDetails] = useState({
    name: '',
    date: inThreeWeeks(),
    group: '',
    budget: '',
    description: '',
    ownerName: user?.name ?? '',
    ownerEmail: user?.email ?? '',
  })
  const [people, setPeople] = useState<Person[]>([{ name: '', email: '' }])

  const set = (key: keyof typeof details) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setDetails((prev) => ({ ...prev, [key]: event.target.value }))

  const updatePerson = (index: number, key: keyof Person, value: string) =>
    setPeople((prev) => prev.map((person, i) => (i === index ? { ...person, [key]: value } : person)))

  const next = () => {
    if (step === 1) {
      if (!details.name.trim()) return setError('Give your exchange a name.')
      if (!details.ownerName.trim()) return setError('Add your name so friends know who invited them.')
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.ownerEmail.trim()))
        return setError('Add a valid email for yourself.')
      if (!details.date) return setError('Pick a date for the exchange.')
    }
    setError('')
    setStep((prev) => Math.min(3, prev + 1))
  }

  const create = () => {
    const guests = people.filter((person) => person.name.trim() || person.email.trim())
    const event = createEvent({
      ...details,
      participants: [{ name: details.ownerName, email: details.ownerEmail }, ...guests],
    })
    navigate(`/event/${event.id}`)
  }

  const guestCount = people.filter((person) => person.name.trim() || person.email.trim()).length + 1

  return (
    <PageShell width="narrow">
      <a
        href="#/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-dark/55 transition-colors hover:text-dark"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={2.2} />
        Back home
      </a>

      <div className="mt-5 flex items-end justify-between gap-4">
        <div>
          <span className="eyebrow text-brand">Create an exchange</span>
          <h1 className="display mt-2 text-[clamp(2.2rem,7vw,3.2rem)] text-dark">
            Your Secret Santa
          </h1>
        </div>
        <span className="script hidden text-2xl text-brand/60 sm:block">step {step} of 3</span>
      </div>

      <ol className="mt-6 flex items-center gap-2" aria-label="Progress">
        {['The event', 'The people', 'Review'].map((label, index) => {
          const number = index + 1
          const done = step > number
          const active = step === number
          return (
            <li key={label} className="flex flex-1 items-center gap-2">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-brand text-white'
                    : done
                      ? 'bg-brand/15 text-brand'
                      : 'bg-dark/8 text-dark/45'
                }`}
              >
                {number}
              </span>
              <span
                className={`hidden text-xs font-medium sm:block ${active ? 'text-dark' : 'text-dark/45'}`}
              >
                {label}
              </span>
              {number < 3 && <span className="h-px flex-1 bg-dark/10" />}
            </li>
          )
        })}
      </ol>

      <div className="card mt-6 p-5 sm:p-8">
        {step === 1 && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label" htmlFor="event-name">
                  Event name
                </label>
                <input
                  id="event-name"
                  className="field"
                  placeholder="Christmas Eve with the Baileys"
                  value={details.name}
                  onChange={set('name')}
                />
              </div>
              <div>
                <label className="label" htmlFor="event-date">
                  Exchange date
                </label>
                <input id="event-date" type="date" className="field" value={details.date} onChange={set('date')} />
              </div>
              <div>
                <label className="label" htmlFor="event-budget">
                  Gift budget
                </label>
                <input
                  id="event-budget"
                  className="field"
                  placeholder="€25"
                  value={details.budget}
                  onChange={set('budget')}
                />
              </div>
              <div>
                <label className="label" htmlFor="event-group">
                  Group name
                </label>
                <input
                  id="event-group"
                  className="field"
                  placeholder="The Baileys"
                  value={details.group}
                  onChange={set('group')}
                />
              </div>
              <div>
                <label className="label" htmlFor="owner-name">
                  Your name
                </label>
                <input
                  id="owner-name"
                  className="field"
                  placeholder="Alex"
                  value={details.ownerName}
                  onChange={set('ownerName')}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="owner-email">
                  Your email
                </label>
                <input
                  id="owner-email"
                  type="email"
                  className="field"
                  placeholder="alex@example.com"
                  value={details.ownerEmail}
                  onChange={set('ownerEmail')}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="event-description">
                  Description <span className="normal-case tracking-normal text-dark/35">(optional)</span>
                </label>
                <textarea
                  id="event-description"
                  className="field min-h-24 resize-y"
                  placeholder="Cosy jumpers, cocoa, and a gift under €25."
                  value={details.description}
                  onChange={set('description')}
                />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <div className="flex items-center gap-2 text-sm text-dark/55">
              <Users className="h-4 w-4 text-brand" strokeWidth={2} />
              You are already in the draw. Add everyone else below.
            </div>

            <div className="mt-5 space-y-3">
              {people.map((person, index) => (
                <div key={index} className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <input
                    className="field sm:flex-1"
                    placeholder="Name"
                    aria-label={`Participant ${index + 1} name`}
                    value={person.name}
                    onChange={(event) => updatePerson(index, 'name', event.target.value)}
                  />
                  <input
                    className="field sm:flex-1"
                    type="email"
                    placeholder="Email"
                    aria-label={`Participant ${index + 1} email`}
                    value={person.email}
                    onChange={(event) => updatePerson(index, 'email', event.target.value)}
                  />
                  <button
                    type="button"
                    aria-label={`Remove participant ${index + 1}`}
                    onClick={() => setPeople((prev) => prev.filter((_, i) => i !== index))}
                    className="flex h-10 w-10 shrink-0 items-center justify-center self-end rounded-full text-dark/40 transition-colors hover:bg-brand/10 hover:text-brand sm:self-auto"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={2} />
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setPeople((prev) => [...prev, { name: '', email: '' }])}
              className="btn btn-quiet mt-4 px-4 py-2.5 text-sm"
            >
              <Plus className="h-4 w-4" strokeWidth={2.4} />
              Add another person
            </button>

            <p className="mt-4 text-xs leading-relaxed text-dark/50">
              {guestCount} {guestCount === 1 ? 'person' : 'people'} in the draw. Three or more makes
              for the best exchange.
            </p>
          </div>
        )}

        {step === 3 && (
          <div>
            <h2 className="display text-2xl text-dark">{details.name || 'Untitled exchange'}</h2>
            <p className="mt-1 text-sm text-dark/60">
              {details.group ? `${details.group} · ` : ''}
              {details.date ? new Date(`${details.date}T12:00:00`).toDateString() : 'No date yet'}
              {details.budget ? ` · ${details.budget} budget` : ''}
            </p>
            {details.description && (
              <p className="mt-3 rounded-xl bg-brand/5 p-3 text-sm leading-relaxed text-dark/70">
                {details.description}
              </p>
            )}

            <h3 className="label mt-6">In the draw</h3>
            <ul className="flex flex-wrap gap-2">
              <li className="rounded-full bg-brand px-3 py-1.5 text-xs font-medium text-white">
                {details.ownerName} (you)
              </li>
              {people
                .filter((person) => person.name.trim() || person.email.trim())
                .map((person, index) => (
                  <li
                    key={index}
                    className="rounded-full border border-dark/12 bg-white px-3 py-1.5 text-xs font-medium text-dark/70"
                  >
                    {person.name || person.email}
                  </li>
                ))}
            </ul>

            <p className="mt-6 rounded-2xl border border-dashed border-brand/25 p-4 text-xs leading-relaxed text-dark/60">
              After you create the event you will get a private invitation link to share. The draw
              itself only happens when you press start — and every pair is chosen at random.
            </p>
          </div>
        )}

        {error && <p className="mt-4 text-sm font-medium text-brand">{error}</p>}

        <div className="mt-7 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => (step === 1 ? navigate('/') : setStep((prev) => prev - 1))}
            className="btn btn-quiet px-5 py-3 text-sm"
          >
            {step === 1 ? 'Cancel' : 'Back'}
          </button>
          {step < 3 ? (
            <button type="button" onClick={next} className="btn btn-red px-6 py-3 text-sm">
              Continue
              <ArrowRight className="h-4 w-4" strokeWidth={2.4} />
            </button>
          ) : (
            <button type="button" onClick={create} className="btn btn-red px-6 py-3 text-sm">
              Create Event
              <ArrowRight className="h-4 w-4" strokeWidth={2.4} />
            </button>
          )}
        </div>
      </div>
    </PageShell>
  )
}
