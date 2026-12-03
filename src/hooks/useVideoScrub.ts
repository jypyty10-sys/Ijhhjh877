import { useEffect, type RefObject } from 'react'

const SENSITIVITY = 0.8
// Timestamp (seconds) where the raccoon faces the camera head-on — the resting pose.
const DEFAULT_TIME = 1
const AXIS_LOCK_PX = 8 // movement needed before the gesture's axis is decided
const MIN_SEEK = 0.01
// Seconds of the clip given to the loop seam. The visible timeline runs
// 0 → (duration - FADE) and dissolves into the head on the way round, so the
// last frame never cuts straight to the first one.
const FADE = 0.4

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

/**
 * Coalesces seeks on one <video>: the latest target wins, a seek is never
 * stacked on top of an in-flight one, and the seek that finishes pulls in
 * whatever the finger asked for meanwhile.
 */
function createSeeker(video: HTMLVideoElement) {
  let target = video.currentTime
  let busy = false

  const pump = () => {
    if (busy) return
    const duration = video.duration
    if (!duration || Number.isNaN(duration)) return
    const time = clamp(target, 0, Math.max(duration - 0.04, 0))
    if (Math.abs(time - video.currentTime) <= MIN_SEEK) return
    busy = true
    video.currentTime = time
  }

  const handleSeeked = () => {
    busy = false
    pump()
  }

  video.addEventListener('seeked', handleSeeked)

  return {
    set(time: number) {
      target = time
    },
    pump,
    dispose() {
      video.removeEventListener('seeked', handleSeeked)
    },
  }
}

/**
 * Holds the hero footage on its straight-on frame and lets a deliberate
 * horizontal drag (mouse or finger) inside `surfaceRef` drive the timeline.
 *
 * The timeline is endless: the playhead is an unbounded virtual position that
 * wraps around `duration - FADE`, so dragging past the last frame continues at
 * the start and dragging back past the first continues at the end, forever.
 * The seam is a crossfade — `backRef` sits on the tail of the clip while
 * `frontRef` dissolves in from the head — so no frame jump or reload is ever
 * visible at the boundary.
 *
 * Deliberately drag-only instead of the global `mousemove` version: page
 * loading, scrolling, hovering and timers can never change a frame. Seeks are
 * coalesced to one per animation frame per layer and never stacked on an
 * in-flight seek, which keeps Android Chrome responsive.
 */
export function useVideoScrub(
  frontRef: RefObject<HTMLVideoElement | null>,
  backRef: RefObject<HTMLVideoElement | null>,
  surfaceRef: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    const front = frontRef.current
    const back = backRef.current
    const surface = surfaceRef.current
    if (!front || !back || !surface) return

    const frontSeeker = createSeeker(front)
    const backSeeker = createSeeker(back)

    let pos = DEFAULT_TIME // unbounded virtual playhead, in seconds
    let dir = 1
    let pointerId: number | null = null
    let axis: 'x' | 'y' | null = null
    let prevX = 0
    let startX = 0
    let startY = 0
    let frame = 0

    const render = () => {
      frame = 0
      const duration = front.duration
      if (!duration || Number.isNaN(duration)) return

      const loop = Math.max(duration - FADE, 0.1)
      let phase = pos % loop
      if (phase < 0) phase += loop

      frontSeeker.set(clamp(phase, 0, loop - 0.001))

      if (phase < FADE) {
        // Inside the seam: show the tail over the head and dissolve it away.
        back.style.opacity = String(1 - phase / FADE)
        backSeeker.set(phase + loop)
      } else {
        back.style.opacity = '0'
        // Park the hidden layer on the frame the next boundary will need, so
        // the dissolve opens on the right image instead of a stale one.
        backSeeker.set(dir > 0 ? loop : duration - 0.04)
      }

      frontSeeker.pump()
      backSeeker.pump()
    }

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(render)
    }

    const applyDefaultPose = () => {
      const duration = front.duration
      const loop = Math.max((duration || DEFAULT_TIME + FADE) - FADE, 0.1)
      front.pause()
      back.pause()
      pos = clamp(DEFAULT_TIME, 0, loop - 0.001)
      render()
    }

    const handleLoadedMetadata = () => applyDefaultPose()

    // Whatever asks for playback (browser heuristic, extension, stray code),
    // it is immediately undone: this footage never plays on its own.
    const stopPlayback = () => {
      if (!front.paused) front.pause()
      if (!back.paused) back.pause()
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (pointerId !== null || event.button > 0) return
      const duration = front.duration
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

      const duration = front.duration
      if (!duration || Number.isNaN(duration)) return

      // Right drags the playhead forward, left drags it back. The virtual
      // position is never clamped, so the drag keeps going past either end.
      const delta = event.clientX - prevX
      prevX = event.clientX
      if (delta !== 0) dir = delta > 0 ? 1 : -1
      pos += (delta / window.innerWidth) * SENSITIVITY * duration
      schedule()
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

      // Land on the frame under the finger, then hold it. Any seek still in
      // flight settles itself through the seeker's `seeked` handler.
      if (axis === 'x') render()
      front.pause()
      back.pause()

      pointerId = null
      axis = null
    }

    // The tail layer may finish loading after the front one; park it then.
    const handleBackReady = () => schedule()

    front.addEventListener('loadedmetadata', handleLoadedMetadata)
    back.addEventListener('loadedmetadata', handleBackReady)
    front.addEventListener('play', stopPlayback)
    back.addEventListener('play', stopPlayback)
    if (front.readyState >= 1) applyDefaultPose()

    surface.addEventListener('pointerdown', handlePointerDown)
    surface.addEventListener('pointermove', handlePointerMove)
    surface.addEventListener('pointerup', endGesture)
    surface.addEventListener('pointercancel', endGesture)
    surface.addEventListener('lostpointercapture', endGesture)

    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      frontSeeker.dispose()
      backSeeker.dispose()
      front.removeEventListener('loadedmetadata', handleLoadedMetadata)
      back.removeEventListener('loadedmetadata', handleBackReady)
      front.removeEventListener('play', stopPlayback)
      back.removeEventListener('play', stopPlayback)
      surface.removeEventListener('pointerdown', handlePointerDown)
      surface.removeEventListener('pointermove', handlePointerMove)
      surface.removeEventListener('pointerup', endGesture)
      surface.removeEventListener('pointercancel', endGesture)
      surface.removeEventListener('lostpointercapture', endGesture)
    }
  }, [frontRef, backRef, surfaceRef])
}
