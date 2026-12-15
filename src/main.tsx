import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import { Hero, Navigation, Sound } from './Hero'
import './base.css'
import { About, Skills, Journey, Contact } from './Chapters'
import { Projects } from './Projects'
import { useStory } from './motion'
import './chapters.css'

function Portfolio() {
  const reduced = useStory()
  return (
    <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
      <a href="#about" className="skip">
        Skip introduction
      </a>
      <Navigation />
      <div className="view-cursor" aria-hidden="true">
        View ↗
      </div>
      <main className="day">
        <Hero />
        <div className="relative">
          <Sound />
        </div>
        <About />
        <Skills />
        <Projects />
        <Journey />
        <Contact />
      </main>
    </MotionConfig>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Portfolio />
  </StrictMode>,
)
