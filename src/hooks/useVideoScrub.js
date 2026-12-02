import { useEffect, useState } from 'react'

const SEEK_EASE = 0.16 // how quickly the playhead catches the pointer target
const MIN_DELTA = 0.02 // seconds — smaller jumps are not worth a seek request
const MILESTONES = 4 // haptic ticks across the timeline

/**
 * Drives a paused video's playhead from horizontal pointer movement.
 *
 * The pointer only ever writes a target time; a single requestAnimationFrame
 * loop glides the real playhead toward it, so a fast drag becomes a handful of
 * seeks instead of one per event (the main source of stutter on Android).
 * Scrubbing is disabled when the visitor asks for reduced motion.
 */
export default function useVideoScrub(videoRef) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return undefined

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let target = 0
    let milestone = 0
    let frame = 0

    const duration = () => (Number.isFinite(video.duration) ? video.duration : 0)

    const handleMetadata = () => {
      setReady(true)
      if (reduceMotion) {
        // A static, representative frame instead of an interactive timeline.
        video.currentTime = duration() ? Math.min(0.1, duration() / 3) : 0
      } else {
        target = video.currentTime
      }
    }

    video.addEventListener('loadedmetadata', handleMetadata)
    if (video.readyState >= 1) handleMetadata()

    if (reduceMotion) {
      return () => video.removeEventListener('loadedmetadata', handleMetadata)
    }

    const pointTo = (clientX) => {
      const total = duration()
      if (!total) return

      const width = window.innerWidth || 1
      const ratio = Math.min(1, Math.max(0, clientX / width))
      target = ratio * Math.max(0, total - 0.06)

      const nextMilestone = Math.round(ratio * MILESTONES)
      if (nextMilestone !== milestone) {
        milestone = nextMilestone
        if (typeof navigator.vibrate === 'function') navigator.vibrate(6)
      }
    }

    const glide = () => {
      const total = duration()
      if (total && !video.seeking) {
        const delta = target - video.currentTime
        if (Math.abs(delta) > MIN_DELTA) {
          const next = video.currentTime + delta * SEEK_EASE
          video.currentTime = Math.min(total, Math.max(0, next))
        }
      }
      frame = window.requestAnimationFrame(glide)
    }

    const handlePointerMove = (event) => pointTo(event.clientX)
    const handleTouchMove = (event) => {
      const touch = event.touches && event.touches[0]
      if (touch) pointTo(touch.clientX)
    }

    frame = window.requestAnimationFrame(glide)
    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('touchmove', handleTouchMove, { passive: true })
    window.addEventListener('touchstart', handleTouchMove, { passive: true })

    return () => {
      window.cancelAnimationFrame(frame)
      video.removeEventListener('loadedmetadata', handleMetadata)
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('touchmove', handleTouchMove)
      window.removeEventListener('touchstart', handleTouchMove)
    }
  }, [videoRef])

  return ready
}
