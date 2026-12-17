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

// A folded jet with swept wings, a compass star and a trailing scarf.
const ink = '#101d39'
const paper: [Path2D, string, number][] = [
  [new Path2D('M-17 0 -43 -39 -15 -34 61 -4 Z'), '#fffdf4', 3],
  [new Path2D('M-43 -39 -29 -36 -13 -9 -20 -6Z'), '#ee382f', 0],
  [new Path2D('M-30 -30 14 -11 3 -10Z'), '#72cbe9', 0],
  [new Path2D('M-46 -14 61 -4 -17 16 -38 6Z'), '#38538e', 3],
  [new Path2D('M-46 -14 61 -4 -32 -2Z'), '#ccf4ff', 2.8],
  [new Path2D('M-28 -2 61 -4 -29 31 -51 26Z'), '#fffdf4', 3],
  [new Path2D('M-26 0 14 -1 -34 11Z'), '#97d5ef', 0],
  [new Path2D('M-51 26 -45 18 -24 22 61 -4 -29 31Z'), '#ee382f', 0],
  [new Path2D('M-28 -2 61 -4 -29 31 -51 26Z'), '', 3],
  [new Path2D('M-15 1 -12 9 -3 10 -12 13 -14 21 -17 14 -26 12 -18 9Z'), '#ffcc3e', 1.8],
]

function drawJet(c: CanvasRenderingContext2D, phase: number) {
  // The scarf unfurls from the tail, with the widest ripples at its loose end.
  c.save()
  c.translate(-31, -3)
  c.fillStyle = '#ff4135'
  c.strokeStyle = ink
  c.lineWidth = 2.6
  c.beginPath()
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 24; i++) {
      const t = side < 0 ? i / 24 : 1 - i / 24
      const sway = Math.sin(phase - t * 8) * (t * 8 + 2)
      c.lineTo(-79 * t, -10 * t + sway + (7 - t * 3) * side)
    }
    if (side < 0) c.lineTo(-68, -9 + Math.sin(phase - 6.9) * 9)
  }
  c.closePath()
  c.fill()
  c.stroke()
  c.restore()
  for (const [path, color, thickness] of paper) {
    if (color) {
      c.fillStyle = color
      c.fill(path)
    }
    if (thickness) {
      c.lineWidth = thickness
      c.strokeStyle = ink
      c.stroke(path)
    }
  }
}

function drawBurst(c: CanvasRenderingContext2D, t: number, radius: number) {
  c.globalAlpha = Math.min(1, (1 - t) * 2)
  c.save()
  for (let i = 0; i < 16; i++) {
    c.rotate(Math.PI / 8)
    const distance = radius * (0.6 + Math.sqrt(t) * 1.2)
    c.fillStyle = i % 2 ? '#fffbe0' : '#ffbe23'
    c.beginPath()
    c.moveTo(distance, -3)
    c.lineTo(distance + radius * (i % 2 ? 0.42 : 0.88), 0)
    c.lineTo(distance, 3)
    c.fill()
  }
  c.restore()
  c.translate(0, -radius * (1.14 + t))
  c.rotate(-0.12)
  c.transform(1, 0, -0.18, 1, 0, 0)
  c.font = `1000 ${Math.max(30, radius * 0.8)}px DM, sans-serif`
  c.textAlign = 'center'
  c.lineWidth = 7
  c.strokeStyle = ink
  c.strokeText('+1!', 0, 0)
  c.fillStyle = '#ffe665'
  c.fillText('+1!', 0, 0)
}

export function drawFlight(
  context: CanvasRenderingContext2D,
  run: Flight,
  w: number,
  h: number,
  reduced: boolean,
  idleTime = 0,
) {
  const c = context
  // Keep the plane clear of the score and timer even on landscape phones.
  const top = Math.max(58, h * 0.11)
  const height = h - top - Math.max(40, h * 0.11)
  const px = w * planeX
  const py = top + run.y * height + Math.sin(idleTime * 2.4) * 4
  const radius = Math.max(24, Math.min(height * 0.088, w * 0.095, 70))
  c.clearRect(0, 0, w, h)
  c.save()
  c.lineJoin = 'round'
  c.lineCap = 'round'
  if (!reduced) {
    // Each sample drifts at the same speed as the rings.
    c.beginPath()
    for (const pos of run.trail) c.lineTo(px - (run.time - pos.time) * speed * w, top + pos.y * height)
    c.strokeStyle = '#4ddfff88'
    c.lineWidth = 9
    c.stroke()
    c.strokeStyle = '#fffef8e0'
    c.lineWidth = 3
    c.stroke()
    if (run.time > 0) {
      // Taper the speed lines and cluster them at the edges of the frame.
      for (let i = 1; i <= 28; i++) {
        const x = w * (1.2 - ((i * 0.77 + run.time * (0.56 + 0.09 * (i % 4))) % 1.3))
        const y = h * (i % 2 ? 1 - ((i * 0.38) % 0.32) : (i * 0.13) % 0.32)
        const length = w * (0.03 + (i % 5) * 0.03)
        c.fillStyle = i % 3 ? '#fffdfa9c' : '#83e8ff70'
        c.beginPath()
        c.moveTo(x, y)
        c.lineTo(x + length, y - 1.4)
        c.lineTo(x + length, y + 1.4)
        c.fill()
      }
    }
  }

  for (const gate of run.gates) {
    const x = px + (gate.arrival - run.time) * w * speed
    if (x < -radius * 2 || x > w + radius * 2) continue
    const y = top + gate.y * height
    c.save()
    c.translate(x, y)
    if (gate.collected) {
      const t = (run.time - gate.collected) / 0.62
      if (t < 1 && !reduced) drawBurst(c, t, radius)
    } else {
      c.beginPath()
      c.ellipse(0, 0, radius * 0.72, radius, 0, 0, 2 * Math.PI)
      c.lineWidth = Math.max(8, radius * 0.24)
      c.strokeStyle = ink
      c.stroke()
      c.lineWidth -= 3.2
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
  drawJet(c, reduced ? 0 : (run.time + idleTime) * 10)
  c.restore()
}
