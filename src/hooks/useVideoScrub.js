import { useEffect, useState } from 'react'

const AXIS_LOCK_PX = 8 // movement needed before the gesture's axis is decided
const MIN_SEEK_DELTA = 0.02 // seconds — smaller jumps are not worth a seek
const TRAVEL_RATIO = 0.85 // dragging this share of the hero width covers the clip
const MILESTONES = 4 // haptic ticks across the timeline

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

/**
 * Holds a muted, inline video on its first frame and lets a deliberate
 * horizontal drag (mouse or finger) inside `surfaceRef` scrub it.
 *
 * Nothing else can move the playhead: there are no global listeners, no
 * scroll, timer or animation hooks, and no playback at all — the video is
 * paused when its metadata arrives and again the moment a gesture ends.
 *
 * Seeks are coalesced into one write per animation frame and skipped while a
 * previous seek is still in flight, which keeps Android Chrome responsive.
 */
export default function useVideoScrub(videoRef, surfaceRef) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    const surface = surfaceRef.current
    if (!video || !surface) return undefined

    let frame = 0
    let target = 0
    let pointerId = null
    let lockedAxis = null
    let startX = 0
    let startY = 0
    let startTime = 0
    let milestone = 0

    const duration = () =>
      Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0

    const maxTime = (total) => Math.max(0, total - 0.05)

    const stopLoop = () => {
      if (frame) {
        window.cancelAnimationFrame(frame)
        frame = 0
      }
    }

    // Pause and drop any pending seek so the visible frame stays put.
    const freeze = () => {
      stopLoop()
      video.pause()
    }

    // First frame only: hold the very start of the clip until a real drag.
    const handleMetadata = () => {
      freeze()
      target = 0
      try {
        video.currentTime = 0
      } catch {
        /* a seek can be rejected before the buffer is ready — harmless */
      }
      setReady(true)
    }

    // Whatever asks for playback (browser heuristic, extension, stray code),
    // it is immediately undone: this video never plays on its own.
    const handlePlay = () => video.pause()

    // One seek per animation frame, and never on top of an in-flight seek.
    const seekStep = () => {
      frame = 0
      const total = duration()
      if (!total) return

      if (video.seeking) {
        frame = window.requestAnimationFrame(seekStep)
        return
      }

      if (Math.abs(target - video.currentTime) > MIN_SEEK_DELTA) {
        video.currentTime = clamp(target, 0, maxTime(total))
      }
    }

    const scheduleSeek = () => {
      if (!frame) frame = window.requestAnimationFrame(seekStep)
    }

    const handlePointerDown = (event) => {
      if (pointerId !== null) return
      if (event.button > 0) return // primary button / first touch only
      if (!duration()) return

      pointerId = event.pointerId
      lockedAxis = null
      startX = event.clientX
      startY = event.clientY
      startTime = video.currentTime // the frozen frame anchors the gesture
      target = startTime

      try {
        surface.setPointerCapture(event.pointerId)
      } catch {
        /* capture is a nice-to-have; the surface still gets the events */
      }
    }

    const handlePointerMove = (event) => {
      if (event.pointerId !== pointerId) return

      const dx = event.clientX - startX
      const dy = event.clientY - startY

      if (lockedAxis === null) {
        if (Math.abs(dx) < AXIS_LOCK_PX && Math.abs(dy) < AXIS_LOCK_PX) return
        // A mostly vertical gesture belongs to the page, never to the video.
        lockedAxis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
        if (lockedAxis === 'y') return
      }
      if (lockedAxis !== 'x') return

      const total = duration()
      if (!total) return

      const width = surface.clientWidth || window.innerWidth || 1
      const secondsPerPixel = total / Math.max(1, width * TRAVEL_RATIO)
      // Right drags the playhead forward, left drags it back.
      target = clamp(startTime + dx * secondsPerPixel, 0, maxTime(total))
      scheduleSeek()

      const nextMilestone = Math.round((target / total) * MILESTONES)
      if (nextMilestone !== milestone) {
        milestone = nextMilestone
        if (typeof navigator.vibrate === 'function') navigator.vibrate(6)
      }
    }

    const handlePointerEnd = (event) => {
      if (event.pointerId !== pointerId) return
      if (surface.hasPointerCapture && surface.hasPointerCapture(event.pointerId)) {
        try {
          surface.releasePointerCapture(event.pointerId)
        } catch {
          /* already released */
        }
      }

      const total = duration()
      if (lockedAxis === 'x' && total && !video.seeking) {
        // Land on the frame under the finger, then hold it.
        const delta = target - video.currentTime
        if (Math.abs(delta) > MIN_SEEK_DELTA) {
          video.currentTime = clamp(target, 0, maxTime(total))
        }
      }

      pointerId = null
      lockedAxis = null
      freeze()
    }

    video.addEventListener('loadedmetadata', handleMetadata)
    if (video.readyState >= 1) handleMetadata()
    video.addEventListener('play', handlePlay)

    surface.addEventListener('pointerdown', handlePointerDown)
    surface.addEventListener('pointermove', handlePointerMove)
    surface.addEventListener('pointerup', handlePointerEnd)
    surface.addEventListener('pointercancel', handlePointerEnd)
    surface.addEventListener('lostpointercapture', handlePointerEnd)

    return () => {
      stopLoop()
      video.removeEventListener('loadedmetadata', handleMetadata)
      video.removeEventListener('play', handlePlay)
      surface.removeEventListener('pointerdown', handlePointerDown)
      surface.removeEventListener('pointermove', handlePointerMove)
      surface.removeEventListener('pointerup', handlePointerEnd)
      surface.removeEventListener('pointercancel', handlePointerEnd)
      surface.removeEventListener('lostpointercapture', handlePointerEnd)
    }
  }, [videoRef, surfaceRef])

  return ready
}
