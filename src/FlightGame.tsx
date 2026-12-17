import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Circle, Pause, Play, RotateCcw, Trophy, X, Zap } from 'lucide-react'
import { useTravel } from './travel'
import { useReducedMotion } from './preference'
import { createFlight, drawFlight, duration, total, updateFlight } from './flight'

import './flight-effects.css'

function Instructions() {
  return (
    <div className="flight-brief">
      <strong>
        <Zap size={18} fill="currentColor" /> How to play
      </strong>
      <p>
        <span className="keyboard-tip">Hold Space or click and hold to climb. </span>
        <span className="touch-tip">Press and hold to climb. </span>
        Release to glide.
      </p>
      <p>
        Fly through {total} rings in {duration} seconds.
      </p>
    </div>
  )
}

function previousBest() {
  try {
    return Number(localStorage.getItem('trace.flight.best')) || 0
  } catch {
    return 0
  }
}

export default function FlightGame({ artwork, onExit }: { artwork: string; onExit: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const surface = useRef<HTMLCanvasElement>(null)
  const sky = useRef<HTMLImageElement>(null)
  const run = useRef(createFlight())
  const held = useRef(false)
  const { collect } = useTravel()
  const [mode, setMode] = useState<'ready' | 'flying' | 'paused' | 'landed'>('ready')
  const [score, setScore] = useState(0)
  const [seconds, setSeconds] = useState(duration)
  const [best, setBest] = useState(previousBest)
  const reduced = useReducedMotion()
  useLayoutEffect(() => {
    const panel = ref.current!
    panel.showModal()
    function suspend() {
      held.current = false
      setMode((current) => (current === 'flying' ? 'paused' : current))
    }
    window.addEventListener('blur', suspend)
    document.addEventListener('visibilitychange', suspend)
    return () => {
      window.removeEventListener('blur', suspend)
      document.removeEventListener('visibilitychange', suspend)
      panel.close()
    }
  }, [])
  useEffect(() => {
    const canvas = surface.current!
    const ctx = canvas.getContext('2d')!
    const game = run.current
    let frame = 0,
      last = 0
    let w = 0,
      h = 0
    function render(idleTime = 0) {
      drawFlight(ctx, game, w, h, reduced, idleTime)
      if (sky.current && !reduced) sky.current.style.translate = `${(-11 * game.time) / duration}% 0`
    }
    function resize() {
      const ratio = Math.min(2, devicePixelRatio)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * ratio
      canvas.height = h * ratio
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      render()
    }
    const size = new ResizeObserver(resize)
    size.observe(canvas)
    resize()
    function tick(now: number) {
      let delta = last ? Math.min((now - last) / 1000, 0.25) : 0
      last = now
      const before = game.score
      const remaining = Math.ceil(duration - game.time)
      while (delta > 0) {
        const step = Math.min(delta, 1 / 90)
        updateFlight(game, step, held.current)
        delta -= step
      }
      if (before !== game.score) setScore(game.score)
      const clock = Math.max(0, Math.ceil(duration - game.time))
      if (remaining !== clock) setSeconds(clock)
      render()
      if (clock > 0) frame = requestAnimationFrame(tick)
      else {
        held.current = false
        const record = Math.max(previousBest(), game.score)
        try {
          localStorage.setItem('trace.flight.best', String(record))
        } catch {
          /* Session only */
        }
        setBest((old) => Math.max(old, record))
        setMode('landed')
      }
    }
    if (mode === 'ready' || mode === 'flying') canvas.focus({ preventScroll: true })
    else ref.current?.querySelector<HTMLButtonElement>('.game-overlay button')?.focus()
    function hover(now: number) {
      if (now - last > 32) {
        render(now / 1000)
        last = now
      }
      frame = requestAnimationFrame(hover)
    }
    if (mode === 'ready' && !reduced) frame = requestAnimationFrame(hover)
    if (mode === 'flying') frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      size.disconnect()
    }
  }, [mode, reduced])

  function lift() {
    if (mode === 'ready') {
      setMode('flying')
      collect('flight')
    }
    held.current = true
  }
  function pause() {
    held.current = false
    setMode('paused')
  }
  function restart() {
    run.current = createFlight()
    setScore(0)
    setSeconds(duration)
    setMode('ready')
  }
  const covered = mode === 'paused' || mode === 'landed'
  return (
    <dialog ref={ref} className="game" aria-label="Paper flight" data-lenis-prevent onCancel={onExit}>
      <img className="game-sky" src={artwork} alt="" ref={sky} />
      <canvas
        ref={surface}
        className="runway"
        inert={covered}
        tabIndex={0}
        aria-label="Hold Space or press and hold here to climb. Release to glide."
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return
          event.currentTarget.focus()
          event.currentTarget.setPointerCapture(event.pointerId)
          lift()
        }}
        onLostPointerCapture={() => {
          held.current = false
        }}
        onKeyDown={(event) => {
          if (event.code === 'Space' || event.code === 'ArrowUp') {
            event.preventDefault()
            lift()
          }
          if (event.code === 'KeyP' && mode === 'flying') pause()
        }}
        onKeyUp={(event) => {
          if (event.code === 'Space' || event.code === 'ArrowUp') held.current = false
        }}
        onBlur={() => {
          held.current = false
        }}
        onContextMenu={(event) => event.preventDefault()}
      />
      <div className="flight-hud" inert={covered}>
        <div className="flight-stats">
          <span>
            <Circle aria-label="Rings" size={18} strokeWidth={4} />
            <span data-score>
              {score} / {total}
            </span>
          </span>
          <time>{seconds}s</time>
        </div>
        {mode === 'flying' && (
          <button aria-label="Pause flight" onClick={pause}>
            <Pause size={20} />
          </button>
        )}
        <button aria-label="Close flight" onClick={onExit}>
          <X size={22} />
        </button>
      </div>
      {mode === 'ready' && <Instructions />}
      {mode === 'flying' && seconds > duration - 3 && (
        <div className="flight-help">
          <span className="keyboard-tip">Hold Space to climb. Release to glide.</span>
          <span className="touch-tip">Hold to climb. Release to glide.</span>
        </div>
      )}
      {covered && (
        <div className="game-overlay">
          {mode === 'landed' ? (
            <>
              <Trophy aria-hidden="true" />
              <h3>Safe landing!</h3>
              <p role="status">
                {score} of {total} rings · Best {best}
              </p>
              <button className="pill" onClick={restart}>
                Fly again <RotateCcw />
              </button>
            </>
          ) : (
            <>
              <h3>Flight paused</h3>
              <Instructions />
              <button className="pill" onClick={() => setMode('flying')}>
                Resume <Play />
              </button>
            </>
          )}
          <button className="flight-back" onClick={onExit}>
            Return to portfolio
          </button>
        </div>
      )}
    </dialog>
  )
}
