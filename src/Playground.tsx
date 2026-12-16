import { lazy, Suspense, useState } from 'react'
import { Layers, Puzzle, Send } from 'lucide-react'
import { Label, Plane } from './Design'
import { scenery } from './scene'
import { Activity } from './Activities'
import './playground.css'

const FlightGame = lazy(() => import('./FlightGame'))

export function Playground({ night }: { night: boolean }) {
  const [game, setGame] = useState<'flight' | 'pairs' | 'puzzle'>()
  const artwork = night ? scenery.night.coast : scenery.day.coast
  const dismiss = () => setGame(undefined)
  return (
    <section id="play" aria-labelledby="play-heading" className="playground">
      <img className="coast" loading="lazy" src={artwork} alt="A lighthouse above the sea" />
      <div className="play-copy">
        <Label>06 / Playground</Label>
        <h2 id="play-heading">
          Paper <em>flight.</em>
        </h2>
        <p>
          Take the paper plane out over the coast. How many golden rings can you catch in 30 seconds?
        </p>
        <div className="flight-launch">
          <button className="pill magnetic" aria-haspopup="dialog" onClick={() => setGame('flight')}>
            Start flight <Send size={18} />
          </button>
          <Plane onPlay={() => setGame('flight')} />
        </div>
        <div className="more-games">
          <button aria-haspopup="dialog" onClick={() => setGame('pairs')}>
            <Layers /> Memory pairs
          </button>
          <button aria-haspopup="dialog" onClick={() => setGame('puzzle')}>
            <Puzzle /> Scene puzzle
          </button>
        </div>
      </div>
      {game === 'flight' && (
        <Suspense
          fallback={
            <div className="loading-flight" role="status">
              Preparing for takeoff…
            </div>
          }
        >
          <FlightGame artwork={artwork} onExit={dismiss} />
        </Suspense>
      )}
      {game && game !== 'flight' && <Activity name={game} dismiss={dismiss} />}
    </section>
  )
}
