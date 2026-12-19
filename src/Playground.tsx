import { lazy, Suspense, useState } from 'react'
import { CircleHelp, Layers, Puzzle, Send, Telescope } from 'lucide-react'
import { Label, Plane } from './Design'
import { scenery } from './scene'
import { Panel } from './Panel'
import { Activity } from './Activities'
import './playground.css'

const FlightGame = lazy(() => import('./FlightGame'))

export function Playground({ night }: { night: boolean }) {
  const [game, setGame] = useState<'flight' | 'pairs' | 'puzzle' | 'daily' | 'help'>()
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
          <button
            className="pill magnetic"
            data-activity="flight"
            aria-haspopup="dialog"
            onClick={() => setGame('flight')}
          >
            Start flight <Send size={18} />
          </button>
          <Plane onPlay={() => setGame('flight')} />
        </div>
        <div className="more-games">
          <button aria-haspopup="dialog" onClick={() => setGame('help')}>
            <CircleHelp /> How to play
          </button>
          <a href="./sky/">
            <Telescope /> Starfall
          </a>
          <button data-activity="pairs" aria-haspopup="dialog" onClick={() => setGame('pairs')}>
            <Layers /> Memory pairs
          </button>
          <button
            data-activity="puzzle"
            aria-haspopup="dialog"
            onClick={() => setGame(location.hash === '#daily' ? 'daily' : 'puzzle')}
          >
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
      {game === 'help' && (
        <Panel title="How to play" dismiss={dismiss}>
          <div className="game-guide">
            <h4>
              <Send />
              Paper Flight
            </h4>
            <p>
              Hold Space or press and hold the sky to climb. Release to glide. Steer through 12 rings in
              30 seconds. Press P or tap Pause for a break.
            </p>
            <h4>
              <Telescope />
              Starfall
            </h4>
            <p>
              Drag left or right or use the arrow keys. Catch gold stars for one point and blue stars for
              three. Turn your catch into a constellation after the round.
            </p>
            <h4>
              <Layers />
              Memory pairs
            </h4>
            <p>Flip two cards at a time. Find all six matching pairs in as few moves as you can.</p>
            <h4>
              <Puzzle />
              Scene puzzle
            </h4>
            <p>
              Select two tiles to swap their places. Use Preview for a peek at the finished scene. You
              can move between cards or tiles with the arrow keys and select with Space. Pick Daily to
              try today's board in the fewest possible swaps.
            </p>
          </div>
        </Panel>
      )}
      {game && game !== 'flight' && game !== 'help' && (
        <Activity name={game === 'daily' ? 'puzzle' : game} daily={game === 'daily'} dismiss={dismiss} />
      )}
    </section>
  )
}
