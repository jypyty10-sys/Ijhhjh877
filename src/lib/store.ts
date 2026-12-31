import { useSyncExternalStore } from 'react'

export type WishItem = {
  id: string
  title: string
  note?: string
  link?: string
}

export type Participant = {
  id: string
  name: string
  email: string
  joined: boolean
  wishlist: WishItem[]
}

export type SantaEvent = {
  id: string
  name: string
  group: string
  date: string
  budget: string
  description?: string
  seed: string
  ownerName: string
  ownerEmail: string
  createdAt: string
  participants: Participant[]
  drawnAt?: string
  /** Participant order frozen at the moment of the draw, so later joins never
   *  reshuffle assignments that have already been revealed. */
  drawOrder?: string[]
}

export type User = { name: string; email: string }

type DB = {
  users: User[]
  events: SantaEvent[]
  sessionEmail: string | null
}

const KEY = 'mysanta:v1'

const empty: DB = { users: [], events: [], sessionEmail: null }

function load(): DB {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return empty
    const parsed = JSON.parse(raw) as Partial<DB>
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      events: Array.isArray(parsed.events) ? parsed.events : [],
      sessionEmail: typeof parsed.sessionEmail === 'string' ? parsed.sessionEmail : null,
    }
  } catch {
    return empty
  }
}

let db: DB = load()
const listeners = new Set<() => void>()

function commit(next: DB) {
  db = next
  try {
    localStorage.setItem(KEY, JSON.stringify(db))
  } catch {
    // storage can be full or blocked; the in-memory copy still works
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useStore(): DB {
  return useSyncExternalStore(subscribe, () => db, () => db)
}

const uid = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36)

const randomSeed = () => {
  const bytes = new Uint32Array(2)
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(bytes)
  else bytes[0] = Math.floor(Math.random() * 2 ** 32)
  return bytes[0].toString(36) + bytes[1].toString(36)
}

const normalise = (email: string) => email.trim().toLowerCase()

/* ---------------- session ---------------- */

export function currentUser(state: DB = db): User | null {
  if (!state.sessionEmail) return null
  return state.users.find((user) => user.email === state.sessionEmail) ?? null
}

export function signIn(name: string, email: string) {
  const clean = normalise(email)
  const user: User = { name: name.trim() || clean.split('@')[0], email: clean }
  const users = db.users.some((u) => u.email === clean)
    ? db.users.map((u) => (u.email === clean ? user : u))
    : [...db.users, user]
  commit({ ...db, users, sessionEmail: clean })
}

export function signOut() {
  commit({ ...db, sessionEmail: null })
}

/* ---------------- events ---------------- */

export function getEvent(id: string, state: DB = db): SantaEvent | undefined {
  return state.events.find((event) => event.id === id)
}

function saveEvent(event: SantaEvent) {
  const exists = db.events.some((item) => item.id === event.id)
  commit({
    ...db,
    events: exists ? db.events.map((item) => (item.id === event.id ? event : item)) : [...db.events, event],
  })
}

export type NewEventInput = {
  name: string
  group: string
  date: string
  budget: string
  description?: string
  ownerName: string
  ownerEmail: string
  participants: { name: string; email: string }[]
}

export function createEvent(input: NewEventInput): SantaEvent {
  const ownerEmail = normalise(input.ownerEmail)
  const event: SantaEvent = {
    id: uid().slice(0, 8),
    name: input.name.trim(),
    group: input.group.trim(),
    date: input.date,
    budget: input.budget.trim(),
    description: input.description?.trim() || undefined,
    seed: randomSeed(),
    ownerName: input.ownerName.trim(),
    ownerEmail,
    createdAt: new Date().toISOString(),
    participants: input.participants
      .filter((person) => person.name.trim() || person.email.trim())
      .map((person) => ({
        id: uid(),
        name: person.name.trim(),
        email: normalise(person.email),
        joined: normalise(person.email) === ownerEmail,
        wishlist: [],
      })),
  }
  saveEvent(event)
  if (!db.sessionEmail) signIn(input.ownerName, ownerEmail)
  return event
}

export function addParticipant(eventId: string, name: string, email: string) {
  const event = getEvent(eventId)
  if (!event) return
  const clean = normalise(email)
  if (event.participants.some((person) => person.email === clean)) return
  saveEvent({
    ...event,
    participants: [
      ...event.participants,
      { id: uid(), name: name.trim(), email: clean, joined: true, wishlist: [] },
    ],
  })
}

export function removeParticipant(eventId: string, participantId: string) {
  const event = getEvent(eventId)
  if (!event) return
  saveEvent({ ...event, participants: event.participants.filter((person) => person.id !== participantId) })
}

export function markJoined(eventId: string, participantId: string) {
  const event = getEvent(eventId)
  if (!event) return
  saveEvent({
    ...event,
    participants: event.participants.map((person) =>
      person.id === participantId ? { ...person, joined: true } : person,
    ),
  })
}

/* ---------------- wishlist ---------------- */

export function addWish(eventId: string, participantId: string, item: Omit<WishItem, 'id'>) {
  const event = getEvent(eventId)
  if (!event) return
  saveEvent({
    ...event,
    participants: event.participants.map((person) =>
      person.id === participantId
        ? { ...person, wishlist: [...person.wishlist, { id: uid(), ...item }] }
        : person,
    ),
  })
}

export function removeWish(eventId: string, participantId: string, wishId: string) {
  const event = getEvent(eventId)
  if (!event) return
  saveEvent({
    ...event,
    participants: event.participants.map((person) =>
      person.id === participantId
        ? { ...person, wishlist: person.wishlist.filter((wish) => wish.id !== wishId) }
        : person,
    ),
  })
}

/* ---------------- the draw ---------------- */

function hashSeed(seed: string) {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function mulberry32(seed: number) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function shuffledOrder(event: SantaEvent, ids: string[]) {
  const random = mulberry32(hashSeed(event.seed))
  const order = [...ids]
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return order
}

/** Freezes the draw: the order is seeded by the event seed, so every device
 *  that opens the invite link computes the exact same pairs. */
export function startDraw(eventId: string) {
  const event = getEvent(eventId)
  if (!event || event.participants.length < 3) return
  saveEvent({
    ...event,
    drawnAt: new Date().toISOString(),
    drawOrder: shuffledOrder(event, event.participants.map((person) => person.id)),
  })
}

/** A single cycle: each participant gives to the next one in the frozen order,
 *  so nobody draws themselves and every recipient is taken exactly once. */
export function recipientFor(event: SantaEvent, participantId: string): Participant | null {
  const order = event.drawOrder ?? event.participants.map((person) => person.id)
  const index = order.indexOf(participantId)
  if (index === -1 || order.length < 2) return null
  const recipientId = order[(index + 1) % order.length]
  return event.participants.find((person) => person.id === recipientId) ?? null
}

/* ---------------- invitations ---------------- */

const toBase64 = (text: string) => {
  const bytes = new TextEncoder().encode(text)
  let binary = ''
  bytes.forEach((byte) => (binary += String.fromCharCode(byte)))
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

const fromBase64 = (value: string) => {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/')
  const binary = atob(padded + '='.repeat((4 - (padded.length % 4)) % 4))
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

export function inviteUrl(event: SantaEvent) {
  const payload = {
    v: 1,
    id: event.id,
    name: event.name,
    group: event.group,
    date: event.date,
    budget: event.budget,
    description: event.description,
    seed: event.seed,
    ownerName: event.ownerName,
    ownerEmail: event.ownerEmail,
    createdAt: event.createdAt,
    drawnAt: event.drawnAt,
    drawOrder: event.drawOrder,
    participants: event.participants.map(({ id, name, email, joined, wishlist }) => ({
      id,
      name,
      email,
      joined,
      wishlist,
    })),
  }
  return `${window.location.origin}${window.location.pathname}#/join/${toBase64(JSON.stringify(payload))}`
}

export function decodeInvite(token: string): SantaEvent | null {
  try {
    const data = JSON.parse(fromBase64(token)) as SantaEvent
    if (!data || typeof data.id !== 'string' || !Array.isArray(data.participants)) return null
    return data
  } catch {
    return null
  }
}

/** Merges an invited event into this browser, keeping the furthest-along copy. */
export function importEvent(incoming: SantaEvent) {
  const local = getEvent(incoming.id)
  if (!local) {
    commit({ ...db, events: [...db.events, incoming] })
    return
  }
  const merged: SantaEvent = {
    ...local,
    ...incoming,
    drawnAt: local.drawnAt ?? incoming.drawnAt,
    drawOrder: local.drawOrder ?? incoming.drawOrder,
    participants: incoming.participants.map((person) => {
      const mine = local.participants.find((item) => item.id === person.id)
      if (!mine) return person
      return {
        ...person,
        joined: mine.joined || person.joined,
        wishlist: mine.wishlist.length >= person.wishlist.length ? mine.wishlist : person.wishlist,
      }
    }),
  }
  saveEvent(merged)
}
