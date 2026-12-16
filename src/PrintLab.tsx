import { downloadBlob } from './download'
import { useLayoutEffect, useRef, useState } from 'react'
import { Download, Shuffle } from 'lucide-react'
import './print-lab.css'

const inks = [
  {
    name: 'Dawn',
    sky: '#78c8da',
    horizon: '#ffefb5',
    sun: '#f88348',
    snow: '#fff6de',
    far: '#84bdc1',
    light: '#55a2ad',
    shadow: '#34768d',
    forest: '#13576a',
    pine: '#092f44',
  },
  {
    name: 'Sunset',
    sky: '#f1806e',
    horizon: '#ffd485',
    sun: '#fff1ad',
    snow: '#ffd9a6',
    far: '#e99079',
    light: '#ca7372',
    shadow: '#985478',
    forest: '#533c63',
    pine: '#241e40',
  },
  {
    name: 'Night',
    sky: '#081439',
    horizon: '#72cfce',
    sun: '#fff7db',
    snow: '#b0e0f1',
    far: '#4a94b3',
    light: '#406a99',
    shadow: '#334476',
    forest: '#162953',
    pine: '#080f2b',
  },
]

type Point = [number, number]

// Reuse one small screen-print texture as the controls redraw the landscape.
function paperTexture() {
  const tile = document.createElement('canvas')
  tile.width = tile.height = 256
  const ctx = tile.getContext('2d')!
  const pixels = ctx.createImageData(256, 256)
  let state = 672
  for (let i = 0; i < pixels.data.length; i += 4) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    pixels.data.fill(state >>> 24, i, i + 3)
    pixels.data[i + 3] = 28
  }
  ctx.putImageData(pixels, 0, 0)
  return tile
}

const paper = paperTexture()

function draw(canvas: HTMLCanvasElement, seed: number, height: number, ink: (typeof inks)[number]) {
  const ctx = canvas.getContext('2d')!
  ctx.setTransform(2, 0, 0, 2, 0, 0)
  // Keep the random sequence independent of palette and height.
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  function gradient(y: number, end: number, from: string, to: string) {
    const fill = ctx.createLinearGradient(0, y, 0, end)
    fill.addColorStop(0, from)
    fill.addColorStop(1, to)
    ctx.fillStyle = fill
    ctx.fillRect(0, y, 960, end - y)
  }
  function ridge(points: Point[], roughness: number, color: string) {
    // Bisect each slope, giving each new midpoint a smaller random offset.
    function slope([x, y]: Point, [u, v]: Point) {
      if (u - x < 4) return ctx.lineTo(u, v)
      const mid: Point = [(x + u) / 2, (y + v) / 2 + (random() - 0.5) * roughness * (u - x)]
      slope([x, y], mid)
      slope(mid, [u, v])
    }
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(points[0][0], 540)
    ctx.lineTo(...points[0])
    for (let i = 1; i < points.length; i++) slope(points[i - 1], points[i])
    ctx.lineTo(points[points.length - 1][0], 540)
    ctx.fill()
  }

  const sunX = 562 + random() * 200
  const sunY = 115 + random() * 50
  const peakX = 180 + random() * 210
  const peakY = 208 - height * 15
  gradient(0, 265, ink.sky, ink.horizon)
  ctx.fillStyle = ink.horizon
  ctx.fillRect(0, 265, 960, 275)
  for (let i = 0; i < 130; i++) {
    const x = random() * 960,
      y = random() * 180
    if (ink.name === 'Night') ctx.fillRect(x, y, i % 3, i % 3)
  }
  ctx.fillStyle = ink.sun
  ctx.beginPath()
  ctx.arc(sunX, sunY, 75, 0, 2 * Math.PI)
  ctx.fill()

  // Long bands of cloud and a small flock crossing the sun.
  ctx.fillStyle = ink.horizon
  ctx.globalAlpha = ink.name === 'Night' ? 0.16 : 0.65
  for (let i = 0; i < 9; i++) {
    const x = random() * 1080 - 140,
      y = 52 + random() * 165
    for (let j = 0; j < 5; j++) {
      ctx.beginPath()
      ctx.ellipse(
        x + random() * 100,
        y + random() * 8,
        20 + random() * 80,
        1 + random() * 3,
        0,
        0,
        Math.PI * 2,
      )
      ctx.fill()
    }
  }
  ctx.globalAlpha = 1
  ctx.fillStyle = ink.pine
  for (const [dx, dy, scale] of [
    [-103, -62, 0.7],
    [-74, -40, 1.1],
    [-41, -52, 0.65],
    [-28, -27, 0.85],
    [12, -45, 0.6],
  ]) {
    ctx.save()
    ctx.translate(sunX + dx, sunY + dy)
    ctx.scale(scale, scale)
    ctx.rotate(random() * 0.6 - 0.3)
    ctx.fill(new Path2D('M-14 -5Q-7 -7 0 0Q6 -9 14 -6Q6 -5 0 4Q-6 -4 -14 -5'))
    ctx.restore()
  }

  ridge(
    [
      [0, 166],
      [230, 195],
      [494, 248],
      [714, 192],
      [855, 137],
      [960, 205],
    ],
    0.43,
    ink.far,
  )
  ctx.save()
  ridge(
    [
      [0, 237],
      [peakX - 114, peakY + 77],
      [peakX, peakY],
      [peakX + 135, peakY + 103],
      [540, 283],
      [750, 262],
      [960, 170],
    ],
    0.31,
    ink.light,
  )
  ctx.clip()
  ridge(
    [
      [0, 0],
      [peakX, 0],
      [peakX, peakY],
      [peakX + 36, peakY + 60],
      [peakX + 23, peakY + 81],
      [peakX + 86, peakY + 146],
      [peakX + 69, peakY + 141],
      [peakX + 145, 346],
      [960, 350],
    ],
    0.23,
    ink.shadow,
  )
  ctx.fillStyle = ink.snow
  ctx.beginPath()
  ctx.moveTo(peakX - 140, peakY - 10)
  for (const [x, y] of [
    [-126, 90],
    [-70, 38],
    [-82, 61],
    [-27, 26],
    [-46, 58],
    [-2, 19],
    [32, 57],
    [26, 32],
    [98, 85],
    [70, 48],
    [123, 72],
    [128, -10],
  ])
    ctx.lineTo(peakX + x, peakY + y)
  ctx.fill()
  ctx.restore()

  // A closer tree line, a still lake and reflections that widen toward the viewer.
  ridge(
    [
      [0, 217],
      [320, 313],
      [541, 338],
      [760, 292],
      [960, 235],
    ],
    0.19,
    ink.forest,
  )
  gradient(342, 540, ink.horizon, ink.light)
  for (let i = 0; i < 650; i++) {
    const x = random() * 960,
      depth = random()
    const flash = Math.abs(x - sunX) < (0.1 + random()) * (24 + 85 * depth)
    ctx.fillStyle = flash ? ink.sun : i % 3 ? ink.shadow : ink.snow
    ctx.globalAlpha = flash ? 0.94 : 0.44
    ctx.fillRect(x, 342 + depth * 198, 6 + random() * 36, 0.6 + depth * 2.4)
  }
  ctx.globalAlpha = 1

  // Both headlands share the same pine silhouette, scaled with depth.
  function bank(width: number, shore: number, size: number, color: string) {
    ctx.fillStyle = color
    ctx.globalAlpha = 0.42
    for (let i = 0; i < 16; i++) {
      const depth = i / 16
      ctx.fillRect(
        0,
        shore + 3 + i * 2,
        width * (1 - depth * 0.75 + random() * 0.11),
        1 + random() * 1.8,
      )
    }
    ctx.globalAlpha = 1
    ctx.beginPath()
    ctx.moveTo(0, shore)
    ctx.lineTo(0, shore - size)
    ctx.lineTo(width, shore)
    ctx.fill()
    for (let i = 0; i < width; i += 2 + random() * size * 0.1) {
      const slope = 1 - i / width
      const base = shore - slope * size + 3
      const h = (0.14 + slope) * size * (0.45 + random() * 1.65)
      ctx.beginPath()
      ctx.moveTo(i, base - h)
      for (const side of [1, -1]) {
        for (let j = 0; j < 7; j++) {
          const t = (side > 0 ? j : 6 - j) / 7
          const w = side * (t + 0.31) * h * 0.155
          ctx.lineTo(i + w, base - h * (0.8 - t))
          ctx.lineTo(i + w * 0.48, base - h * (0.86 - t))
        }
        if (side > 0) ctx.lineTo(i, base)
      }
      ctx.fill()
    }
    ctx.fillRect(0, shore, width + 6, 2)
  }
  // One tiny sail gives the mountains their scale.
  ctx.fillStyle = ink.snow
  ctx.fill(new Path2D('M510 358L509 385L491 385Z M512 367L512 385L524 385Z'))
  ctx.fillStyle = ink.pine
  ctx.fill(new Path2D('M489 387H526L519 392H494Z'))
  ctx.fillStyle = ink.snow
  ctx.fillRect(497, 396, 22, 1.4)
  ctx.fillRect(501, 400, 13, 1)
  bank(426 + random() * 49, 369, 43, ink.forest)
  ctx.save()
  ctx.translate(960, 0)
  ctx.scale(-1, 1)
  bank(265 + random() * 95, 386, 45, ink.forest)
  bank(172 + random() * 76, 430, 82, ink.pine)
  ctx.restore()
  bank(250 + random() * 90, 435, 84, ink.pine)
  ridge(
    [
      [0, 416],
      [220, 496],
      [510, 605],
      [760, 503],
      [960, 409],
    ],
    0.2,
    ink.pine,
  )
  ctx.fillStyle = ctx.createPattern(paper, 'repeat')!
  ctx.fillRect(0, 0, 960, 540)
}

export default function PrintLab({ onDiscover }: { onDiscover: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [ink, setInk] = useState(() =>
    document.documentElement.dataset.scene === 'night' ? inks[2] : inks[0],
  )
  const [height, setHeight] = useState(7)
  const [seed, setSeed] = useState(53)
  const [error, setError] = useState(false)
  useLayoutEffect(() => {
    draw(canvas.current!, seed, height, ink)
  }, [seed, height, ink])

  function download() {
    onDiscover()
    canvas.current!.toBlob((blob) => {
      if (!blob) return setError(true)
      setError(false)
      downloadBlob(blob, 'mountain-' + ink.name.toLowerCase() + '-' + seed + '.png')
    }, 'image/png')
  }

  return (
    <div className="print-lab">
      <canvas
        ref={canvas}
        width="1920"
        height="1080"
        role="img"
        aria-label={ink.name + ' in the mountains, with snow, birds and a lake framed by pine trees'}
      />
      <div className="print-controls">
        <div className="print-inks" role="group" aria-label="Palette">
          {inks.map((p) => (
            <button
              key={p.name}
              aria-pressed={ink === p}
              onClick={() => {
                setInk(p)
                onDiscover()
              }}
            >
              <i style={{ background: p.sky, boxShadow: 'inset 0 -5px ' + p.shadow }} />
              {p.name}
            </button>
          ))}
        </div>
        <label>
          Peak height
          <input
            type="range"
            min="1"
            max="10"
            value={height}
            onChange={(e) => {
              setHeight(e.target.valueAsNumber)
              onDiscover()
            }}
          />
        </label>
      </div>
      <p>
        A seed sets the peaks. Splitting each slope into smaller, uneven pieces gives it a rocky edge.
      </p>
      <div className="print-actions">
        <button
          onClick={() => {
            setSeed((seed + 1 + Math.floor(Math.random() * 9999)) % 10000)
            onDiscover()
          }}
        >
          <Shuffle size={17} />
          Shuffle
        </button>
        <button onClick={download}>
          <Download size={17} />
          Save PNG
        </button>
      </div>
      {error && <p role="alert">Couldn’t export the print. Please try again.</p>}
    </div>
  )
}
