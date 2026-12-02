import { useRef } from 'react'
import useVideoScrub from '../hooks/useVideoScrub.js'

// Same footage as the uploaded raccoon-hero.mp4, re-encoded for scrubbing:
// a keyframe every 4th frame and the index at the front of the file, so a
// finger drag can land on any frame without waiting on a decode chain.
const HERO_VIDEO = '/media/raccoon-hero-scrub.mp4'

/**
 * The hero backdrop: the uploaded raccoon footage, muted and inline, never
 * played — its timeline moves only while the visitor drags horizontally.
 * `surfaceRef` is the hero element that receives those drag gestures.
 */
export default function HeroVideo({ surfaceRef }) {
  const videoRef = useRef(null)
  const ready = useVideoScrub(videoRef, surfaceRef)

  return (
    <video
      ref={videoRef}
      className={ready ? 'hero__video is-ready' : 'hero__video'}
      src={HERO_VIDEO}
      autoPlay={false}
      loop={false}
      controls={false}
      muted
      playsInline
      preload="auto"
      disablePictureInPicture
      aria-hidden="true"
      tabIndex={-1}
    />
  )
}
