import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, AudioLines, Play, RotateCcw, Sparkles, Square, TrainFront } from 'lucide-react'
import type { Project } from './profile'
import { skyLink } from './sky/constellation'
import './demos.css'

const departures = ['9:30', '9:40', '9:50']

function ReasoningTask() {
  const [answer, choose] = useState<string>()
  const first = useRef<HTMLButtonElement>(null)
  return (
    <section className="project-demo demo-task" aria-label="Sample reasoning task">
      <h4>
        <TrainFront size={18} />
        Try a reasoning task
      </h4>
      <p>Five trains leave ten minutes apart. If the first leaves at 9:00, when does the fifth leave?</p>
      <div className="demo-choices">
        {departures.map((time, i) => (
          <button
            key={time}
            ref={i === 0 ? first : undefined}
            aria-pressed={answer === time}
            onClick={() => choose(time)}
          >
            {time}
          </button>
        ))}
      </div>
      <div className="demo-response">
        <p className="demo-status" role="status">
          {answer
            ? (answer === '9:40' ? 'Correct! ' : 'The fifth leaves at 9:40. ') +
              'Five departures have four gaps, so only 40 minutes pass.'
            : 'Local sample only. Your answer stays on this page.'}
        </p>
        {answer && (
          <button
            onClick={() => {
              choose(undefined)
              first.current?.focus()
            }}
          >
            <RotateCcw size={15} /> Try again
          </button>
        )}
      </div>
    </section>
  )
}

const keys = [
  { note: 'C4', hz: 261.63 },
  { note: 'D4', hz: 293.66 },
  { note: 'E4', hz: 329.63 },
  { note: 'G4', hz: 392 },
  { note: 'A4', hz: 440 },
  { note: 'C5', hz: 523.25 },
]

// A soft fundamental with a quicker, bell-like overtone.
function chime(context: AudioContext, hz: number) {
  const start = context.currentTime
  for (const ratio of [1, 2.01]) {
    const oscillator = context.createOscillator()
    const volume = context.createGain()
    const end = start + 1.3 / ratio
    oscillator.frequency.value = hz * ratio
    volume.gain.setValueAtTime(0, start)
    volume.gain.linearRampToValueAtTime(ratio === 1 ? 0.13 : 0.035, start + 0.014)
    volume.gain.exponentialRampToValueAtTime(0.0001, end)
    oscillator.connect(volume).connect(context.destination)
    oscillator.start(start)
    oscillator.stop(end)
  }
}

function Chimes() {
  const audio = useRef<AudioContext | null>(null)
  const [available, setAvailable] = useState(typeof AudioContext !== 'undefined')
  const [phrase, setPhrase] = useState<number[]>([])
  const [beat, setBeat] = useState<number | null>(null)
  const playing = beat !== null

  useEffect(
    () => () => {
      void audio.current?.close()
      audio.current = null
    },
    [],
  )

  function play(index: number) {
    try {
      const context = (audio.current ??= new AudioContext())
      if (context.state !== 'running') void context.resume().catch(() => setAvailable(false))
      chime(context, keys[index].hz)
    } catch {
      setAvailable(false)
    }
  }

  useEffect(() => {
    if (beat === null || !available) return
    play(phrase[beat])
    const timer = window.setTimeout(() => setBeat(beat + 1 < phrase.length ? beat + 1 : null), 380)
    return () => window.clearTimeout(timer)
  }, [beat, phrase, available])

  return (
    <section className="project-demo demo-chimes" aria-label="Interactive chimes">
      <h4>
        <AudioLines size={18} />
        Make a melody
      </h4>
      {available ? (
        <>
          <p>Tap the keys, then replay your last eight notes.</p>
          <div className="demo-choices">
            {keys.map(({ note }, i) => (
              <button
                key={note}
                aria-label={'Play ' + note}
                data-lit={beat !== null && phrase[beat] === i}
                onClick={() => {
                  setBeat(null)
                  play(i)
                  setPhrase((notes) => [...notes.slice(-7), i])
                }}
              >
                {note[0]}
                <small>{note[1]}</small>
              </button>
            ))}
          </div>
          <div className="demo-response">
            <p className="demo-status" role="status" aria-label="Melody">
              {phrase.length
                ? phrase.map((i, n) => (
                    <span key={n} data-lit={beat === n}>
                      {keys[i].note}{' '}
                    </span>
                  ))
                : 'No notes yet'}
            </p>
            <div>
              <button disabled={!phrase.length} onClick={() => setBeat(playing ? null : 0)}>
                {playing ? <Square size={14} /> : <Play size={14} />}
                {playing ? 'Stop' : 'Replay'}
              </button>
              <button
                disabled={!phrase.length}
                onClick={() => {
                  setBeat(null)
                  setPhrase([])
                }}
              >
                <RotateCcw size={14} /> Clear
              </button>
            </div>
          </div>
        </>
      ) : (
        <p role="status">Audio playback is unavailable in this browser.</p>
      )}
    </section>
  )
}

// Percentages keep the preview, the connecting line and Starfall's editor in sync.
const stars = [
  [21, 16],
  [48, 26],
  [79, 14],
  [11, 49],
  [57, 53],
  [89, 43],
  [23, 80],
  [46, 87],
  [75, 75],
]

function MiniSky({ destination }: { destination: string }) {
  const [order, setOrder] = useState<number[]>([])
  const points = order.map((id) => stars[id])
  const drawing = points.map(([x, y]) => ({ x: x / 100, y: y / 100 }))
  const fragment = new URL(skyLink(drawing, '')).hash
  const filled = order.length > 0

  return (
    <section className="project-demo demo-sky" aria-label="Constellation preview">
      <h4>
        <Sparkles size={18} />
        Connect the stars
      </h4>
      <p>Choose stars in any order, then open your sky in Starfall to hear it.</p>
      <div className="star-chart">
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
          {Array.from({ length: 80 }, (_, i) => (
            <circle
              key={i}
              cx={(i * 41 + 3) % 100}
              cy={(i * i * 29 + i * 17) % 101}
              r={i % 4 ? 0.12 : 0.22}
              fill="#c1e7ff"
            />
          ))}
          <path
            fill="#293e71"
            d="M0 80L6 85 11 83 21 94 24 93 34 98 41 96 47 98 60 93 66 95 75 88 80 89 95 76 97 77 100 72V100H0Z"
          />
          <path
            fill="#071733"
            d="M0 85L11 95 16 92 24 96 33 95 44 100 62 97 69 98 79 92 84 94 98 81 100 82V100H0Z"
          />
          <polyline
            points={points.map((point) => point.join(',')).join(' ')}
            fill="none"
            stroke="#ffdb85"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {stars.map(([x, y], i) => {
          const at = order.indexOf(i)
          return (
            <button
              key={i}
              style={{ left: x + '%', top: y + '%' }}
              aria-label={'Star ' + (i + 1)}
              aria-pressed={at !== -1}
              onClick={() => setOrder(at === -1 ? [...order, i] : order.filter((id) => id !== i))}
            >
              <svg aria-hidden="true" viewBox="0 0 40 40">
                <path fill="currentColor" d="M20 1Q21 19 37 20Q21 21 20 39Q19 21 3 20Q19 19 20 1Z" />
              </svg>
              {at !== -1 && <span>{at + 1}</span>}
            </button>
          )
        })}
      </div>
      <div className="demo-response">
        <div>
          <span role="status">
            {order.length} / {stars.length} stars
          </span>
          <button disabled={!filled} onClick={() => setOrder([])}>
            <RotateCcw size={14} /> Clear
          </button>
        </div>
        <a
          href={filled ? destination + fragment : undefined}
          aria-disabled={!filled}
          target="_blank"
          rel="noreferrer"
        >
          Open my sky <ArrowUpRight size={16} />
        </a>
      </div>
    </section>
  )
}

export function ProjectDemo({ project }: { project: Project }) {
  if (project.name === 'ThinkTrace') return <ReasoningTask />
  if (project.name === 'This portfolio') return <Chimes />
  if (project.name === 'Starfall' && project.demo) return <MiniSky destination={project.demo} />
  return null
}
