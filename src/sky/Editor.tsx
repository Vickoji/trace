import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Check, Download, Link, Music2, Redo2, Square, Trash2, Undo2 } from 'lucide-react'
import { drawStars, saveSky, skyLink, type Point } from './constellation'
import type { SkySound } from './sound'

export type Drawing = { points: Point[]; title: string }
type Props = {
  initial: Drawing
  remember: (drawing: Drawing) => void
  sound: SkySound
  audible: boolean
  enable: () => Promise<boolean>
}
export function Editor({ initial, remember, sound, audible, enable }: Props) {
  // Even a shared or resumed drawing can be taken apart one star at a time.
  const [frames, setFrames] = useState(() =>
    Array.from({ length: initial.points.length + 1 }, (_, i) => initial.points.slice(0, i)),
  )
  const [index, setIndex] = useState(initial.points.length)
  const points = frames[index]
  const [title, setTitle] = useState(initial.title)
  const [cursor, setCursor] = useState<Point>()
  const [active, setActive] = useState(-1)
  const [copied, setCopied] = useState(false)
  const [fallback, setFallback] = useState('')
  const [error, setError] = useState('')
  const board = useRef<HTMLCanvasElement>(null)
  const empty = !points.length
  const full = points.length >= 36

  useEffect(() => {
    const canvas = board.current!
    const ctx = canvas.getContext('2d')!
    function paint() {
      const w = canvas.clientWidth,
        h = canvas.clientHeight
      const dpr = Math.min(devicePixelRatio, 2)
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.scale(dpr, dpr)
      drawStars(ctx, points, w, h, active)
      if (cursor) {
        ctx.beginPath()
        ctx.arc(w * cursor.x, h * cursor.y, 9, 0, Math.PI * 2)
        ctx.strokeStyle = '#fff4c0'
        ctx.lineWidth = 1.5
        ctx.stroke()
      }
    }
    paint()
    const observer = new ResizeObserver(paint)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [active, cursor, points])

  useEffect(() => {
    if (!audible || active >= points.length) {
      setActive(-1)
      return
    }
    if (active < 0) return
    sound.note(points[active].y)
    const id = window.setTimeout(() => setActive(active + 1), 375)
    return () => clearTimeout(id)
  }, [active, audible, points, sound])

  function changed(next: Drawing) {
    if (next.points !== points) setActive(-1)
    if (next.points.length) remember(next)
    setCopied(false)
    setFallback('')
    setError('')
  }
  function edit(next: Point[]) {
    // Drop any redo branch and keep the last 36 edits, including Clear.
    const recent = frames.slice(Math.max(0, index - 35), index + 1)
    setFrames([...recent, next])
    setIndex(recent.length)
    changed({ points: next, title })
  }
  function step(direction: -1 | 1) {
    const next = index + direction
    if (!frames[next]) return
    setIndex(next)
    changed({ points: frames[next], title })
  }
  const shortcut = useEffectEvent((event: KeyboardEvent) => {
    if (
      event.target instanceof HTMLInputElement ||
      event.isComposing ||
      event.altKey ||
      !(event.ctrlKey || event.metaKey)
    )
      return
    const key = event.key.toLowerCase()
    if (key !== 'z' && key !== 'y') return
    event.preventDefault()
    step(key === 'y' || event.shiftKey ? 1 : -1)
  })
  useEffect(() => {
    document.addEventListener('keydown', shortcut)
    return () => document.removeEventListener('keydown', shortcut)
  }, [])
  function add(point: Point) {
    if (full) return
    edit([...points, point])
    sound.note(point.y)
  }
  function key(event: React.KeyboardEvent) {
    const { x, y } = cursor ?? { x: 0.5, y: 0.5 }
    const clamp = (n: number) => Math.min(0.96, Math.max(0.04, n))
    switch (event.key) {
      case 'ArrowUp':
        setCursor({ x, y: clamp(y - 0.08) })
        break
      case 'ArrowDown':
        setCursor({ x, y: clamp(y + 0.08) })
        break
      case 'ArrowRight':
        setCursor({ x: clamp(x + 0.04), y })
        break
      case 'ArrowLeft':
        setCursor({ x: clamp(x - 0.04), y })
        break
      case ' ':
      case 'Enter':
        if (!event.repeat) add({ x, y })
        break
      default:
        return
    }
    event.preventDefault()
  }
  async function share() {
    const url = skyLink(points, title)
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
    } catch {
      setFallback(url)
    }
  }
  return (
    <section className="editor">
      <div>
        <h1>Draw your sky</h1>
        <p id="instructions">Tap to add stars. Higher stars play higher notes.</p>
        <div className="board">
          <canvas
            aria-label="Constellation canvas. Use arrow keys to aim and Space to add stars."
            role="application"
            tabIndex={0}
            ref={board}
            onFocus={(e) => {
              if (e.currentTarget.matches(':focus-visible')) setCursor({ x: 0.5, y: 0.5 })
            }}
            onBlur={() => setCursor(undefined)}
            onKeyDown={key}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect()
              setCursor(undefined)
              add({ x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height })
            }}
          />
          {empty && !cursor && <span>Place your first star</span>}
        </div>
        <div className="edits">
          <span role="status">{full ? 'Sky full' : points.length + ' / 36 stars'}</span>
          <button aria-keyshortcuts="Control+z Meta+z" disabled={index === 0} onClick={() => step(-1)}>
            <Undo2 /> Undo
          </button>
          <button
            aria-keyshortcuts="Control+Shift+z Meta+Shift+z Control+y"
            disabled={index === frames.length - 1}
            onClick={() => step(1)}
          >
            <Redo2 /> Redo
          </button>
          <button disabled={empty} onClick={() => edit([])}>
            <Trash2 /> Clear
          </button>
        </div>
      </div>
      <div className="instruments">
        <label>
          Constellation name
          <input
            maxLength={30}
            placeholder="My constellation"
            value={title}
            onChange={(e) => {
              setTitle(e.currentTarget.value)
              changed({ points, title: e.currentTarget.value })
            }}
          />
        </label>
        <button
          className="primary"
          disabled={empty}
          onClick={async () => {
            if (active >= 0) setActive(-1)
            else if (audible || (await enable())) setActive(0)
          }}
        >
          {active < 0 ? (
            <>
              <Music2 /> Play melody
            </>
          ) : (
            <>
              <Square fill="currentColor" /> Stop melody
            </>
          )}
        </button>
        <button
          disabled={empty}
          onClick={() =>
            saveSky(points, title).catch(() => setError('Could not save. Try copying a link instead.'))
          }
        >
          <Download /> Save PNG
        </button>
        <button disabled={empty} onClick={share}>
          {copied ? (
            <>
              <Check /> Link copied
            </>
          ) : (
            <>
              <Link /> Copy link
            </>
          )}
        </button>
        {fallback && (
          <label>
            Copy this link
            <input readOnly value={fallback} onFocus={(e) => e.target.select()} />
          </label>
        )}
        {error && <p role="alert">{error}</p>}
      </div>
    </section>
  )
}
