// Coordinates are fractions of the flight area, so resizing never resets a run.
export const duration = 30
const altitudes = [0.68, 0.45, 0.32, 0.54, 0.73, 0.48, 0.3, 0.62, 0.43, 0.66, 0.34, 0.51]
export const total = altitudes.length
const planeX = 0.23
const speed = 0.225

export function createFlight() {
  return {
    time: 0,
    y: 0.41,
    velocity: 0,
    score: 0,
    trail: [] as { time: number; y: number }[],
    gates: altitudes.map((y, index) => ({ y, arrival: 3 + index * 2.35, collected: 0 })),
  }
}
export type Flight = ReturnType<typeof createFlight>

export function updateFlight(run: Flight, elapsed: number, climbing: boolean) {
  // Accelerate gently towards a terminal climb or glide speed.
  const target = climbing ? -0.42 : 0.265
  run.velocity += (target - run.velocity) * (1 - Math.exp(-elapsed * 7))
  run.y = Math.max(0.08, Math.min(0.92, run.y + run.velocity * elapsed))
  if (run.y === 0.08 || run.y === 0.92) run.velocity = 0
  run.time += elapsed
  for (const gate of run.gates) {
    if (
      !gate.collected &&
      Math.abs(run.time - gate.arrival) < 0.15 &&
      Math.abs(run.y - gate.y) < 0.092
    ) {
      gate.collected = run.time
      run.score++
    }
  }
  if (!run.trail.length || run.time - run.trail[run.trail.length - 1].time >= 0.018)
    run.trail.push({ time: run.time, y: run.y })
  while (run.trail.length && run.trail[0].time < run.time - 1.2) run.trail.shift()
}

export function drawFlight(
  context: CanvasRenderingContext2D,
  run: Flight,
  w: number,
  h: number,
  reduced: boolean,
) {
  const c = context
  // Keep the plane clear of the score and timer even on landscape phones.
  const top = Math.max(58, h * 0.11)
  const height = h - top - Math.max(40, h * 0.11)
  const px = w * planeX
  const py = top + run.y * height
  const radius = Math.max(24, Math.min(height * 0.088, w * 0.095, 70))
  c.clearRect(0, 0, w, h)
  c.save()
  c.lineJoin = 'round'
  c.lineCap = 'round'
  if (!reduced) {
    // Each sample drifts at the same speed as the rings.
    c.beginPath()
    for (const pos of run.trail) c.lineTo(px - (run.time - pos.time) * speed * w, top + pos.y * height)
    c.strokeStyle = '#fffdf2cd'
    c.lineWidth = 2.6
    c.setLineDash([6, 9])
    c.stroke()
    c.setLineDash([])
    for (let i = 1; i <= 18; i++) {
      const x = w * (1.1 - ((i * 0.77 + run.time * (0.28 + 0.04 * (i % 4))) % 1.2))
      const y = h * ((i * 0.38) % 1)
      c.fillStyle = '#fffefa70'
      c.fillRect(x, y, 16 + i, 1.3)
    }
  }

  for (const gate of run.gates) {
    const x = px + (gate.arrival - run.time) * w * speed
    if (x < -radius * 2 || x > w + radius * 2) continue
    const y = top + gate.y * height
    c.save()
    c.translate(x, y)
    if (gate.collected) {
      const t = (run.time - gate.collected) / 0.65
      if (t < 1 && !reduced) {
        c.globalAlpha = 1 - t
        for (let i = 0; i < 12; i++) {
          c.rotate(Math.PI / 6)
          c.fillStyle = i % 2 ? '#fff6d4' : '#ffb332'
          c.fillRect(radius * (0.6 + 1.4 * t), 0, 10, 4)
        }
      }
    } else {
      c.beginPath()
      c.ellipse(0, 0, radius * 0.72, radius, 0, 0, 2 * Math.PI)
      c.lineWidth = Math.max(8, radius * 0.24)
      c.strokeStyle = '#663b11'
      c.stroke()
      c.lineWidth -= 2.8
      c.strokeStyle = '#ffb428'
      c.stroke()
      c.lineWidth *= 0.45
      c.strokeStyle = '#fff4aa'
      c.stroke()
      c.translate(radius * 0.52, -radius * 0.71)
      c.fillStyle = '#fffef4'
      c.beginPath()
      for (let i = 0; i < 4; i++) {
        c.lineTo(0, -radius * 0.34)
        c.lineTo(radius * 0.06, -radius * 0.06)
        c.rotate(Math.PI / 2)
      }
      c.fill()
    }
    c.restore()
  }

  c.translate(px, py)
  c.rotate(run.velocity * 1.18)
  const scale = Math.min(1.25, Math.max(0.55, Math.min(w / 710, h / 580)))
  c.scale(scale, scale)
  c.lineWidth = 2.6
  c.strokeStyle = '#102b41'
  for (const [path, color] of paper) {
    c.fillStyle = color
    c.fill(path)
    c.stroke(path)
  }
  c.restore()
}

// The folded edges stay crisp at any pixel ratio.
const paper: [Path2D, string][] = [
  [new Path2D('M-45 -25 L52 -3 L-34 7 L-39 24 L-19 12 L-4 26 L52 -3 L-18 -3 Z'), '#fffdf2'],
  [new Path2D('M-39 24 L-33 -3 L52 -3 L-24 7 Z'), '#86b7dc'],
  [new Path2D('M-24 7 L52 -3 L-4 26 Z'), '#fffdf2'],
  [new Path2D('M-45 -25 L52 -3 L-33 -3 Z'), '#fffdf2'],
]
