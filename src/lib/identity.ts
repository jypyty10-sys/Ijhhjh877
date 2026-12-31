import { useState } from 'react'

export function useIdentity(eventId: string) {
  const key = `mysanta:who:${eventId}`
  const [id, setId] = useState(() => {
    try {
      return localStorage.getItem(key) ?? ''
    } catch {
      return ''
    }
  })

  const set = (value: string) => {
    setId(value)
    try {
      localStorage.setItem(key, value)
    } catch {
      // private mode: the choice simply does not persist
    }
  }

  return [id, set] as const
}
