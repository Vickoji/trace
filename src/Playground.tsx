import { lazy, Suspense, useState } from 'react'
import { Send } from 'lucide-react'
import { Label, Plane } from './Design'
import { scenery } from './scene'
import './playground.css'

const FlightGame = lazy(() => import('./FlightGame'))

export function Playground({ night }: { night: boolean }) {
  const [open, setOpen] = useState(false)
  const artwork = night ? scenery.night.coast : scenery.day.coast
  return (
    <section id="play" aria-labelledby="play-heading" className="playground">
      <img className="coast" loading="lazy" src={artwork} alt="A lighthouse above the sea" />
      <div className="play-copy">
        <Label>05 / Playground</Label>
        <h2 id="play-heading">
          Paper <em>flight.</em>
        </h2>
        <p>
          Take the paper plane out over the coast. How many golden rings can you catch in 30 seconds?
        </p>
        <button className="pill magnetic" aria-haspopup="dialog" onClick={() => setOpen(true)}>
          Start flight <Send size={18} />
        </button>
      </div>
      <Plane onPlay={() => setOpen(true)} />
      {open && (
        <Suspense
          fallback={
            <div className="loading-flight" role="status">
              Preparing for takeoff…
            </div>
          }
        >
          <FlightGame artwork={artwork} onExit={() => setOpen(false)} />
        </Suspense>
      )}
    </section>
  )
}
