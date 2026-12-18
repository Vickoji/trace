import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { ArrowUpRight, Check, Copy, Download, Pipette, RotateCcw } from 'lucide-react'
import { downloadBlob } from './download'
import './palette-studio.css'

type Point = [x: number, y: number]
type Sample = { point: Point; hex: string; luminance: number }

// Coordinates in the original artwork, from shadows to highlights.
const scenes: { name: string; file: string; pins: Point[] }[] = [
  {
    name: 'Meadow',
    file: 'meadow',
    pins: [
      [1244, 550],
      [343, 875],
      [814, 137],
      [1404, 797],
      [1312, 141],
    ],
  },
  {
    name: 'Coast',
    file: 'coast',
    pins: [
      [275, 846],
      [446, 181],
      [1548, 573],
      [1265, 574],
      [1502, 220],
    ],
  },
  {
    name: 'Sunset',
    file: 'rail',
    pins: [
      [951, 597],
      [679, 805],
      [867, 541],
      [1372, 266],
      [296, 421],
    ],
  },
  {
    name: 'Train',
    file: 'train',
    pins: [
      [706, 80],
      [1213, 245],
      [1479, 750],
      [735, 518],
      [324, 274],
    ],
  },
  {
    name: 'Moon',
    file: 'moonlight',
    pins: [
      [383, 280],
      [800, 600],
      [1343, 351],
      [1373, 794],
      [1020, 216],
    ],
  },
]
const width = 1672
const height = 941
const offsets: Record<string, Point> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}

function sample(context: CanvasRenderingContext2D, point: Point): Sample {
  const [x, y] = point
  const [r, g, b] = context.getImageData(x, y, 1, 1).data
  function linear(channel: number) {
    const s = channel / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  const luminance = 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
  const hex =
    '#' +
    [r, g, b]
      .map((channel) => channel.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  return { point, hex, luminance }
}

function Contrast({ colors }: { colors: Sample[] }) {
  const [first, setFirst] = useState(0)
  const [second, setSecond] = useState(4)
  const a = colors[first].luminance + 0.05
  const b = colors[second].luminance + 0.05
  const ratio = Math.max(a / b, b / a)
  function choice(label: string, value: number, change: (value: number) => void) {
    return (
      <label>
        <span style={{ background: colors[value].hex }} />
        <select
          aria-label={label}
          value={value}
          onChange={(event) => change(Number(event.target.value))}
        >
          {colors.map((_, i) => (
            <option value={i} key={i}>
              {i + 1}
            </option>
          ))}
        </select>
      </label>
    )
  }
  return (
    <div className="palette-contrast">
      <div>
        <strong>Contrast</strong>
        {choice('First swatch', first, setFirst)}
        <span>vs</span>
        {choice('Second swatch', second, setSecond)}
      </div>
      <div>
        <output>
          {(Math.floor(ratio * 100) / 100).toFixed(2)}:1 ·{' '}
          {ratio >= 4.5 ? 'Pass' : ratio >= 3 ? 'Large text only' : 'Fail'}
        </output>
        <a
          href="https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html"
          target="_blank"
          rel="noreferrer"
        >
          WCAG AA <ArrowUpRight size={15} />
        </a>
      </div>
    </div>
  )
}

export default function PaletteStudio() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const swatches = useRef<HTMLDivElement>(null)
  const positions = useRef(new Map<string, Point[]>())
  const [scene, setScene] = useState(scenes[0])
  const [loaded, setLoaded] = useState<(typeof scenes)[number]>()
  const [colors, setColors] = useState<Sample[]>([])
  const [active, setActive] = useState(0)
  const [failed, setFailed] = useState(false)
  const [message, setMessage] = useState('')
  const ready = loaded === scene
  const name = scene.name.toLowerCase()

  useEffect(() => {
    let cancelled = false
    const surface = canvas.current!
    const image = new Image()
    image.src = './images/' + scene.file + '.webp'
    image
      .decode()
      .then(() => {
        if (cancelled) return
        const ctx = surface.getContext('2d', { willReadFrequently: true })!
        ctx.drawImage(image, 0, 0, width, height)
        const pins = positions.current.get(scene.file) ?? scene.pins
        setColors(pins.map((pin) => sample(ctx, pin)))
        setLoaded(scene)
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })
    return () => {
      cancelled = true
    }
  }, [scene])

  useEffect(() => {
    if (message !== 'Copied') return
    const timer = window.setTimeout(() => setMessage(''), 2400)
    return () => window.clearTimeout(timer)
  }, [message])

  function move(index: number, x: number, y: number) {
    const point: Point = [
      Math.min(width - 1, Math.max(0, Math.floor(x))),
      Math.min(height - 1, Math.max(0, Math.floor(y))),
    ]
    const color = sample(canvas.current!.getContext('2d')!, point)
    const edited = colors.map((entry, i) => (i === index ? color : entry))
    positions.current.set(
      scene.file,
      edited.map((entry) => entry.point),
    )
    setColors(edited)
    setMessage('')
  }

  function pick(event: PointerEvent<HTMLDivElement>) {
    if (!ready || !event.isPrimary) return
    const art = event.currentTarget
    const bounds = art.getBoundingClientRect()
    const x = event.clientX - bounds.left
    const y = event.clientY - bounds.top
    if (event.type === 'pointerdown') {
      if (event.button !== 0) return
      event.preventDefault()
      art.setPointerCapture(event.pointerId)
      const hit = colors.findIndex(
        ({ point: [px, py] }) =>
          Math.hypot(
            ((px + 0.5) / width) * bounds.width - x,
            ((py + 0.5) / height) * bounds.height - y,
          ) <= 12,
      )
      const index = hit < 0 ? active : hit
      swatches.current?.querySelectorAll('button')[index].focus({ preventScroll: true })
      if (hit >= 0) {
        setActive(hit)
        setMessage('')
        return
      }
    } else if (!art.hasPointerCapture(event.pointerId)) return
    move(active, (x / bounds.width) * width, (y / bounds.height) * height)
  }

  function save() {
    const lines = colors.map(({ hex }, i) => '  --' + name + '-' + (i + 1) + ': ' + hex + ';')
    const css = ':root {\n' + lines.join('\n') + '\n}\n'
    downloadBlob(new Blob([css], { type: 'text/css' }), name + '-palette.css')
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(colors[active].hex)
      setMessage('Copied')
    } catch {
      setMessage('Select the code below to copy it manually.')
    }
  }

  return (
    <div className="palette-studio">
      <div role="group" aria-label="Artwork" className="palette-scenes">
        {scenes.map((item) => (
          <button
            key={item.name}
            aria-pressed={item === scene}
            onClick={() => {
              if (item === scene) return
              setScene(item)
              setFailed(false)
              setMessage('')
            }}
          >
            {item.name}
          </button>
        ))}
      </div>
      <p>Select a swatch, then tap the scene or use the arrow keys.</p>
      <div className="palette-work">
        <div className="palette-art" onPointerDown={pick} onPointerMove={pick}>
          <canvas
            ref={canvas}
            width={width}
            height={height}
            role="img"
            aria-label={scene.name + ' with sample locations'}
          />
          {!ready && (
            <p role="status">
              {failed ? 'Cannot load this scene. Please choose another.' : 'Loading scene…'}
            </p>
          )}
          {colors.map(({ point: [x, y] }, i) => (
            <span
              key={i}
              data-current={active === i}
              aria-hidden="true"
              style={{ left: ((x + 0.5) / width) * 100 + '%', top: ((y + 0.5) / height) * 100 + '%' }}
            >
              {i + 1}
            </span>
          ))}
        </div>
        <div className="palette-swatches" ref={swatches} inert={!ready}>
          {colors.map(({ point: [x, y], hex, luminance }, i) => (
            <button
              key={i}
              aria-label={'Swatch ' + (i + 1) + ', ' + hex}
              aria-pressed={active === i}
              title="Use arrow keys to move. Hold Shift for one pixel at a time."
              style={{ background: hex, color: luminance > 0.179 ? 'black' : 'white' }}
              onClick={() => {
                setActive(i)
                setMessage('')
              }}
              onKeyDown={(event) => {
                const offset = offsets[event.key]
                if (!offset || event.altKey || event.metaKey || event.ctrlKey) return
                event.preventDefault()
                const step = event.shiftKey ? 1 : 8
                setActive(i)
                move(i, x + step * offset[0], y + step * offset[1])
              }}
            >
              <span>{i + 1}</span>
              <code>{hex}</code>
              {active === i && <Pipette size={17} />}
            </button>
          ))}
        </div>
      </div>
      {colors.length > 0 && (
        <div className="palette-tools" inert={!ready}>
          <Contrast colors={colors} />
          <div className="palette-actions">
            <button
              title="Reset palette"
              aria-label="Reset palette"
              onClick={() => {
                const ctx = canvas.current!.getContext('2d')!
                positions.current.delete(scene.file)
                setColors(scene.pins.map((pin) => sample(ctx, pin)))
                setActive(0)
                setMessage('')
              }}
            >
              <RotateCcw size={17} />
              <span>Reset</span>
            </button>
            <button onClick={copy}>
              {message === 'Copied' ? (
                <>
                  <Check size={17} /> Copied
                </>
              ) : (
                <>
                  <Copy size={17} /> Copy {colors[active].hex}
                </>
              )}
            </button>
            <button onClick={save}>
              <Download size={17} /> Save CSS
            </button>
          </div>
          <p role="status" className={message === 'Copied' || !message ? 'sr-only' : 'palette-message'}>
            {message}
            {message && message !== 'Copied' && <code>{colors[active].hex}</code>}
          </p>
        </div>
      )}
    </div>
  )
}
