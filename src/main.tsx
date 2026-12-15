import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import { Hero, Navigation, Sound } from './Hero'
import './base.css'
import { About, Skills, Journey, Contact } from './Chapters'
import { Playground } from './Playground'
import { Projects } from './Projects'
import { useStory } from './motion'
import './chapters.css'
import './scene.css'
import { useScene } from './scene'

function Portfolio() {
  const reduced = useStory()
  const scene = useScene(reduced)
  return (
    <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
      <a href="#about" className="skip">
        Skip introduction
      </a>
      <Navigation {...scene} />
      <div className="view-cursor" aria-hidden="true">
        Try it ↗
      </div>
      <main className="day">
        <Hero night={scene.night} />
        <div className="relative">
          <Sound />
        </div>
        <About night={scene.night} />
        <Skills />
        <Projects />
        <Journey night={scene.night} />
        <Playground night={scene.night} />
        <Contact night={scene.night} />
      </main>
    </MotionConfig>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Portfolio />
  </StrictMode>,
)
