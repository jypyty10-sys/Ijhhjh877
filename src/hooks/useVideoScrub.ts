import { useEffect, type RefObject } from 'react'

const SENSITIVITY = 0.8
// Timestamp (seconds) where the raccoon faces the camera head-on — the resting pose.
const DEFAULT_TIME = 1
const AXIS_LOCK_PX = 8 // movement needed before the gesture's axis is decided
const MIN_SEEK = 0.01

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

/**
 * Holds the hero footage on its straight-on frame and lets a deliberate
 * horizontal drag (mouse or finger) inside `surfaceRef` drive the timeline.
 *
 * Deliberately drag-only instead of the global `mousemove` version: page
 * loading, scrolling, hovering and timers can never change a frame. Seeks are
 * coalesced to one per animation frame and never stacked on an in-flight seek,
 * which keeps Android Chrome responsive.
 */
export function useVideoScrub(
  videoRef: RefObject<HTMLVideoElement | null>,
  surfaceRef: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    const video = videoRef.current
    const surface = surfaceRef.current
    if (!video || !surface) return

    let targetTime = DEFAULT_TIME
    let isSeeking = false
    let pointerId: number | null = null
    let axis: 'x' | 'y' | null = null
    let prevX = 0
    let startX = 0
    let startY = 0
    let frame = 0

    const seekTo = (time: number) => {
      isSeeking = true
      video.currentTime = time
    }

    const handleSeeked = () => {
      isSeeking = false
      // The drag may have moved further while this seek was in flight.
      if (Math.abs(targetTime - video.currentTime) > MIN_SEEK) seekTo(targetTime)
    }

    const applyDefaultPose = () => {
      const duration = video.duration
      video.pause()
      targetTime = duration ? clamp(DEFAULT_TIME, 0, duration) : DEFAULT_TIME
      seekTo(targetTime)
    }

    const handleLoadedMetadata = () => applyDefaultPose()

    // Whatever asks for playback (browser heuristic, extension, stray code),
    // it is immediately undone: this video never plays on its own.
    const handlePlay = () => video.pause()

    // One seek per animation frame, never on top of an in-flight seek.
    const step = () => {
      frame = 0
      const duration = video.duration
      if (!duration || Number.isNaN(duration)) return
      if (isSeeking) {
        frame = window.requestAnimationFrame(step)
        return
      }
      if (Math.abs(targetTime - video.currentTime) > MIN_SEEK) seekTo(targetTime)
    }

    const scheduleSeek = () => {
      if (!frame) frame = window.requestAnimationFrame(step)
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (pointerId !== null || event.button > 0) return
      const duration = video.duration
      if (!duration || Number.isNaN(duration)) return

      pointerId = event.pointerId
      axis = null
      startX = event.clientX
      startY = event.clientY
      prevX = event.clientX

      try {
        surface.setPointerCapture(event.pointerId)
      } catch {
        // capture is a nice-to-have; the surface still receives the events
      }
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return

      const dx = event.clientX - startX
      const dy = event.clientY - startY

      if (axis === null) {
        if (Math.abs(dx) < AXIS_LOCK_PX && Math.abs(dy) < AXIS_LOCK_PX) return
        // A mostly vertical gesture belongs to the page, never to the video.
        axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
        if (axis === 'y') return
      }
      if (axis !== 'x') return

      const duration = video.duration
      if (!duration || Number.isNaN(duration)) return

      // Right drags the playhead forward, left drags it back.
      const delta = event.clientX - prevX
      prevX = event.clientX
      const timeOffset = (delta / window.innerWidth) * SENSITIVITY * duration
      targetTime = clamp(targetTime + timeOffset, 0, duration)
      scheduleSeek()
    }

    const endGesture = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return
      if (surface.hasPointerCapture(event.pointerId)) {
        try {
          surface.releasePointerCapture(event.pointerId)
        } catch {
          // already released
        }
      }

      if (frame) {
        window.cancelAnimationFrame(frame)
        frame = 0
      }

      // Land on the frame under the finger, then hold it.
      const duration = video.duration
      if (axis === 'x' && !isSeeking && duration && Math.abs(targetTime - video.currentTime) > MIN_SEEK) {
        seekTo(targetTime)
      }

      pointerId = null
      axis = null
      video.pause()
    }

    video.addEventListener('seeked', handleSeeked)
    video.addEventListener('loadedmetadata', handleLoadedMetadata)
    video.addEventListener('play', handlePlay)
    if (video.readyState >= 1) applyDefaultPose()

    surface.addEventListener('pointerdown', handlePointerDown)
    surface.addEventListener('pointermove', handlePointerMove)
    surface.addEventListener('pointerup', endGesture)
    surface.addEventListener('pointercancel', endGesture)
    surface.addEventListener('lostpointercapture', endGesture)

    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      video.removeEventListener('seeked', handleSeeked)
      video.removeEventListener('loadedmetadata', handleLoadedMetadata)
      video.removeEventListener('play', handlePlay)
      surface.removeEventListener('pointerdown', handlePointerDown)
      surface.removeEventListener('pointermove', handlePointerMove)
      surface.removeEventListener('pointerup', endGesture)
      surface.removeEventListener('pointercancel', endGesture)
      surface.removeEventListener('lostpointercapture', endGesture)
    }
  }, [videoRef, surfaceRef])
}
