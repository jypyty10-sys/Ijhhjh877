import { useRef, type RefObject } from 'react'
import { useVideoScrub } from '../hooks/useVideoScrub'

const LAYER = 'pointer-events-none fixed inset-0 z-0 h-full w-full object-cover'

/**
 * Full-bleed hero footage. Never autoplays and never loops on its own:
 * `useVideoScrub` holds it on a single frame until the visitor drags
 * horizontally across the hero, which is passed in as `surfaceRef`.
 *
 * Two stacked copies of the same clip share one endless scrub timeline. The
 * back copy carries the tail of the loop over the front copy's head at the
 * seam, so the wrap reads as a dissolve instead of a cut.
 */
export function BackgroundVideo({ surfaceRef }: { surfaceRef: RefObject<HTMLElement | null> }) {
  const frontRef = useRef<HTMLVideoElement>(null)
  const backRef = useRef<HTMLVideoElement>(null)
  useVideoScrub(frontRef, backRef, surfaceRef)

  return (
    <>
      <video
        ref={frontRef}
        muted
        playsInline
        preload="auto"
        autoPlay={false}
        loop={false}
        disablePictureInPicture
        aria-hidden
        className={LAYER}
        style={{ objectPosition: '70% center' }}
        src="/assets/raccoon-hero.mp4"
      />
      <video
        ref={backRef}
        muted
        playsInline
        preload="auto"
        autoPlay={false}
        loop={false}
        disablePictureInPicture
        aria-hidden
        className={LAYER}
        style={{ objectPosition: '70% center', opacity: 0 }}
        src="/assets/raccoon-hero.mp4"
      />
    </>
  )
}
