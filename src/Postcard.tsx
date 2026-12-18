import { downloadBlob } from './download'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Download, MailPlus, X } from 'lucide-react'
import { useTravel, unlockAt } from './travel'
import { profile } from './profile'
import { scenery } from './scene'
import './postcard.css'

const scenes = ['Meadow', 'Railway', 'Coast', 'Dusk', 'Summit'] as const
type Scene = (typeof scenes)[number]
const defaultGreeting = 'Wish you were here!'

// The canvas is both the preview and the source of the full-resolution download.
function drawCard(canvas: HTMLCanvasElement, art: HTMLImageElement, scene: Scene, message: string) {
  const ctx = canvas.getContext('2d')!
  const ink = '#102c40'
  const paper = '#fffced'
  ctx.fillStyle = paper
  ctx.fillRect(0, 0, 1560, 1040)
  const height = (1488 * art.naturalHeight) / art.naturalWidth
  ctx.save()
  ctx.beginPath()
  ctx.rect(36, 36, 1488, 752)
  ctx.clip()
  ctx.drawImage(art, 36, 36 - (height - 752) / 2, 1488, height)
  ctx.restore()

  // Perforated airmail stamp and three postmark lines.
  ctx.save()
  ctx.translate(1392, 162)
  ctx.rotate(0.09)
  ctx.fillStyle = paper
  ctx.fillRect(-80, -91, 160, 182)
  ctx.strokeStyle = paper
  ctx.lineWidth = 10
  ctx.setLineDash([9, 7])
  ctx.strokeRect(-80, -91, 160, 182)
  ctx.setLineDash([])
  ctx.fillStyle = '#ffcf68'
  ctx.fillRect(-67, -78, 134, 156)
  ctx.strokeStyle = ink
  ctx.fillStyle = paper
  ctx.lineJoin = 'round'
  ctx.lineWidth = 4
  const plane = new Path2D('M-52 -17L53 -58 17 32 -7 6 -26 19 -21 -6Z M-21 -6L53 -58 -7 6')
  ctx.fill(plane)
  ctx.stroke(plane)
  ctx.fillStyle = ink
  ctx.textAlign = 'center'
  ctx.font = 'bold 21px DM, sans-serif'
  ctx.fillText('AIR MAIL', 0, 63)
  ctx.globalAlpha = 0.75
  for (let y = 14; y < 68; y += 20) {
    ctx.beginPath()
    ctx.moveTo(-240, y)
    ctx.bezierCurveTo(-180, y - 35, -135, y + 35, -76, y)
    ctx.stroke()
  }
  ctx.restore()

  ctx.textAlign = 'center'
  ctx.font = '600 112px Caveat, cursive'
  ctx.fillStyle = ink
  ctx.fillText(message.trim() || defaultGreeting, 780, 914, 1420)
  ctx.font = 'bold 28px DM, sans-serif'
  ctx.letterSpacing = '5px'
  ctx.fillText(`${scene}    /    ${profile.name}`.toUpperCase(), 780, 979)
  ctx.letterSpacing = '0px'
  for (let x = 0; x < 1560; x += 60) {
    ctx.fillStyle = x % 120 ? '#d66d4a' : '#386286'
    ctx.fill(new Path2D(`M${x} 1040l15 -16h34l-15 16z`))
  }
}

function Composer({ night, dismiss }: { night: boolean; dismiss: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [scene, setScene] = useState<Scene>('Meadow')
  const [greeting, setGreeting] = useState(defaultGreeting)
  const [art, setArt] = useState<HTMLImageElement>()
  const [error, setError] = useState('')
  const { collect, collection } = useTravel()
  const unlocked = collection.length >= unlockAt
  const views = night ? scenery.night : scenery.day
  const src = {
    Meadow: views.wide,
    Railway: views.train,
    Coast: views.coast,
    Dusk: './images/dusk.webp',
    Summit: './images/observatory.webp',
  }[scene]

  useLayoutEffect(() => {
    const modal = dialog.current!
    modal.showModal()
    return () => modal.close()
  }, [])

  useEffect(() => {
    let cancelled = false
    const image = new Image()
    image.src = src
    Promise.all([
      image.decode(),
      document.fonts.load('600 112px Caveat'),
      document.fonts.load('bold 28px DM'),
    ])
      .then(() => {
        if (!cancelled) setArt(image)
      })
      .catch(() => {
        if (!cancelled) setError('Couldn’t load this card. Try another scene.')
      })
    return () => {
      cancelled = true
    }
  }, [src])

  useEffect(() => {
    if (art) drawCard(canvas.current!, art, scene, greeting)
  }, [art, scene, greeting])

  function download() {
    canvas.current!.toBlob((blob) => {
      if (!blob) {
        setError('Couldn’t create the PNG. Please try again.')
        return
      }
      downloadBlob(blob, 'vickoji-' + scene.toLowerCase() + '.png')
      collect('card')
    }, 'image/png')
  }

  return (
    <dialog
      ref={dialog}
      className="postcard"
      data-lenis-prevent
      aria-labelledby="postcard-title"
      onCancel={dismiss}
      onClick={(event) => {
        if (event.target === event.currentTarget) dismiss()
      }}
    >
      <article>
        <div className="postcard-header">
          <h3 id="postcard-title">Make a postcard</h3>
          <button aria-label="Close postcard" onClick={dismiss}>
            <X size={22} />
          </button>
        </div>
        <div className="postcard-preview" aria-busy={!art && !error}>
          <canvas
            ref={canvas}
            width="1560"
            height="1040"
            role="img"
            aria-label={scene + ' postcard reading ' + (greeting.trim() || defaultGreeting)}
            hidden={!art}
          />
          {!art && <span role="status">{error || 'Preparing your postcard…'}</span>}
        </div>
        <div className="postcard-scenes" role="group" aria-label="Choose a scene">
          {scenes
            .filter((item) => item !== 'Summit' || unlocked)
            .map((item) => (
              <button
                key={item}
                aria-pressed={item === scene}
                onClick={() => {
                  if (scene === item) return
                  setError('')
                  setArt(undefined)
                  setScene(item)
                }}
              >
                {item}
              </button>
            ))}
        </div>
        <label htmlFor="postcard-greeting">Greeting</label>
        <div className="postcard-actions">
          <input
            id="postcard-greeting"
            type="text"
            maxLength={40}
            value={greeting}
            placeholder={defaultGreeting}
            onChange={(event) => setGreeting(event.target.value)}
          />
          <button disabled={!art} onClick={download}>
            <Download size={18} /> Download PNG
          </button>
        </div>
        {art && error && <p role="alert">{error}</p>}
      </article>
    </dialog>
  )
}

export function Postcard({ night }: { night: boolean }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        className="postcard-open"
        data-activity="postcard"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <MailPlus size={19} /> Make a postcard
      </button>
      {open && createPortal(<Composer night={night} dismiss={() => setOpen(false)} />, document.body)}
    </>
  )
}
