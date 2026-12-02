import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'
import ScrollCue from './components/ScrollCue.jsx'
import StudioBadge from './components/StudioBadge.jsx'

export default function App() {
  return (
    <div className="page">
      <Navbar />
      <main id="home">
        <Hero />
      </main>
      <ScrollCue />
      <footer className="page__footer">
        <StudioBadge />
      </footer>
    </div>
  )
}
