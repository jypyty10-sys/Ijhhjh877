import { useRef, type RefObject } from 'react'
import { useVideoScrub } from '../hooks/useVideoScrub'

/**
 * Full-bleed hero footage. Never autoplays and never loops: `useVideoScrub`
 * holds it on a single frame until the visitor drags horizontally across the
 * hero, which is passed in as `surfaceRef`.
 */
export function BackgroundVideo({ surfaceRef }: { surfaceRef: RefObject<HTMLElement | null> }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  useVideoScrub(videoRef, surfaceRef)

  return (
    <video
      ref={videoRef}
      muted
      playsInline
      preload="auto"
      autoPlay={false}
      loop={false}
      disablePictureInPicture
      className="fixed inset-0 z-0 h-full w-full object-cover"
      style={{ objectPosition: '70% center' }}
      src="/assets/raccoon-hero.mp4"
    />
  )
}
