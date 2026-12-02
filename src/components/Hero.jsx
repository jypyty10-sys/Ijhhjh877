import { useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'
import HeroVideo from './HeroVideo.jsx'

export default function Hero() {
  const heroRef = useRef(null)

  return (
    <header className="hero" ref={heroRef}>
      <HeroVideo surfaceRef={heroRef} />
      <div className="hero__scrim" aria-hidden="true" />

      <div className="hero__content">
        <h1 className="headline" aria-label="Between design and code">
          <span className="headline__between" aria-hidden="true">
            between
          </span>
          <span className="headline__row" aria-hidden="true">
            <span className="headline__word headline__word--design">Design</span>
            <span className="headline__amp">&amp;</span>
            <span className="headline__word headline__word--code">Code</span>
          </span>
        </h1>

        <p className="hero__lede">
          AI WebForge — a studio forging brands and building the sites that carry them.
        </p>

        <div className="hero__actions">
          <button className="btn btn--solid" type="button">
            Claim a Spot
            <ArrowUpRight size={17} strokeWidth={2} aria-hidden="true" />
          </button>
          <button className="btn btn--glass" type="button">
            View Our Work
          </button>
        </div>
      </div>
    </header>
  )
}
