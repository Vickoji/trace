import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Pause, Play, Star, Timer } from 'lucide-react'
import { createShower, drawShower, duration, updateShower, type Shower } from './shower'
import type { SkySound } from './sound'

// Time runs from left to right. The plane's position at each catch gives the
// note its pitch. Sample long runs evenly so there's still room to add stars.
export function flightPath(round: Shower) {
  const hits = round.stars.filter((star) => star.caughtAt)
  const count = Math.min(hits.length, 12)
  return Array.from({ length: count }, (_, i) => {
    const star = hits[count === 1 ? 0 : Math.round((i * (hits.length - 1)) / (count - 1))]
    return { x: star.arrival / (duration + 1), y: star.x }
  })
}

type GameProps = {
  sound: SkySound
  end: (round: Shower) => void
  exit: () => void
  audioControl: React.ReactNode
}

export function Game({ sound, end, exit, audioControl }: GameProps) {
  const [round] = useState(createShower)
  const [paused, setPaused] = useState(false)
  const [seconds, setSeconds] = useState(duration)
  const [points, setPoints] = useState(0)
  const canvas = useRef<HTMLCanvasElement>(null)
  const target = useRef(0.5)
  const finish = useEffectEvent(end)

  useEffect(() => {
    const area = canvas.current!
    if (!paused) area.focus()
    const arrows = new Set<string>()
    function key(event: KeyboardEvent) {
      const k = event.key.toLowerCase()
      if (k === 'escape' || k === 'p') {
        if (event.type === 'keydown' && !event.repeat) setPaused((value) => !value)
      } else if (!paused && ['arrowleft', 'arrowright', 'a', 'd'].includes(k)) {
        event.preventDefault()
        if (event.type === 'keyup') arrows.delete(k)
        else arrows.add(k)
      }
    }
    const pause = () => setPaused(true)
    const visibility = () => {
      if (document.hidden) pause()
    }
    window.addEventListener('keydown', key)
    window.addEventListener('keyup', key)
    window.addEventListener('blur', pause)
    document.addEventListener('visibilitychange', visibility)
    const ctx = area.getContext('2d')!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let w = 0,
      h = 0
    function size() {
      w = area.clientWidth
      h = area.clientHeight
      const scale = Math.min(devicePixelRatio, 2)
      area.width = w * scale
      area.height = h * scale
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      drawShower(ctx, round, w, h, reduced.matches)
    }
    size()
    const observer = new ResizeObserver(size)
    observer.observe(area)
    let last = performance.now()
    let frame = 0
    function tick(time: number) {
      let delta = Math.min(0.15, (time - last) / 1000)
      last = time
      const score = round.score
      const remaining = Math.ceil(duration - round.elapsed)
      const left = arrows.has('arrowleft') || arrows.has('a')
      const right = arrows.has('arrowright') || arrows.has('d')
      while (delta > 0) {
        const dt = Math.min(1 / 60, delta)
        if (left !== right)
          target.current = Math.min(1, Math.max(0, target.current + (left ? -1 : 1) * dt * 1.15))
        updateShower(round, dt, target.current, w, h)
        delta -= dt
      }
      if (score !== round.score) {
        setPoints(round.score)
        sound.catchStar(round.score - score === 3)
      }
      if (Math.ceil(duration - round.elapsed) !== remaining)
        setSeconds(Math.ceil(duration - round.elapsed))
      drawShower(ctx, round, w, h, reduced.matches)
      if (round.elapsed < duration) frame = requestAnimationFrame(tick)
      else {
        sound.finish()
        finish(round)
      }
    }
    if (!paused) frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('keydown', key)
      window.removeEventListener('keyup', key)
      window.removeEventListener('blur', pause)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [paused, round, sound])

  function steer(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!paused) target.current = Math.min(1, Math.max(0, e.clientX / e.currentTarget.clientWidth))
  }
  return (
    <div className="arena">
      <canvas
        ref={canvas}
        tabIndex={-1}
        aria-label="Steer with left and right arrows, or drag to catch stars. Press P to pause."
        onPointerDown={steer}
        onPointerMove={steer}
      />
      <div className="hud" inert={paused}>
        <span>
          <Star fill="currentColor" />
          {points}
        </span>
        <time>
          <Timer />
          {seconds}s
        </time>
        {audioControl}
        <button onClick={() => setPaused(true)} aria-label="Pause game">
          <Pause fill="currentColor" />
        </button>
      </div>
      <div className="hint">Drag or use ← → to steer</div>
      {paused && (
        <div className="veil">
          <section className="card" aria-labelledby="paused">
            <h1 id="paused">Paused</h1>
            <p>Catch gold stars for 1 point and blue stars for 3.</p>
            <div className="actions">
              <button autoFocus className="primary" onClick={() => setPaused(false)}>
                <Play fill="currentColor" />
                Resume
              </button>
              <button onClick={exit}>End game</button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
