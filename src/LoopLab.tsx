import { useEffect, useEffectEvent, useState } from 'react'
import { downloadBlob } from './download'
import { encodeWave } from './wave'
import { Download, Eraser, Play, Shuffle, Square } from 'lucide-react'
import './loop-lab.css'

const notes = [
  ['A', 440],
  ['G', 392],
  ['E', 329.63],
  ['D', 293.66],
  ['C', 261.63],
] as const

// Each string is one eighth note. Letters in the same column sound together.
const melodies = [
  ['CE', 'G', 'A', 'G', 'CE', 'D', 'G', ''],
  ['CG', '', 'E', 'D', 'CA', 'G', 'E', 'G'],
  ['DA', 'E', 'G', '', 'CE', 'G', 'D', 'E'],
  ['C', 'E', 'G', 'EA', '', 'DG', 'E', 'D'],
]

function pluck(audio: BaseAudioContext, hz: number, when: number) {
  const wave = audio.createOscillator()
  const volume = audio.createGain()
  wave.type = 'triangle'
  wave.frequency.value = hz
  volume.gain.setValueAtTime(0, when)
  volume.gain.linearRampToValueAtTime(0.1, when + 0.012)
  volume.gain.exponentialRampToValueAtTime(0.0001, when + 0.87)
  wave.connect(volume).connect(audio.destination)
  wave.start(when)
  wave.stop(when + 0.9)
}

function Ridge() {
  return (
    <svg className="loop-ridge" viewBox="0 0 640 52" aria-hidden="true" preserveAspectRatio="none">
      <path
        fill="#44729b"
        d="M0 25 83 12 153 24 235 5 311 25 379 18 395 21 452 12 517 24 584 7 640 18V52H0Z"
      />
      <path fill="#2b507a" d="M0 28 54 14 152 29 230 21 286 30 459 8 543 30 597 21 640 31V52H0Z" />
      <path fill="#4778a4" d="M0 31H640V52H0Z" />
      <g stroke="#acd3df" strokeLinecap="round" strokeWidth="1.5">
        <path d="M199 35h59m-18 6h34m-10 -6h6m116 -1h14m-7 5h33m-113 -2h15m8 0h6m-46 8h90" />
      </g>
      <path fill="#0a192e" d="M0 13 Q99 13 169 39 L272 51 Q315 48 403 47 L505 22 Q565 11 640 25V52H0Z" />
      {[13, 29, 59, 67, 138, 153, 482, 495, 575, 594, 611, 635].map((x, i) => (
        <path
          key={x}
          fill="#0a192e"
          transform={`translate(${x} ${x < 80 || x > 500 ? 21 : 35}) scale(${0.7 + (i % 3) * 0.16})`}
          d="M0 -21 7 -6 4 -6 10 4H-10L-4 -6 -7 -6Z"
        />
      ))}
      <path fill="#0a192e" d="M505 29V16L526 4 549 16V29Z" />
      <path stroke="#ffc769" strokeWidth="4" d="M514 17v6m8-6v6m13-7v4m9-4v4" />
    </svg>
  )
}

export default function LoopLab({ onDiscover }: { onDiscover: () => void }) {
  const [pattern, setPattern] = useState(melodies[0])
  const [preset, setPreset] = useState(0)
  const [bpm, setBpm] = useState(96)
  const [audio, setAudio] = useState<AudioContext | null>(null)
  const [beat, setBeat] = useState(-1)
  const [cursor, setCursor] = useState(0)
  const [available, setAvailable] = useState(typeof AudioContext !== 'undefined')
  const [exporting, setExporting] = useState(false)
  const [exportError, setExportError] = useState(false)
  const empty = !pattern.some(Boolean)

  async function exportLoop() {
    setExporting(true)
    setExportError(false)
    try {
      // Render twice so notes ringing out at the end carry over into the first beat.
      const rate = 44100
      const length = Math.round((rate * 240) / bpm)
      const offline = new OfflineAudioContext(1, length * 2, rate)
      for (let i = 0; i < pattern.length * 2; i++) {
        for (const [name, hz] of notes) {
          if (pattern[i % pattern.length].includes(name))
            pluck(offline, hz, (length * i) / (rate * pattern.length))
        }
      }
      const rendered = await offline.startRendering()
      downloadBlob(
        encodeWave(rendered.getChannelData(0).subarray(length), rate),
        'vickoji-loop-' + bpm + 'bpm.wav',
      )
    } catch {
      setExportError(true)
    } finally {
      setExporting(false)
    }
  }

  function stop() {
    setAudio(null)
    setBeat(-1)
  }

  function start() {
    try {
      const context = new AudioContext()
      setAudio(context)
      void context
        .resume()
        .then(() => {
          if (context.state === 'running') onDiscover()
        })
        .catch(() => {
          if (context.state === 'closed') return
          setAvailable(false)
          stop()
        })
    } catch {
      setAvailable(false)
      stop()
    }
  }

  // Read edits as each step is scheduled, without restarting the phrase.
  const schedule = useEffectEvent((context: AudioContext, step: number, when: number) => {
    for (const [name, hz] of notes) {
      if (pattern[step].includes(name)) pluck(context, hz, when)
    }
    return 30 / bpm
  })

  useEffect(() => {
    if (!audio) return
    let next = audio.currentTime + 0.02
    let column = 0
    let light = 0
    // Schedule slightly ahead on the audio clock. Only the visual cue waits on a timer.
    function tick() {
      if (audio!.state !== 'running') return
      const now = audio!.currentTime
      if (now + 0.08 < next) return
      next = Math.max(now, next)
      const step = column
      light = window.setTimeout(() => setBeat(step), (next - now) * 1000)
      next += schedule(audio!, step, next)
      column = (step + 1) % 8
    }
    function onVisibility() {
      if (document.hidden) stop()
    }
    tick()
    const timer = window.setInterval(tick, 25)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.clearInterval(timer)
      window.clearTimeout(light)
      document.removeEventListener('visibilitychange', onVisibility)
      void audio.close()
    }
  }, [audio])

  function toggle(step: number, note: string) {
    const next = [...pattern]
    next[step] = next[step].includes(note) ? next[step].replace(note, '') : next[step] + note
    if (!next.some(Boolean)) stop()
    setPattern(next)
  }

  return (
    <div className="loop-lab">
      <p>Tap a square to add a star. Stack stars in a column to play a chord.</p>
      <div
        className="loop-score"
        role="group"
        aria-label="Eight-step melody. Use arrow keys to move and Space to toggle notes."
      >
        <div className="loop-row" aria-hidden="true">
          <span />
          {pattern.map((_, step) => (
            <span key={step} data-beat={beat === step}>
              {step + 1}
            </span>
          ))}
        </div>
        {notes.map(([note], row) => (
          <div key={note} className="loop-row">
            <span aria-hidden="true">{note}</span>
            {pattern.map((chord, step) => {
              const index = row * 8 + step
              const selected = chord.includes(note)
              return (
                <button
                  key={step}
                  aria-label={note + ', step ' + (step + 1)}
                  aria-pressed={selected}
                  data-beat={beat === step}
                  tabIndex={cursor === index ? 0 : -1}
                  onFocus={() => setCursor(index)}
                  onKeyDown={(event) => {
                    const moves: Record<string, number> = {
                      ArrowLeft: row * 8 + ((step + 7) % 8),
                      ArrowRight: row * 8 + ((step + 1) % 8),
                      ArrowDown: (index + 8) % 40,
                      ArrowUp: (index + 32) % 40,
                    }
                    if (!(event.key in moves)) return
                    event.preventDefault()
                    event.currentTarget
                      .closest('.loop-score')!
                      .querySelectorAll('button')
                      [moves[event.key]].focus()
                  }}
                  onClick={() => toggle(step, note)}
                >
                  {selected && (
                    <svg viewBox="0 0 28 28" fill="currentColor" aria-hidden="true">
                      <path d="M14 1Q15 12 26 14Q15 15 14 27Q12 16 2 14Q12 12 14 1Z" />
                      <path d="m22 1 1 3 3 1-3 1-1 3-1-3-3-1 3-1z" />
                    </svg>
                  )}
                </button>
              )
            })}
          </div>
        ))}
        <Ridge />
      </div>
      <div className="loop-tools">
        <button className="pill" disabled={empty || !available} onClick={audio ? stop : start}>
          {audio ? <Square fill="currentColor" /> : <Play fill="currentColor" />}
          {audio ? 'Stop loop' : 'Play loop'}
        </button>
        <button
          onClick={() => {
            const next = (preset + 1) % melodies.length
            setPreset(next)
            setPattern(melodies[next])
          }}
        >
          <Shuffle /> Remix
        </button>
        <button
          disabled={empty}
          onClick={() => {
            stop()
            setPattern(pattern.map(() => ''))
          }}
        >
          <Eraser /> Clear
        </button>
        {typeof OfflineAudioContext !== 'undefined' && (
          <button disabled={empty || exporting} onClick={exportLoop}>
            <Download />
            {exporting ? 'Saving…' : 'Save WAV'}
          </button>
        )}
      </div>
      {exportError && <p role="alert">Couldn’t save this loop. Try again.</p>}
      {!available && <p role="status">Audio playback is unavailable in this browser.</p>}
      <label className="loop-tempo">
        Tempo
        <input
          type="range"
          min={60}
          max={160}
          step={1}
          value={bpm}
          aria-label="Tempo"
          aria-valuetext={bpm + ' beats per minute'}
          onChange={(e) => setBpm(e.target.valueAsNumber)}
        />
        <span>{bpm} BPM</span>
      </label>
      <p>
        Each column lasts half a beat, so all eight take{' '}
        <strong>{Number((240 / bpm).toFixed(2))} seconds</strong> at this tempo.
      </p>
    </div>
  )
}
