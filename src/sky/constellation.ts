import { downloadBlob } from '../download'

export type Point = { x: number; y: number }

const maxStars = 36
const maxLetters = 30

// Three base-36 digits per coordinate keep the entire drawing in the URL fragment.
function pack(value: number) {
  const normalized = Math.max(0, Math.min(1, value))
  return Math.round(normalized * 10000)
    .toString(36)
    .padStart(3, '0')
}

function shortTitle(title: string) {
  return Array.from(title.trim())
    .slice(0, maxLetters)
    .join('')
    .replace(/[\uD800-\uDFFF]/gu, '\uFFFD')
}

export function skyLink(points: Point[], title: string) {
  const path = points
    .slice(0, maxStars)
    .map(({ x, y }) => pack(x) + pack(y))
    .join('')
  const url = new URL(location.pathname, location.origin)
  url.hash = 'sky=' + path + '.' + encodeURIComponent(shortTitle(title))
  return url.href
}

export function readSky(hash: string): { points: Point[]; title: string } | null {
  if (hash.length > 600) return null
  const parts = /^#sky=([a-z0-9]+)\.(.*)$/.exec(hash)
  if (!parts) return null
  const [, path, name] = parts
  if (path.length % 6 !== 0 || path.length > maxStars * 6) return null
  const points: Point[] = []
  for (let i = 0; i < path.length; i += 6) {
    const x = parseInt(path.slice(i, i + 3), 36) / 10000
    const y = parseInt(path.slice(i + 3, i + 6), 36) / 10000
    if (x > 1 || y > 1) return null
    points.push({ x, y })
  }
  try {
    const title = decodeURIComponent(name)
    if (Array.from(title).length > maxLetters || /[\r\n\t]/.test(title)) return null
    return { points, title }
  } catch {
    return null
  }
}

function sparkle(c: CanvasRenderingContext2D, radius: number) {
  c.beginPath()
  c.moveTo(0, -radius)
  const bend = radius * 0.14
  for (let i = 0; i < 4; i++) {
    c.quadraticCurveTo(bend, -bend, radius, 0)
    c.rotate(Math.PI / 2)
  }
  c.fill()
}

export function drawStars(
  c: CanvasRenderingContext2D,
  points: Point[],
  w: number,
  h: number,
  active = -1,
) {
  if (!points.length || w <= 0 || h <= 0) return
  const size = Math.min(11, Math.max(5, Math.sqrt(w * h) / 90))
  const edge = Math.min(size * 1.3, w / 2, h / 2)
  const positions = points.map(({ x, y }) => ({
    x: Math.min(w - edge, Math.max(edge, w * x)),
    y: Math.min(h - edge, Math.max(edge, h * y)),
  }))

  c.save()
  c.beginPath()
  c.lineJoin = 'round'
  c.lineCap = 'round'
  positions.forEach(({ x, y }) => c.lineTo(x, y))
  c.lineWidth = size * 0.22
  c.strokeStyle = '#ffd899ac'
  c.shadowColor = '#fca63d'
  c.shadowBlur = size
  c.stroke()
  c.shadowBlur = 0
  c.strokeStyle = '#fff9dd'
  c.setLineDash([size * 0.16, size])
  c.stroke()

  positions.forEach(({ x, y }, i) => {
    const radius = size * (i === active ? 1.65 : i % 3 ? 1 : 1.25)
    c.save()
    c.translate(x, y)
    const haze = c.createRadialGradient(0, 0, 0, 0, 0, radius * 4)
    haze.addColorStop(0, '#fff5ba')
    haze.addColorStop(0.14, '#ffbe55b8')
    haze.addColorStop(0.45, '#ffaf3a38')
    haze.addColorStop(1, '#ff9d2700')
    c.fillStyle = haze
    c.fillRect(-radius * 4, -radius * 4, radius * 8, radius * 8)
    c.fillStyle = '#fffceb'
    c.scale(1, 1.25)
    sparkle(c, radius * 1.45)
    c.rotate(Math.PI / 4)
    c.fillStyle = '#fff8cf'
    sparkle(c, radius * 0.7)
    c.restore()
  })
  c.restore()
}

export async function saveSky(points: Point[], title: string): Promise<void> {
  const art = new Image()
  art.src = '../images/starfall.webp'
  await Promise.all([
    art.decode(),
    document.fonts.load('500 88px Fraunces'),
    document.fonts.load('500 24px DM'),
  ])
  const canvas = document.createElement('canvas')
  canvas.width = 1920
  canvas.height = 1080
  const c = canvas.getContext('2d')
  if (!c) throw new Error('Canvas unavailable')
  c.drawImage(art, 0, 0, 1920, 1080)
  c.save()
  c.translate(135, 90)
  drawStars(c, points, 1000, 470)
  c.restore()

  // The inscription sits over the lake, leaving the cat and lanterns unobstructed.
  const shade = c.createRadialGradient(240, 1080, 60, 300, 1080, 824)
  shade.addColorStop(0, '#020e27ef')
  shade.addColorStop(0.45, '#051330a6')
  shade.addColorStop(1, '#06102a00')
  c.fillStyle = shade
  c.fillRect(0, 0, 1920, 1080)

  c.fillStyle = '#ffe19f'
  c.font = '500 24px DM, sans-serif'
  c.letterSpacing = '8px'
  c.fillText('STARFALL', 113, 850)
  c.fillRect(334, 840, 118, 1.5)
  c.save()
  c.translate(471, 841)
  sparkle(c, 10)
  c.restore()
  c.letterSpacing = '-2px'
  const name = shortTitle(title) || 'My constellation'
  c.font = '500 88px Fraunces, serif'
  const size = Math.min(88, (88 * 945) / c.measureText(name).width)
  c.font = '500 ' + size + 'px Fraunces, serif'
  c.fillStyle = '#fff8e6'
  c.shadowColor = '#021332'
  c.shadowBlur = 8
  c.textBaseline = 'middle'
  c.fillText(name, 107, 932, 950)
  const png = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!png) throw new Error('PNG export unavailable')
  downloadBlob(png, 'starfall.png')
}
