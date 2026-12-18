import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowLeft,
  CircleHelp,
  History,
  PencilLine,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { readSky, skyLink } from './constellation'
import { Editor, type Drawing } from './Editor'
import { Game, flightPath } from './Game'
import type { Shower } from './shower'
import { SkySound } from './sound'
import './sky.css'

function stored(key: string) {
  try {
    return localStorage.getItem('trace.starfall.' + key) || ''
  } catch {
    return ''
  }
}
function store(key: string, value: string) {
  try {
    localStorage.setItem('trace.starfall.' + key, value)
  } catch {
    /* The current session still works. */
  }
}

function Guide() {
  const ref = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button aria-haspopup="dialog" onClick={() => ref.current?.showModal()}>
        <CircleHelp />
        How to play
      </button>
      <dialog className="card" ref={ref} aria-labelledby="guide">
        <button className="close" aria-label="Close help" onClick={() => ref.current?.close()}>
          <X />
        </button>
        <h2 id="guide">How to play</h2>
        <h3>Catch stars</h3>
        <p>
          Move your mouse, drag, or use the left and right arrows to steer the plane. Catch as many stars
          as you can in 30 seconds. Gold stars score 1 point, blue stars score 3. Press P to pause.
        </p>
        <h3>Draw a constellation</h3>
        <p>
          Start with your flight path or draw freely. Tap to add stars, or use the arrow keys and Space.
          Add up to 36 stars. Undo also restores a cleared sky. Use Ctrl or Command with Z to undo, and
          add Shift to redo.
        </p>
        <h3>Hear your sky</h3>
        <p>
          Play the stars in the order you placed them. Higher stars make higher notes. Name your sky,
          save a picture, or copy a link to share it.
        </p>
      </dialog>
    </>
  )
}

type Screen =
  { mode: 'home' | 'game' } | { mode: 'result'; round: Shower } | { mode: 'draw'; drawing: Drawing }
function linkedScreen(): Screen {
  const drawing = readSky(location.hash)
  return drawing ? { mode: 'draw', drawing } : { mode: 'home' }
}

function Starfall() {
  const [screen, setScreen] = useState<Screen>(linkedScreen)
  const [best, setBest] = useState(() => Number(stored('best')) || 0)
  const [last, setLast] = useState(() => readSky(stored('last')))
  const [sound] = useState(() => new SkySound())
  const [audible, setAudible] = useState(false)
  const [failed, setFailed] = useState(false)
  const home = screen.mode === 'home'

  useEffect(() => () => sound.dispose(), [sound])
  useEffect(() => {
    function followLink() {
      setScreen(linkedScreen())
    }
    window.addEventListener('hashchange', followLink)
    return () => window.removeEventListener('hashchange', followLink)
  }, [])
  async function enable() {
    const ready = await sound.enable()
    setAudible(ready)
    setFailed(!ready)
    return ready
  }
  const audioControl = (
    <button
      aria-label={audible ? 'Sound on' : 'Sound off'}
      aria-pressed={audible}
      onClick={() => {
        if (audible) {
          sound.disable()
          setAudible(false)
        } else void enable()
      }}
    >
      {audible ? <Volume2 /> : <VolumeX />}
      {screen.mode !== 'game' && (audible ? 'Sound on' : 'Sound off')}
    </button>
  )

  function remember(drawing: Drawing) {
    setLast(drawing)
    store('last', new URL(skyLink(drawing.points, drawing.title)).hash)
  }
  function draw(drawing: Drawing = { points: [], title: '' }) {
    setScreen({ mode: 'draw', drawing })
  }
  function end(round: Shower) {
    const record = Math.max(best, round.score, Number(stored('best')) || 0)
    setBest(record)
    store('best', String(record))
    setScreen({ mode: 'result', round })
  }
  function back() {
    if (location.hash) history.replaceState(null, '', location.pathname)
    setScreen({ mode: 'home' })
  }
  const start = () => setScreen({ mode: 'game' })
  return (
    <main className={screen.mode}>
      <picture>
        <source media="(max-aspect-ratio: 4/5)" srcSet="../images/starfall-tall.webp" />
        <img
          src="../images/starfall.webp"
          alt="A little black cat watches the stars beside a mountain observatory."
        />
      </picture>
      {screen.mode !== 'game' && (
        <header>
          {home ? (
            <a href="../#play">
              <ArrowLeft /> Portfolio
            </a>
          ) : (
            <button onClick={back}>
              <ArrowLeft /> Starfall
            </button>
          )}
          {audioControl}
        </header>
      )}
      {failed && (
        <p role="alert" className="unavailable">
          Audio is unavailable in this browser.
        </p>
      )}
      {home && (
        <>
          <div className="meteor" aria-hidden="true" />
          <section className="welcome">
            <h1>
              Starfall
              <svg viewBox="0 0 180 90" aria-hidden="true">
                <path d="M3 88Q78 21 145 21Q80 27 3 88" />
                <path d="M145 0Q147 19 162 21Q147 23 145 43Q143 23 128 21Q143 19 145 0M171 32Q172 41 179 42Q172 43 171 52Q170 43 163 42Q170 41 171 32M117 8L120 14L117 20L114 14Z" />
              </svg>
            </h1>
            <p>Catch falling stars and turn them into a constellation you can hear.</p>
            <div className="actions">
              <button className="primary" onClick={start}>
                <Play fill="currentColor" /> Catch stars
              </button>
              <button onClick={() => draw()}>
                <PencilLine /> Draw freely
              </button>
            </div>
          </section>
          <footer>
            {last ? (
              <button onClick={() => draw(last)}>
                <History /> Last sky
              </button>
            ) : (
              <span>
                <Trophy /> Best {best}
              </span>
            )}
            <Guide />
          </footer>
        </>
      )}
      {screen.mode === 'game' && (
        <Game sound={sound} end={end} exit={back} audioControl={audioControl} />
      )}
      {screen.mode === 'result' && (
        <section className="card results">
          <Trophy />
          <h1>
            {screen.round.caught} {screen.round.caught === 1 ? 'star' : 'stars'} caught
          </h1>
          <strong role="status">
            {screen.round.score} {screen.round.score === 1 ? 'point' : 'points'} · Best {best}
          </strong>
          <p>
            {screen.round.caught
              ? 'Your flight traced a constellation. Add more stars and hear how it sounds.'
              : 'You can still draw a constellation of your own.'}
          </p>
          <div className="actions">
            <button
              autoFocus
              className="primary"
              onClick={() => {
                const drawing = { points: flightPath(screen.round), title: '' }
                if (drawing.points.length) remember(drawing)
                draw(drawing)
              }}
            >
              <Sparkles />
              Draw your sky
            </button>
            <button onClick={start}>
              <RotateCcw /> Play again
            </button>
          </div>
        </section>
      )}
      {screen.mode === 'draw' && (
        <Editor
          key={location.hash}
          initial={screen.drawing}
          remember={remember}
          sound={sound}
          audible={audible}
          enable={enable}
        />
      )}
    </main>
  )
}
createRoot(document.getElementById('root')!).render(<Starfall />)
