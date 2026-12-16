import { useEffect, useEffectEvent, useRef, useState, type KeyboardEvent } from 'react'
import { RotateCcw, Route } from 'lucide-react'
import { useReducedMotion } from './preference'
import './trail-lab.css'

const columns = 10
const rows = 6
const camp = 40
const flag = 19
const initialTrees = new Set([2, 5, 12, 13, 15, 17, 20, 25, 27, 33, 37, 38, 42, 43, 44, 45, 57])
const methods = ['Breadth-first', 'Depth-first'] as const
type Method = (typeof methods)[number]

function search(trees: Set<number>, method: Method) {
  // Each item in the frontier is a complete candidate trail on this small map.
  const frontier = [[camp]]
  const explored = new Set<number>()
  while (frontier.length) {
    const path = frontier.shift()!
    const tile = path.at(-1)!
    if (explored.has(tile)) continue
    explored.add(tile)
    if (tile === flag) return { path, explored: [...explored] }
    const next = [tile + 1, tile - columns, tile - 1, tile + columns]
      .filter((n) => n >= 0 && n < rows * columns && Math.abs((n % columns) - (tile % columns)) <= 1)
      .filter((n) => !explored.has(n) && !trees.has(n))
      .map((n) => [...path, n])

    // A queue visits each distance in turn. A stack follows one branch at a time.
    if (method === 'Breadth-first') frontier.push(...next)
    else frontier.unshift(...next)
  }
  return { path: [], explored: [...explored] }
}

function Marker({ tile, tree }: { tile: number; tree: boolean }) {
  return (
    <svg
      viewBox="0 0 50 50"
      stroke="#163840"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {tile === camp ? (
        <>
          <path fill="#e37c36" d="M4 39 22 9l15 2 10 26-13 4Z" />
          <path fill="#ffce62" d="M4 39 22 9l12 32Z" />
          <path fill="#173d43" d="M12 39 22 23l5 17Z" />
          <path d="m20 5 4 8m1-8-5 8" />
        </>
      ) : tile === flag ? (
        <>
          <path fill="#faf5d5" d="m5 42 8-10 5-1 11 4 4-2 10 9Z" />
          <path fill="#ec6840" d="M17 6q7-5 15-1t13 0l-1 15q-7 3-14-1t-13 1Z" />
          <path d="m16 35 1-32" strokeWidth="3" />
        </>
      ) : tree ? (
        <g transform={tile % 3 === 1 ? 'translate(50) scale(-1 1)' : undefined}>
          <ellipse fill="#315742" stroke="none" opacity=".32" cx="24" cy="41" rx="20" ry="4" />
          <path fill="#5ba487" d="M35 14 25 30h4l-7 10h24l-7-10h4Z" />
          <path d="M17 42V24" strokeWidth="3" />
          <path fill={tile % 2 ? '#72ad6c' : '#409277'} d="M17 4 6 21h5L3 36h29l-8-15h4Z" />
          <path stroke="#def1a4" fill="none" d="m17 11-4 7m1 8-4 7" />
        </g>
      ) : tile % 3 === 0 ? (
        <path stroke="var(--trail-grass)" fill="none" d="m13 19-2-4m6 3 2-6m10 27-1-3m6 3 3-4" />
      ) : null}
    </svg>
  )
}

export default function TrailLab({ onDiscover }: { onDiscover: () => void }) {
  const reduced = useReducedMotion()
  const [trees, setTrees] = useState(initialTrees)
  const [method, setMethod] = useState<Method>('Breadth-first')
  const [result, setResult] = useState<ReturnType<typeof search>>()
  const [shown, setShown] = useState(0)
  const [focus, setFocus] = useState(0)
  const grid = useRef<HTMLDivElement>(null)
  const discover = useEffectEvent(onDiscover)
  const complete = result && shown >= result.explored.length
  const explored = result?.explored.slice(0, shown) ?? []

  useEffect(() => {
    if (!result || complete) return
    const end = result.explored.length
    if (reduced) {
      setShown(end)
      discover()
      return
    }
    let step = 0
    const timer = window.setInterval(() => {
      setShown(++step)
      if (step === end) {
        window.clearInterval(timer)
        discover()
      }
    }, 34)
    return () => window.clearInterval(timer)
  }, [reduced, result, complete])

  function move(event: KeyboardEvent, tile: number) {
    const x = tile % columns
    const y = Math.floor(tile / columns)
    const destinations: Record<string, number | false> = {
      ArrowUp: y > 0 && tile - columns,
      ArrowDown: y < rows - 1 && tile + columns,
      ArrowLeft: x > 0 && tile - 1,
      ArrowRight: x < columns - 1 && tile + 1,
      Home: tile - x,
      End: tile - x + columns - 1,
    }
    const next = destinations[event.key]
    if (next === undefined) return
    event.preventDefault()
    if (next !== false) grid.current?.querySelectorAll('button')[next].focus()
  }

  function toggle(tile: number) {
    if (tile === camp || tile === flag) return
    const next = new Set(trees)
    if (trees.has(tile)) next.delete(tile)
    else next.add(tile)
    setTrees(next)
    setResult(undefined)
  }

  return (
    <div className="trail-lab">
      <div className="trail-caption">
        <p>Tap a tile to plant or clear trees between camp and the flag.</p>
        <button
          aria-label="Reset map"
          title="Reset map"
          onClick={() => {
            setTrees(initialTrees)
            setResult(undefined)
          }}
        >
          <RotateCcw size={18} aria-hidden="true" />
        </button>
      </div>
      <div
        className="trail-map"
        role="grid"
        ref={grid}
        aria-label="Trail map. Move with arrow keys and toggle trees with Space."
      >
        <svg
          className="trail-contours"
          aria-hidden="true"
          viewBox="0 0 500 300"
          preserveAspectRatio="none"
          fill="none"
        >
          {[0, 1, 2, 3, 4].map((n) => (
            <path
              key={n}
              transform={`translate(${n * 13} ${n * 13})`}
              d="M-85 170Q20 160 3 73T118 21Q157 22 147-82M240 330Q203 194 303 215T422 143Q425 93 518 138"
            />
          ))}
        </svg>
        {complete && result.path.length > 0 && (
          <svg
            className="trail-path"
            viewBox="0 0 500 300"
            aria-hidden="true"
            preserveAspectRatio="none"
            fill="none"
            strokeLinejoin="round"
          >
            {['#173e49', '#ffc44f'].map((stroke, i) => (
              <polyline
                key={i}
                stroke={stroke}
                strokeWidth={i ? 6 : 10}
                points={result.path
                  .map((n) => [25 + 50 * (n % columns), 25 + 50 * Math.floor(n / columns)].join(','))
                  .join(' ')}
              />
            ))}
          </svg>
        )}
        {Array.from({ length: rows }, (_, row) => (
          <div key={row} role="row">
            {Array.from({ length: columns }, (_, column) => {
              const tile = row * columns + column
              const fixed = tile === camp || tile === flag
              const step = complete ? result.path.indexOf(tile) : -1
              return (
                <div role="gridcell" key={tile}>
                  <button
                    tabIndex={focus === tile ? 0 : -1}
                    aria-label={`${tile === camp ? 'Camp' : tile === flag ? 'Flag' : 'Tree'} at row ${row + 1}, column ${column + 1}`}
                    aria-pressed={fixed ? undefined : trees.has(tile)}
                    aria-disabled={fixed}
                    aria-description={step > 0 ? `Trail step ${step}` : undefined}
                    data-visited={step < 0 && explored.includes(tile)}
                    onFocus={() => setFocus(tile)}
                    onKeyDown={(e) => move(e, tile)}
                    onClick={() => toggle(tile)}
                  >
                    <Marker tile={tile} tree={trees.has(tile)} />
                  </button>
                </div>
              )
            })}
          </div>
        ))}
      </div>
      <div className="trail-tools">
        <div role="group" aria-label="Search method">
          {methods.map((name) => (
            <button
              key={name}
              aria-pressed={method === name}
              onClick={() => {
                if (method !== name) {
                  setMethod(name)
                  setResult(undefined)
                }
              }}
            >
              {name}
            </button>
          ))}
        </div>
        <button
          className="pill"
          onClick={() => {
            setShown(0)
            setResult(search(trees, method))
          }}
        >
          <Route size={19} aria-hidden="true" />
          Find trail
        </button>
      </div>
      <p className="trail-status" role="status">
        {!result
          ? 'Camp → Flag'
          : !complete
            ? 'Exploring…'
            : result.path.length
              ? `${result.path.length - 1} steps · ${shown} tiles explored`
              : 'Trail blocked. Clear some trees.'}
      </p>
      <p className="trail-note">
        {method === 'Breadth-first'
          ? 'Breadth-first search (BFS) checks nearby tiles first to find the shortest trail.'
          : 'Depth-first search (DFS) follows one branch at a time. It can miss a shortcut.'}
      </p>
    </div>
  )
}
