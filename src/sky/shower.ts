import { drawPlane } from './plane'

export const duration = 30
const total = 40
const clamp = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x))

export function createShower() {
  // Pick landing spots first. Even as the shower picks up, each one is
  // reachable from the previous catch by keyboard, finger or mouse.
  let x = 0.5
  const stars = Array.from({ length: total }, (_, i) => {
    const t = i / (total - 1)
    if (i) {
      const direction = x < 0.24 || (x < 0.76 && Math.random() < 0.5) ? 1 : -1
      x = clamp(x + direction * (0.17 + Math.random() * 0.21), 0.12, 0.88)
    }
    return {
      x,
      arrival: 1.75 + (duration - 2.2) * (1.3 * t - 0.3 * t * t),
      travel: 1.95 - t * 0.55,
      rare: i % 7 === 4,
      caughtAt: 0,
    }
  })
  return {
    elapsed: 0,
    x: 0.5,
    direction: 1,
    speed: 0,
    score: 0,
    caught: 0,
    stars,
  }
}
export type Shower = ReturnType<typeof createShower>
type Star = Shower['stars'][number]

function layout(w: number, h: number) {
  const size = clamp(Math.min(w * 0.235, h * 0.23), 80, 164)
  const planeY = h - Math.max(54 + size * 0.22, h * 0.18)
  const catchY = planeY - size * 0.17
  const drop = Math.max(40, catchY - 85)
  const drift = Math.min(w * 0.115, drop * 0.28)
  const radius = clamp(size * 0.122, 13, 20)
  return { w, size, planeY, catchY, drop, drift, radius }
}
type Layout = ReturnType<typeof layout>

function position(star: Star, time: number, area: Layout) {
  const remaining = (star.arrival - time) / star.travel
  return { x: star.x * area.w + area.drift * remaining, y: area.catchY - area.drop * remaining }
}

export function updateShower(game: Shower, dt: number, target: number, width: number, height: number) {
  if (width <= 0 || height <= 0 || game.elapsed >= duration) return
  game.elapsed = Math.min(duration, game.elapsed + dt)
  const area = layout(width, height)
  const edge = Math.min(0.5, (area.size * 0.52) / width)
  const distance = clamp(target, edge, 1 - edge) - game.x
  const dx = clamp(distance * (1 - Math.exp(-19 * dt)), -dt * 1.55, dt * 1.55)
  game.x = clamp(game.x + dx, edge, 1 - edge)
  game.speed = Math.min(1, Math.abs(dx) / Math.max(0.00001, dt))
  if (game.speed > 0.045) game.direction = Math.sign(dx)

  for (const star of game.stars) {
    if (star.caughtAt || Math.abs(star.arrival - game.elapsed) > 0.32) continue
    const { x, y } = position(star, game.elapsed, area)
    const dx = Math.abs(x - game.x * width)
    // An early catch at the kitten's ears, a wider catch across the wings.
    const head = dx < area.size * 0.16 + area.radius && y >= area.planeY - area.size * 0.4 - area.radius
    const wing = dx < area.size * 0.5 + area.radius && y >= area.catchY - area.radius
    if ((head || wing) && y <= area.planeY + area.radius) {
      star.caughtAt = game.elapsed
      game.caught++
      game.score += star.rare ? 3 : 1
    }
  }
}

// Four curved points with a brilliant center. The blue bonus has a second orbit.
function gleam(c: CanvasRenderingContext2D, r: number) {
  c.beginPath()
  for (let i = 0; i < 4; i++) {
    c.lineTo(0, -r)
    c.quadraticCurveTo(0.1 * r, -0.1 * r, r, 0)
    c.rotate(Math.PI / 2)
  }
  c.fill()
}

function drawStar(
  c: CanvasRenderingContext2D,
  star: Star,
  time: number,
  area: Layout,
  reduced: boolean,
) {
  const bonus = star.rare
  const r = area.radius * (bonus ? 1.16 : 1)
  const { x, y } = position(star, star.caughtAt || time, area)
  const age = time - star.caughtAt
  if (y < 82 || y > area.planeY + r * 3 || (star.caughtAt && age >= 0.65)) return
  const tint = bonus ? '#57eaff' : '#ffbb37'
  const light = bonus ? '#afffff' : '#ffed91'
  c.save()
  c.translate(x, y)
  if (star.caughtAt) {
    const life = age / 0.65
    c.globalAlpha = Math.min(1, 2 * (1 - life))
    if (!reduced) {
      c.fillStyle = light
      for (let i = 0; i < 10; i++) {
        const theta = (Math.PI * i) / 5 + star.x
        const distance = r * (1 + Math.sqrt(life) * (2 + (i % 2)))
        c.save()
        c.translate(Math.sin(theta) * distance, Math.cos(theta) * distance + r * life)
        gleam(c, (1 - life) * r * 0.35)
        c.restore()
      }
    }
    c.font = 'bold ' + Math.round(r * 1.5) + 'px DM, sans-serif'
    c.textAlign = 'center'
    c.strokeStyle = '#0a1439'
    c.fillStyle = light
    c.lineWidth = 4
    const text = bonus ? '+3' : '+1'
    const rise = -r * (2.6 + (reduced ? 0 : life * 2.5))
    c.strokeText(text, 0, rise)
    c.fillText(text, 0, rise)
  } else {
    c.globalAlpha = clamp(Math.min((y - 82) / 15, (area.planeY + r * 3 - y) / (r * 2)), 0, 1)
    c.rotate(Math.atan2(area.drift, area.drop))
    const tail = reduced ? 2 * r : Math.min(y - 66, area.drop * 0.27, r * 9)
    const streak = c.createLinearGradient(0, 0, 0, -tail)
    streak.addColorStop(0, light)
    streak.addColorStop(1, tint + '00')
    c.fillStyle = streak
    c.beginPath()
    c.moveTo(-0.26 * r, 0)
    c.lineTo(0, -tail)
    c.lineTo(0.26 * r, 0)
    c.fill()
    if (!reduced) {
      for (let i = 1; i <= 8; i++) {
        const t = (time * 1.3 + i / 8) % 1
        const dot = 2.3 * (1 - t)
        c.fillRect(Math.sin(i * 11 + star.x * 9) * r * 0.6, -t * tail, dot, dot)
      }
    }
    const halo = c.createRadialGradient(0, 0, 0, 0, 0, r * 2.45)
    halo.addColorStop(0, light)
    halo.addColorStop(0.3, tint + '9a')
    halo.addColorStop(1, tint + '00')
    c.fillStyle = halo
    c.fillRect(-r * 2.5, -r * 2.5, r * 5, r * 5)
    if (bonus) {
      c.beginPath()
      c.arc(0, 0, r * 1.15, 0, 2 * Math.PI)
      c.strokeStyle = light
      c.lineWidth = 1.5
      c.stroke()
    }
    c.fillStyle = tint
    gleam(c, r * 1.25)
    c.fillStyle = '#fffef2'
    gleam(c, r * 0.95)
  }
  c.restore()
}

export function drawShower(
  c: CanvasRenderingContext2D,
  game: Shower,
  width: number,
  height: number,
  reduced: boolean,
) {
  c.clearRect(0, 0, width, height)
  const area = layout(width, height)
  c.save()
  c.lineJoin = 'round'
  for (const star of game.stars) drawStar(c, star, game.elapsed, area, reduced)
  const x = game.x * width
  if (!reduced && game.speed > 0.05) {
    c.save()
    c.translate(x, area.planeY)
    c.scale(game.direction, 1)
    const length = area.size * (0.55 + game.speed * 0.84)
    const trail = c.createLinearGradient(-length, 0, -area.size * 0.4, 0)
    trail.addColorStop(0, '#fff7e100')
    trail.addColorStop(1, '#fff7e1bc')
    c.strokeStyle = trail
    c.lineWidth = 2
    c.beginPath()
    c.moveTo(-length, area.size * 0.12)
    c.lineTo(-area.size * 0.45, area.size * 0.03)
    c.moveTo(-length * 0.85, -area.size * 0.06)
    c.lineTo(-area.size * 0.4, -area.size * 0.13)
    c.stroke()
    c.restore()
  }
  drawPlane(c, x, area.planeY, area.size, game.direction, game.speed, game.elapsed, reduced)
  c.restore()
}
