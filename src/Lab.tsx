import { useState } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight, Play } from 'lucide-react'
import { Label, Sun } from './Design'
import { Activity, experiments } from './Activities'
import './lab.css'

const menu = [
  { id: 'trail', description: 'Compare two ways to find a path through the woods.' },
  { id: 'loop', description: 'Turn a sky full of stars into an eight-step melody.' },
  { id: 'print', description: 'Grow a mountain range from a single number.' },
  { id: 'ticket', description: 'Make a souvenir ticket for the mountain railway.' },
] as const

// A low-resolution display drawn on an integer grid like a handheld LCD.
function Display({ scene }: { scene: number }) {
  if (menu[scene].id === 'ticket')
    return (
      <svg className="lab-art" aria-hidden="true" viewBox="0 0 144 90" shapeRendering="crispEdges">
        <rect width="144" height="90" fill="#92d2c9" />
        <path
          fill="#47908c"
          d="M0 35h8v-8h5v-4h7v6h5v9h8v3h22v-6h10v-6h7v5h8v7h20v-9h7v-8h8v-5h8v-4h10v7h6v8h6v50H0Z"
        />
        <path fill="#176469" d="M0 56h33v5h50v-3h15v-4h20v-4h17v-7h9v47H0Z" />
        <g transform="rotate(-7 72 45)">
          <path fill="#123d4f" d="M14 23h116v21h-4v9h4v20H14V53h4v-9h-4Z" />
          <path fill="#ffedbe" d="M14 20h116v21h-4v8h4v20H14V49h4v-8h-4Z" />
          <path stroke="#c05834" strokeDasharray="3 2" d="M104 20v49" />
          <path fill="#e35129" d="M21 24h78v6H21ZM109 24h15v6h-15zM21 60h78v4H21z" />
          <path
            fill="#183854"
            d="M22 40h2v-3h40v2h3v16H22ZM20 56h50v2H20ZM109 35h3v26h-3zM114 35h1v26h-1zM117 35h2v26h-2zM121 35h3v26h-3z"
          />
          <path fill="#e3522b" d="M22 48h45v4H22Z" />
          {[25, 33, 41, 49, 57].map((x) => (
            <rect key={x} x={x} y={41} width="6" height="5" fill="#a5d8cc" />
          ))}
          <circle cx="85" cy="45" r="11" fill="#ed713a" />
          <path fill="#225768" d="M70 56h3v-4h4v-4h3v-4h4v-3h2v3h4v4h3v4h4v4h3v2H70Z" />
        </g>
      </svg>
    )
  return (
    <svg
      className="lab-art"
      key={scene}
      aria-hidden="true"
      viewBox="0 0 144 90"
      shapeRendering="crispEdges"
    >
      <rect width="144" height="90" fill={['#82daf6', '#212046', '#f78e62'][scene]} />
      {scene !== 1 ? (
        <>
          <circle
            fill={scene === 0 ? '#ffe57b' : '#ffefac'}
            cx="103"
            cy="29"
            r={scene === 0 ? 14 : 19}
          />
          <g fill={scene === 0 ? '#fffce6' : '#ffc37e'}>
            <path d="M6 24h5v-4h8v-4h12v5h5v3h6v3H6zM50 12h10V9h9v3h9v3H50zM126 16h5v-4h8v3h5v5h-18Z" />
            <path d="M0 33h51v1H0zm115-8h29v2h-29zm-38 6h36v1H77z" />
          </g>
        </>
      ) : (
        <>
          <circle cx="112" cy="21" r="13" fill="#ffe075" />
          <circle cx="117" cy="17" r="12" fill="#212046" />
          {Array.from({ length: 38 }, (_, i) => (
            <rect key={i} x={(i * 37) % 144} y={(i * 13) % 44} width="1" height="1" fill="#d1ebfa" />
          ))}
        </>
      )}
      <path
        fill={['#609dc3', '#423b79', '#b45672'][scene]}
        d="M0 38h8v4h5v4h6v4h8v-4h6v-5h4v-5h5v-4h5v-4h6v-4h5v4h5v4h4v4h4v4h4v4h4v4h4v-5h6v-5h6v-4h7v4h5v4h7v4h6v-3h8v-5h6v-4h5v-4h9v62H0z"
      />
      <path
        d="M37 41v-5h5v-4h5v-4h6v-4h5v4h5v4h4v4h4v5l-9-4-4 5-8-6-6 5-2-3z"
        fill={scene === 1 ? '#7764aa' : '#fff8df'}
      />
      <path
        fill={['#209b83', '#332756', '#613859'][scene]}
        d="M0 47h18v3h18v3h14v3h18v2h9v-2h19v-3h11v-3h8v-5h12v-3h11v-4h8v53H0z"
      />
      {scene !== 1 && (
        <>
          <path fill={scene === 0 ? '#abd768' : '#f79c63'} d="M0 62h144v28H0z" />
          <path
            fill={scene === 0 ? '#ffe5aa' : '#ffe397'}
            d={
              scene === 0
                ? 'M82 62H67v3H54v4H40v4h20v4h17v5H59v4H46v4h49v-6h9v-6H88v-6H65v-4h11v-4h6Z'
                : 'M84 63h34v2H84zm-7 5h37v2H77zm13 4h17v1H90zm-16 3h42v1H74zm15 4h11v2H89z'
            }
          />
        </>
      )}
      {[1, 12, 24, 38, 116, 129, 141].map((x, i) => (
        <g
          key={x}
          transform={
            'translate(' +
            x +
            ' ' +
            [83, 76, 79, 66, 72, 84, 78][i] +
            ') scale(' +
            [1.6, 1, 0.8, 0.5, 0.7, 1, 1.7][i] +
            ')'
          }
        >
          <path
            fill={['#135964', '#141732', '#352643'][scene]}
            d="M-2 0v-5h-9v-3h3v-5h4v-2h-4v-4h3v-4h3v-5h4v5h3v4h3v4h-4v2h4v5h3v3H2v5Z"
          />
        </g>
      ))}
      {scene === 1 ? (
        [3, 5, 8, 4, 6, 9, 4, 2].map((level, i) => (
          <g key={i} className="meter" style={{ animationDelay: i * -0.13 + 's' }}>
            {Array.from({ length: level }, (_, j) => (
              <rect
                key={j}
                width="7"
                height="4"
                x={30 + 11 * i}
                y={67 - 6 * j}
                fill={j < 4 ? '#7de3cd' : j < 7 ? '#ffcf61' : '#ff8885'}
              />
            ))}
          </g>
        ))
      ) : (
        <path d="M17 14h3v2h3v-2h3v-1h-4v2h-1v-2h-4zm13-5h2v2h3V9h3V8h-4v2h-1V8h-3z" fill="#242d4b" />
      )}
      {scene === 0 && <path fill="#e45a38" d="M81 61V46h12v7H83v8Z" />}
      <path
        fill={scene === 0 ? '#448755' : scene === 1 ? '#161330' : '#42283a'}
        d="M0 74h16v4h13v4h7v4h7v4H0zM103 90v-6h13v-3h9v-6h13v-3h6v18z"
      />
    </svg>
  )
}

type LabName = (typeof menu)[number]['id']

export function Lab() {
  const [selection, setSelection] = useState(0)
  const [playing, setPlaying] = useState<{ name: LabName; shared?: string }>()
  function open(name: LabName) {
    // Read a shared score before the router returns the URL to the lab.
    const shared =
      name === 'loop' && location.hash.startsWith('#loop/') ? location.hash.slice(6) : undefined
    setPlaying({ name, shared })
  }
  const active = menu[selection].id
  const current = experiments[active].title
  const step = (n: number) => setSelection((index) => (index + n + menu.length) % menu.length)
  return (
    <section className="lab" id="lab" aria-labelledby="lab-title" data-preview={active}>
      <div className="lab-heading">
        <Label>04 / Experiments</Label>
        <h2 id="lab-title">
          Creative <em>lab.</em>
        </h2>
      </div>
      <div className="lab-menu">
        {menu.map(({ id, description }, i) => (
          <button
            key={id}
            data-activity={id}
            aria-haspopup="dialog"
            data-current={selection === i}
            onPointerEnter={() => setSelection(i)}
            onFocus={() => setSelection(i)}
            onClick={() => open(id)}
          >
            <span aria-hidden="true">0{i + 1}</span>
            <span>
              <strong>{experiments[id].title}</strong>
              {description}
            </span>
            <ArrowUpRight />
          </button>
        ))}
      </div>
      <div className="lab-device">
        <div className="case">
          <div className="bezel">
            <div className="case-display">
              <Display scene={selection} />
            </div>
            <div className="case-name" aria-live="polite">
              <Sun /> {current}
              <span aria-hidden="true">
                0{selection + 1} / 0{menu.length}
              </span>
            </div>
          </div>
          <div className="case-pad">
            <div className="rocker">
              <button aria-label="Previous experiment" onClick={() => step(-1)}>
                <ChevronLeft />
              </button>
              <button aria-label="Next experiment" onClick={() => step(1)}>
                <ChevronRight />
              </button>
            </div>
            <span className="speaker" />
            <button
              aria-label={'Run ' + current}
              className="case-run"
              aria-haspopup="dialog"
              onClick={() => open(active)}
            >
              <Play fill="currentColor" />
              Run
            </button>
          </div>
        </div>
      </div>
      {playing && <Activity {...playing} dismiss={() => setPlaying(undefined)} />}
    </section>
  )
}
