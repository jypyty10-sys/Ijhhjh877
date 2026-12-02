import { useRef } from 'react'
import useVideoScrub from '../hooks/useVideoScrub.js'

const HERO_VIDEO = '/media/raccoon-hero.mp4'

/**
 * The hero backdrop: the uploaded raccoon footage, muted and inline, never
 * played — its timeline is driven entirely by the visitor's horizontal motion.
 */
export default function HeroVideo() {
  const videoRef = useRef(null)
  const ready = useVideoScrub(videoRef)

  return (
    <video
      ref={videoRef}
      className={ready ? 'hero__video is-ready' : 'hero__video'}
      src={HERO_VIDEO}
      muted
      playsInline
      preload="auto"
      disablePictureInPicture
      aria-hidden="true"
      tabIndex={-1}
    />
  )
}
