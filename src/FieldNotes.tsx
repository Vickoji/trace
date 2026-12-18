import { useId, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, NotebookPen, X } from 'lucide-react'
import { useTravel } from './travel'
import './field-notes.css'

function Leaves() {
  return (
    <>
      <path stroke="#bfe2ef" strokeWidth="21" d="M31 94Q99 1 207 65T371 47" />
      <path strokeDasharray="4 7" d="M13 96C106 -58 257 204 388 30m-15 6 15-6-1 15" />
      <g transform="translate(72 51) rotate(-25)">
        <path fill="#ffcb60" d="M-26 0Q-10-26 28 0Q2 20-26 0Z" />
        <path d="M-34 3Q-16-4 18 0m-20-1-6-8M8 0 3 6" />
      </g>
      <path fill="#ffcb60" d="M184 52Q211 61 235 83Q201 65 184 52Z" />
      <g transform="translate(323 86) rotate(-32)">
        <path fill="#aacfa3" d="M-32 -3Q-1 -25 31 3Q-3 24-32-3Z" />
        <path d="M-39 -6Q-5 6 21 2M-9 1L-16-8M1 2L-5 9M9 3 4-4" />
      </g>
      <path d="M95 104q17-2 26-23m-9 3 9-3 3 10M235 23q-19 1-21 25m-6-7 6 7 6-9" />
      <text x="20" y="114" transform="rotate(-5 20 114)">
        drift
      </text>
      <text x="243" y="27" transform="rotate(4 243 27)">
        turn
      </text>
    </>
  )
}

function Birdsong() {
  return (
    <>
      <path stroke="#bfe2ef" strokeWidth="18" d="M22 105Q145 94 380 105" />
      <path d="m52 77-18 17m24-12L48 94M24 96q161-9 357 7" />
      <path fill="#ffcb60" d="M16 72q28 6 35-29c10-34 53-23 48 8q-7 55-83 21Z" />
      <path fill="#fffaf0" d="m78 52q-9 36-53 13 31-1 35-13Z" />
      <path d="m99 36 16 5-14 5M61 66l-23 8M89 19l6-8M80 20l-2-8" />
      <circle cx="87" cy="38" r="2.3" fill="currentColor" />
      <path strokeDasharray="3 6" d="m132 48 250-1" />
      {[138, 220, 302].map((x, i) => (
        <g key={x} transform={`translate(${x} ${[0, -6, 5][i]})`}>
          <path d="M0 86Q19 5 34 40Q42 62 57 65" stroke="#f4b947" strokeWidth="10" />
          <path d="M-2 87Q19 2 33 36Q44 65 60 64" />
        </g>
      ))}
      <text x="182" y="126" transform="rotate(-2 182 126)">
        three chirps
      </text>
    </>
  )
}

function Gallery() {
  return (
    <>
      <path stroke="#ffcb60" strokeWidth="16" d="M43 22q-4 43-1 85" />
      <path d="M42 19q-3 53-1 94L26 92m15 21L55 92" />
      <g transform="rotate(-4 151 67)">
        <path fill="#fffef6" d="m94 31 118-1 2 81-120-1Z" />
        <path fill="#bfe2ef" d="m101 38 103-1 1 58-102 1Z" />
        <path fill="#fffef6" d="M119 77q-9-16 8-15 7-19 21-8 22-28 29 5 18-2 9 18Z" />
      </g>
      <g transform="rotate(3 310 72)">
        <path fill="#fffef6" d="m249 30 116 3 1 82-118-1Z" />
        <path fill="#ffcb60" d="m257 39 101 1-1 59-100-1Z" />
        <path fill="#fffef6" d="m271 48 72 1 1 40-74-1Z" />
        <circle cx="290" cy="65" r="7" />
        <circle cx="325" cy="65" r="7" />
        <path d="m289 58 37 0m-34 14h33m-40 15 4-8 37 1 4 9" />
      </g>
      <path d="m255 13q-31-5-61 1l12-9m-12 9 14 6" />
      <text x="115" y="126">
        first
      </text>
      <text x="321" y="131">
        next
      </text>
    </>
  )
}

const entries = [
  {
    title: 'A breeze in 17 leaves',
    file: 'Design.tsx',
    Sketch: Leaves,
    text: 'I draw each leaf with two curves. As it drifts across the meadow, I squeeze it down to a line and open it out again. That little change makes a flat shape look like it’s turning in the wind.',
  },
  {
    title: 'Birdsong in three notes',
    file: 'useAmbience.ts',
    Sketch: Birdsong,
    text: 'I make each chirp by sliding a tone up and back down in about a fifth of a second. Three chirps make a call. I vary the high note just enough to give each one a different voice.',
  },
  {
    title: 'A sideways scroll',
    file: 'Projects.tsx',
    Sketch: Gallery,
    text: 'I use the distance you scroll down to move the project covers sideways. I leave the first and last tenth of that distance still so you can take in each cover. With reduced motion on, the covers stack vertically.',
  },
]

export function FieldNotes() {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useId()
  const { collect } = useTravel()
  const [index, setIndex] = useState(0)
  const entry = entries[index]
  const turn = (step: number) => setIndex((i) => (i + step + entries.length) % entries.length)

  return (
    <>
      <button
        data-activity="notes"
        className="notes-trigger"
        aria-haspopup="dialog"
        onClick={() => {
          dialog.current?.showModal()
          collect('notes')
        }}
      >
        <NotebookPen size={20} aria-hidden="true" />
        Read field notes
      </button>
      <dialog
        ref={dialog}
        className="field-notes"
        data-lenis-prevent
        aria-labelledby={title}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
        onKeyDown={(event) => {
          if (event.metaKey || event.altKey || event.ctrlKey) return
          if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
            event.preventDefault()
            turn(event.key === 'ArrowRight' ? 1 : -1)
          }
        }}
      >
        <div className="notes-sheet">
          <div className="notes-mast">
            <span id={title} className="script">
              Field notes
            </span>
            <button aria-label="Close field notes" onClick={() => dialog.current?.close()}>
              <X size={21} />
            </button>
          </div>
          <div aria-live="polite" aria-atomic="true">
            <article className="notes-entry" key={index}>
              <svg
                viewBox="0 0 400 138"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.4"
              >
                <entry.Sketch />
              </svg>
              <h3>{entry.title}</h3>
              <p>{entry.text}</p>
            </article>
          </div>
          <div className="notes-tools">
            <a
              href={'https://github.com/Vickoji/trace/blob/main/src/' + entry.file}
              target="_blank"
              rel="noreferrer"
            >
              View source <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            <button aria-label="Previous note" aria-keyshortcuts="ArrowLeft" onClick={() => turn(-1)}>
              <ArrowLeft size={19} />
            </button>
            <span>
              {index + 1} / {entries.length}
            </span>
            <button aria-label="Next note" aria-keyshortcuts="ArrowRight" onClick={() => turn(1)}>
              <ArrowRight size={19} />
            </button>
          </div>
        </div>
      </dialog>
    </>
  )
}
