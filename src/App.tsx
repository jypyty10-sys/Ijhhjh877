import { useRef } from 'react'
import { BackgroundVideo } from './components/BackgroundVideo'
import { Navbar } from './components/Navbar'
import { Hero } from './components/Hero'
import { ScrollIndicator } from './components/ScrollIndicator'

function App() {
  // The hero section is the only surface that can scrub the footage.
  const surfaceRef = useRef<HTMLElement>(null)

  return (
    <div className="relative min-h-screen w-full">
      <BackgroundVideo surfaceRef={surfaceRef} />
      <div className="fixed inset-0 z-[1] bg-linear-to-b from-black/50 via-black/20 to-black/60" />
      <Navbar />
      <Hero surfaceRef={surfaceRef} />
      <ScrollIndicator />
    </div>
  )
}

export default App
