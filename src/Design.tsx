import { useEffect, useRef } from 'react'
import { useReducedMotion } from './preference'
import { rainShower } from './rain'

export function Sun({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 40" className={className}>
      {Array.from({ length: 6 }, (_, i) => (
        <path
          key={i}
          d="M20 1v38"
          stroke="currentColor"
          strokeWidth="5.2"
          transform={`rotate(${i * 30} 20 20)`}
        />
      ))}
    </svg>
  )
}

export function Label({ children }: { children: string }) {
  return (
    <p className="chapter flex items-center gap-3">
      <Sun className="w-5" />
      {children}
    </p>
  )
}

// A single folded sheet flies across the page when released.
export function Plane({ onPlay }: { onPlay?: () => void }) {
  const plane = useRef<HTMLButtonElement>(null)
  const reduced = useReducedMotion()
  function launch() {
    const el = plane.current
    if (!el || el.getAnimations().length) return
    el.animate(
      reduced
        ? [{ opacity: 0.4 }, { opacity: 1 }]
        : [
            { transform: 'none' },
            { transform: 'translate(55vw, -32vh) rotate(-15deg)', offset: 0.45, opacity: 1 },
            { transform: 'translate(55vw, -32vh)', opacity: 0, offset: 0.46 },
            { transform: 'translate(-56vw, 10vh) rotate(10deg)', opacity: 0, offset: 0.47 },
            { transform: 'translate(-38vw, 9vh) rotate(12deg)', opacity: 1, offset: 0.55 },
            { transform: 'none' },
          ],
      { duration: reduced ? 360 : 1950, easing: 'ease-in-out' },
    )
  }
  return (
    <div className="flight">
      <svg className="trail" aria-hidden="true" viewBox="0 0 240 120" fill="none">
        <path
          d="M4 96C65 114 143 73 116 49C88 25 69 123 171 67C183 60 199 47 210 36"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeDasharray="6 7"
        />
      </svg>
      <button
        className="plane"
        ref={plane}
        onClick={onPlay ?? launch}
        aria-label={onPlay ? 'Fly over the coast' : 'Launch paper airplane'}
      >
        <svg
          viewBox="0 0 92 76"
          fill="#fffef5"
          stroke="currentColor"
          strokeLinejoin="round"
          strokeWidth="2.6"
          aria-hidden="true"
        >
          <path d="M4 29 87 5 52 69 36 48 20 57 24 38Z" />
          <path d="M24 38 87 5 33 44 20 57Z" fill="#91b4c9" />
          <path d="m36 48-3-4 54-39" />
        </svg>
      </button>
    </div>
  )
}

// Draw light drifting leaves by day, luminous specks at night. Sleep offscreen.
export function Breeze({ night = false }: { night?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const reduced = useReducedMotion()
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    const area = canvas?.parentElement
    if (!canvas || !ctx || !area) return
    if (reduced) {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      return
    }
    let width = 0,
      height = 0,
      frame = 0,
      previous = 0,
      time = 0
    let x = -1000,
      y = -1000,
      visible = false
    const flakes = Array.from({ length: night ? 58 : 17 }, (_, i) => ({
      phase: Math.random(),
      level: Math.random(),
      size: 0.32 + Math.random() * 0.88,
      dx: 0,
      dy: 0,
      color: ['#4e8131', '#91ac38', '#fcdd6e', '#fffce4'][i % 4],
    }))
    function resize() {
      const ratio = Math.min(devicePixelRatio, 1.6)
      width = area!.clientWidth
      height = area!.clientHeight
      canvas!.width = width * ratio
      canvas!.height = height * ratio
      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0)
    }
    function pointer(event: PointerEvent) {
      const rect = canvas!.getBoundingClientRect()
      x = event.clientX - rect.left
      y = event.clientY - rect.top
    }
    let rain: ReturnType<typeof rainShower> | undefined
    const draw = (now: number) => {
      const dt = Math.min((now - previous) / 1000, 0.05)
      previous = now
      time += dt
      ctx.clearRect(0, 0, width, height)
      if (document.documentElement.dataset.rain) {
        rain ??= rainShower()
        rain(ctx, width, height, time)
      } else drift(dt)
      frame = requestAnimationFrame(draw)
    }
    const drift = (dt: number) => {
      for (const f of flakes) {
        const angle = time * f.size + 100 * f.phase
        const px = night
          ? width * f.phase + 32 * Math.sin(angle * 0.4)
          : ((f.phase + time * f.size * 0.052) % 1) * (width + 100) - 50
        const py =
          height * (night ? 0.24 + 0.73 * f.level : 0.56 + 0.45 * f.level) + 55 * Math.sin(angle)
        const force = Math.max(0, 1 - Math.hypot(px - x, py - y) / 170)
        f.dx += ((px - x) * force - f.dx) * dt * 4
        f.dy += ((py - y) * force - f.dy) * dt * 4
        ctx.save()
        ctx.translate(px + f.dx, py + f.dy)
        if (night) {
          ctx.globalAlpha = 0.45 + 0.4 * Math.sin(angle)
          ctx.fillStyle = '#fff9b4'
          ctx.shadowColor = '#ffe947'
          ctx.shadowBlur = 12
          ctx.beginPath()
          ctx.arc(0, 0, 2.25 * f.size, 0, Math.PI * 2)
        } else {
          ctx.rotate(-0.5 + 0.8 * Math.sin(angle))
          ctx.scale(f.size, f.size * Math.cos(angle * 1.6))
          ctx.globalAlpha = 0.8
          ctx.fillStyle = f.color
          ctx.beginPath()
          ctx.moveTo(-10, 0)
          ctx.quadraticCurveTo(0, -5, 10, 0)
          ctx.quadraticCurveTo(-3, 3, -10, 0)
        }
        ctx.fill()
        ctx.restore()
      }
    }
    const update = () => {
      cancelAnimationFrame(frame)
      if (visible && !document.hidden) frame = requestAnimationFrame(draw)
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })
    observer.observe(area)
    const size = new ResizeObserver(resize)
    size.observe(area)
    area.addEventListener('pointermove', pointer)
    document.addEventListener('visibilitychange', update)
    return () => {
      size.disconnect()
      observer.disconnect()
      cancelAnimationFrame(frame)
      area.removeEventListener('pointermove', pointer)
      document.removeEventListener('visibilitychange', update)
    }
  }, [night, reduced])
  return (
    <canvas ref={ref} aria-hidden="true" className="absolute inset-0 pointer-events-none size-full" />
  )
}
