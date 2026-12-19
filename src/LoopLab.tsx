import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { downloadBlob } from './download'
import { encodeWave } from './wave'
import { ActivityLinks } from './Panel'
import { Download, Eraser, Play, RotateCcw, Shuffle, Square, Undo2 } from 'lucide-react'
import './loop-lab.css'

const notes = [
  ['A', 440],
  ['G', 392],
  ['E', 329.63],
  ['D', 293.66],
  ['C', 261.63],
] as const

type Instrument = 'Harp' | 'Chimes' | 'Marimba'
const instruments: Instrument[] = ['Harp', 'Chimes', 'Marimba']
type Loop = { pattern: string[]; bpm: number; instrument: Instrument }

// Each of the eight base-32 digits stores one bit per row, from A to C.
function encodeLoop({ instrument, bpm, pattern }: Loop) {
  const steps = pattern.map((chord) =>
    notes
      .reduce((bits, [note], row) => (chord.includes(note) ? bits | (1 << row) : bits), 0)
      .toString(32),
  )
  return [instrument.toLowerCase(), bpm, steps.join('')].join('-')
}

function readLoop(text: string) {
  const match = /^([a-z]{1,12})-([1-9]\d{1,2})-([0-9a-v]{8})$/.exec(text)
  if (!match) return
  const instrument = instruments.find((name) => name.toLowerCase() === match[1])
  const bpm = Number(match[2])
  if (!instrument || bpm < 60 || bpm > 160) return
  const pattern = Array.from(match[3], (digit) => {
    const bits = parseInt(digit, 32)
    return notes
      .filter((_, row) => bits & (1 << row))
      .map(([note]) => note)
      .join('')
  })
  return { title: 'Shared loop', instrument, bpm, pattern }
}

// Each string is one eighth note. Letters in the same column sound together.
const starters: (Loop & { title: string })[] = [
  {
    title: 'Fireflies',
    pattern: ['CE', 'G', 'A', 'G', 'CE', 'D', 'G', ''],
    bpm: 96,
    instrument: 'Harp',
  },
  {
    title: 'Moonrise',
    pattern: ['CG', '', 'E', 'D', 'CA', 'G', 'E', 'G'],
    bpm: 78,
    instrument: 'Chimes',
  },
  {
    title: 'Skylark',
    pattern: ['DA', 'E', 'G', '', 'CE', 'G', 'D', 'E'],
    bpm: 124,
    instrument: 'Marimba',
  },
  { title: 'Tide', pattern: ['C', 'E', 'G', 'EA', '', 'DG', 'E', 'D'], bpm: 106, instrument: 'Harp' },
]

const key = 'trace.loop'
function loadStudio(songs: Loop[]) {
  const loops = [...songs]
  let selected = 0
  let local = true
  try {
    const song = localStorage.getItem(key)
    const index = starters.findIndex(({ title }) => title === song)
    if (index >= 0) selected = index
    starters.forEach(({ title }, i) => {
      const saved = localStorage.getItem(key + '.' + title)
      if (!saved) return
      try {
        const draft = JSON.parse(saved)
        if (
          Number.isInteger(draft?.bpm) &&
          draft.bpm >= 60 &&
          draft.bpm <= 160 &&
          instruments.includes(draft.instrument) &&
          Array.isArray(draft.pattern) &&
          draft.pattern.length === 8 &&
          draft.pattern.every(
            (chord: unknown) =>
              typeof chord === 'string' &&
              /^[ACDEG]{0,5}$/.test(chord) &&
              new Set(chord).size === chord.length,
          )
        )
          loops[i] = draft
      } catch {
        // One corrupt draft shouldn't prevent other songs from loading.
      }
    })
  } catch {
    local = false
  }
  if (songs.length > starters.length) selected = starters.length
  return { loops, selected, local }
}

// Both playback and the WAV renderer use these same voices and envelopes.
function playNote(audio: BaseAudioContext, hz: number, when: number, instrument: Instrument) {
  function tone(ratio: number, level: number, decay: number, type: OscillatorType = 'sine') {
    const wave = audio.createOscillator()
    const volume = audio.createGain()
    wave.type = type
    wave.frequency.value = hz * ratio
    volume.gain.setValueAtTime(0, when)
    volume.gain.linearRampToValueAtTime(level, when + 0.009)
    volume.gain.exponentialRampToValueAtTime(0.0001, when + decay)
    volume.gain.linearRampToValueAtTime(0, when + decay + 0.01)
    wave.connect(volume).connect(audio.destination)
    wave.start(when)
    wave.stop(when + decay + 0.01)
  }
  if (instrument === 'Chimes') {
    tone(1, 0.068, 1.3)
    tone(2.01, 0.026, 0.75)
    tone(2.72, 0.015, 0.41)
  } else if (instrument === 'Marimba') {
    tone(0.5, 0.095, 0.56)
    tone(2, 0.036, 0.21)
    tone(5, 0.012, 0.08)
  } else tone(1, 0.1, 0.87, 'triangle')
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

export default function LoopLab({ onDiscover, shared }: { onDiscover: () => void; shared?: string }) {
  const [songs] = useState(() => {
    const incoming = readLoop(shared ?? '')
    return incoming ? [...starters, incoming] : starters
  })
  const [{ loops, selected, local }, setStudio] = useState(() => loadStudio(songs))
  const temporary = selected === starters.length
  const loop = loops[selected]
  const { pattern, bpm, instrument } = loop
  const [histories, setHistories] = useState<Loop[][]>(() => songs.map(() => []))
  const history = histories[selected]
  const tempoStart = useRef<Loop | null>(null)
  const [audio, setAudio] = useState<AudioContext | null>(null)
  const [beat, setBeat] = useState(-1)
  const [cursor, setCursor] = useState(0)
  const [available, setAvailable] = useState(typeof AudioContext !== 'undefined')
  const [exporting, setExporting] = useState(false)
  const [exportError, setExportError] = useState(false)
  const empty = !pattern.some(Boolean)
  const encoded = encodeLoop(loop)

  // Switching melodies preserves each slot, including edits made when storage is blocked.
  function save(index: number, edit?: Loop) {
    const updated = [...loops]
    if (edit) updated[index] = edit
    // The extra slot is a temporary copy. Even selecting it leaves the last local choice intact.
    const title = starters[index]?.title
    let stored = false
    if (title) {
      try {
        if (edit) localStorage.setItem(key + '.' + title, JSON.stringify(edit))
        localStorage.setItem(key, title)
        stored = true
      } catch {
        // Continue editing in memory.
      }
    }
    if (!updated[index].pattern.some(Boolean)) stop()
    setStudio({ loops: updated, selected: index, local: stored })
  }

  function replaceHistory(next: Loop[]) {
    setHistories(histories.map((stack, index) => (index === selected ? next : stack)))
  }

  function edit(next: Loop, before = loop) {
    // Keep a drag of the tempo slider together as one undoable change.
    if (history.at(-1) !== before) replaceHistory([...history.slice(-31), before])
    save(selected, next)
  }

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
            playNote(offline, hz, (length * i) / (rate * pattern.length), instrument)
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
      if (pattern[step].includes(name)) playNote(context, hz, when, instrument)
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
    edit({ ...loop, pattern: next })
  }

  const studio = (
    <div className="loop-lab">
      {shared !== undefined && songs.length === starters.length && (
        <p role="status">This melody link is invalid. Your saved loops are unchanged.</p>
      )}
      <p>
        {temporary
          ? 'Tap a square to edit this shared loop. Copy a new link to keep your changes.'
          : 'Tap a square to add a star. Stack stars in a column to play a chord.'}
      </p>
      <div className="loop-sounds">
        <label>
          Melody
          <select value={selected} onChange={(event) => save(Number(event.target.value))}>
            {songs.map(({ title }, index) => (
              <option key={title} value={index}>
                {title}
              </option>
            ))}
          </select>
        </label>
        <label>
          Instrument
          <select
            value={instrument}
            onChange={(event) => edit({ ...loop, instrument: event.target.value as Instrument })}
          >
            {instruments.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
      </div>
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
                    if (event.altKey || event.ctrlKey || event.metaKey || !(event.key in moves)) return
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
        <button onClick={() => save((selected + 1) % songs.length)}>
          <Shuffle /> Remix
        </button>
        <button disabled={empty} onClick={() => edit({ ...loop, pattern: pattern.map(() => '') })}>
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
          onPointerDown={(e) => {
            tempoStart.current = loop
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onLostPointerCapture={() => {
            tempoStart.current = null
          }}
          onChange={(e) => edit({ ...loop, bpm: e.target.valueAsNumber }, tempoStart.current ?? loop)}
        />
        <span>{bpm} BPM</span>
      </label>
      <div className="loop-edits">
        <p aria-live="polite">
          {Number((240 / bpm).toFixed(2))} seconds per loop
          <br />
          {local && !temporary ? 'Saved on this device' : 'In this session only'}
        </p>
        <button
          disabled={!history.length}
          onClick={() => {
            save(selected, history.at(-1))
            replaceHistory(history.slice(0, -1))
          }}
        >
          <Undo2 />
          Undo
        </button>
        <button onClick={() => edit(songs[selected])}>
          <RotateCcw />
          Reset
        </button>
      </div>
    </div>
  )
  return (
    <>
      {studio}
      <ActivityLinks source="LoopLab.tsx" id={'loop/' + encoded} label="Copy melody link" />
    </>
  )
}
