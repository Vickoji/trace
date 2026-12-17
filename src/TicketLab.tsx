import { useEffect, useRef, useState } from 'react'
import { Download } from 'lucide-react'
import { downloadBlob } from './download'
import './ticket-lab.css'

const stops = ['Peak', 'Lake', 'Coast'] as const
const destinations = { Peak: 'Snow Peak', Lake: 'Mirror Lake', Coast: 'Cape Light' }
const inks = {
  Vermilion: ['#16334a', '#c03a24', '#f57e42', '#efb86e', '#f8d8a1', '#537c81'],
  Indigo: ['#14224f', '#354d95', '#ee7646', '#96a7ce', '#dde7f5', '#596ea1'],
  Pine: ['#0d393b', '#116251', '#e99e2c', '#8db38c', '#e2e6be', '#548e75'],
} as const
const faces = { 'DM Sans': 'DM', Caveat: 'Caveat', Fraunces: 'TicketSerif' }

type Stop = (typeof stops)[number]
type Ink = keyof typeof inks
type Face = keyof typeof faces

function printTicket(canvas: HTMLCanvasElement, name: string, stop: Stop, theme: Ink, face: Face) {
  const c = canvas.getContext('2d')!
  const [dark, red, sun, haze, sky, far] = inks[theme]
  const paper = '#fff2cf'
  const serial = String(
    [...name].reduce((n, char) => (n * 31 + char.codePointAt(0)!) % 100000, 185),
  ).padStart(5, '0')
  const number = stops.indexOf(stop) + 1
  c.setTransform(2, 0, 0, 2, 0, 0)
  c.clearRect(0, 0, 1000, 450)
  function box(x: number, y: number, w: number, h: number, fill: string) {
    c.fillStyle = fill
    c.fillRect(x, y, w, h)
  }
  function disc(x: number, y: number, r: number, fill: string) {
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    c.fillStyle = fill
    c.fill()
  }
  function shape(d: string, fill: string) {
    c.fillStyle = fill
    c.fill(new Path2D(d))
  }
  function line(d: string, color: string = dark, width = 2) {
    c.lineWidth = width
    c.strokeStyle = color
    c.stroke(new Path2D(d))
  }
  function label(
    text: string,
    x: number,
    y: number,
    size: number,
    fill: string = dark,
    font = 'DM',
    maxWidth = 1000,
  ) {
    c.fillStyle = fill
    c.font = '700 ' + size + 'px ' + font + ', sans-serif'
    c.fillText(text, x, y, maxWidth)
  }
  box(0, 0, 1000, 450, paper)
  line('M19 19H981V431H19Z', dark, 4)
  line('M26 26H974V424H26Z', dark, 1.5)
  c.textAlign = 'left'
  // Mountain badge with a sun. The number on the stub follows the selected route.
  disc(65, 55, 21, red)
  shape('M47 63L59 46L67 55L73 49L83 63Z', paper)
  label('SCENIC RAIL', 97, 64, 25)
  line('M279 52H585M279 59H585', red, 2)
  label('ONE WAY', 608, 64, 24)
  shape('M729 52H755V43L774 56L755 69V60H729Z', red)

  c.save()
  c.beginPath()
  c.rect(40, 85, 738, 240)
  c.clip()
  box(40, 85, 738, 240, sky)
  disc(652, 157, 57, sun)
  for (const [x, y] of [
    [680, 136],
    [471, 148],
    [369, 195],
    [566, 112],
  ]) {
    box(x, y, 94, 3, paper)
    box(x + 26, y - 6, 47, 3, paper)
  }
  for (let i = 0; i < 3; i++) {
    const x = 409 + i * 23
    const y = 125 - (i % 2) * 12
    line('M' + x + ' ' + y + 'q5 0 9 5q4 -6 10 -5', dark, 2.7)
  }
  shape('M39 199L113 202L201 192L263 204L328 199L420 206L524 168L633 175L733 147L780 182V339H39Z', haze)
  // A different skyline and shoreline for each stop.
  if (stop === 'Peak') {
    const mountain = 'M318 236Q480 199 537 125L574 125Q653 209 790 218V331H318Z'
    shape(mountain, far)
    shape(
      'M406 211Q491 184 537 125L574 125Q590 142 608 154L578 144L598 166L560 145L549 180L540 150L514 173L517 162Z',
      paper,
    )
    shape('M564 161L596 190L607 182L660 207L770 215V280H543Z', dark)
    shape('M34 215L118 207L256 232L324 218L442 232L583 204L653 223L793 189V328H34Z', far)
    shape('M248 328L414 247L504 240L532 233L593 253L645 247L704 218L780 228V333Z', haze)
    shape('M39 329L135 294L224 315L441 258L504 255L645 287L754 235L780 239V336Z', far)
    shape('M628 335L682 302L769 277L780 270V331Z', dark)
    line('M582 332Q559 310 621 289T622 265', paper, 4)
    for (let x = 565; x < 723; x += 29) {
      const y = 258 + Math.sin(x) * 12
      box(x, y, 5, 5, red)
      box(x + 7, y, 9, 5, paper)
    }
  } else {
    shape(
      'M39 204L156 198L297 217L379 200L426 212L507 168L577 204L619 195L667 211L728 184L790 203V329H39Z',
      far,
    )
    box(40, 222, 738, 103, haze)
    for (let i = 0; i < 22; i++) {
      const w = 36 + ((i * 73) % 85)
      box(650 - w / 2 + Math.sin(i) * 13, 226 + i * 5, w, 2, paper)
      box(470 + ((i * 37) % 162), 225 + i * 5, 24, 2, far)
    }
    if (stop === 'Lake') {
      shape('M564 242L594 229L690 212L739 187L785 186V242Z', dark)
      shape('M522 276H558L549 283H529Z', dark)
      shape('M539 272V238L521 272ZM542 272V248L556 272Z', paper)
    } else {
      shape('M498 278L547 247L615 231L623 225L706 221L780 190V332H700L661 272Z', dark)
      shape('M621 232L631 165H653L663 232Z', paper)
      shape('M625 201H658L660 216H623ZM629 175H655L657 188H627Z', red)
      box(625, 148, 34, 19, dark)
      box(630, 151, 24, 10, paper)
      shape('M620 148L642 132L664 148Z', dark)
      box(620, 165, 44, 6, dark)
    }
  }
  // Bridge and three linked carriages.
  box(32, 282, 435, 10, dark)
  for (let x = 85; x < 440; x += 18) disc(x, 287, 1.3, paper)
  for (let x = 54; x < 456; x += 54) {
    box(x, 292, 7, 40, dark)
    line('M' + x + ' 292l32 36m-25 0l36 -36', dark, 3)
  }
  shape('M406 331L454 285L489 270L523 298L581 330Z', dark)
  for (let i = 0; i < 3; i++) {
    const x = 81 + 111 * i
    c.save()
    c.translate(x, 235)
    box(0, 0, 107, 41, dark)
    box(3, 3, 101, 35, red)
    box(3, 6, 101, 24, paper)
    box(26, -6, 54, 6, dark)
    for (let j = 0; j < 6; j++) {
      const left = 8 + j * 16
      box(left, 10, 12, 15, dark)
      line('M' + (left + 1) + ' 21l9 -10', far)
    }
    for (const wheel of [21, 87]) disc(wheel, 42, 5, dark)
    if (i === 2) {
      box(89, 3, 15, 26, dark)
      box(93, 8, 10, 16, sky)
      disc(97, 33, 3, paper)
    }
    c.restore()
  }
  for (const [x, y, h] of [
    [46, 330, 120],
    [85, 334, 86],
    [128, 349, 60],
    [730, 336, 103],
    [770, 330, 159],
    [702, 340, 73],
    [476, 289, 54],
  ]) {
    for (let i = 0; i < 4; i++) {
      const half = h * (0.09 + i * 0.038)
      const top = y - h + i * h * 0.2
      shape('M' + x + ' ' + top + 'l' + half + ' ' + h * 0.44 + 'h' + -2 * half + 'Z', dark)
    }
  }
  label(destinations[stop], 58, 177, 76, dark, 'TicketSerif', 335)
  c.restore()
  line('M40 85H778V325H40Z', dark, 3)

  label('PASSENGER', 46, 355, 18, red)
  label(name, 44, 405, face === 'Caveat' ? 61 : 49, dark, faces[face], 477)
  line('M547 341V411M662 341V411', red, 1.5)
  c.textAlign = 'center'
  label('CAR', 604, 355, 18, red)
  label('0' + number, 604, 404, 46)
  label('SEAT', 721, 355, 18, red)
  label('0' + ((Number(serial) % 9) + 1) + 'A', 721, 404, 44)

  // Detachable souvenir stub and front elevation of the train.
  c.setLineDash([5, 6])
  line('M801 0V450', dark, 2)
  c.setLineDash([])
  label('SOUVENIR', 889, 64, 23, red)
  line('M823 85H956M823 325H956', dark, 3)
  disc(889, 177, 66, red)
  line('M849 219L862 206H916L929 219M861 213H917', paper, 4)
  box(879, 135, 20, 6, paper)
  c.beginPath()
  c.roundRect(856, 144, 66, 61, 9)
  c.fillStyle = paper
  c.fill()
  for (const x of [862, 892]) {
    box(x, 152, 25, 27, red)
    disc(x + 12, 192, 5, red)
  }
  label('ROUTE 0' + number, 889, 291, 24)
  label('No. ' + serial, 889, 378, 25, red, 'DM', 138)
  c.globalCompositeOperation = 'destination-out'
  for (const x of [0, 801, 1000]) for (const y of [0, 450]) disc(x, y, 16, dark)
  for (let y = 41; y < 425; y += 24) disc(801, y, 3.5, dark)
  for (const x of [0, 1000]) disc(x, 225, 14, dark)
  c.globalCompositeOperation = 'source-over'
}

export default function TicketLab({ onDiscover }: { onDiscover: () => void }) {
  const [passenger, setPassenger] = useState('')
  const name = passenger.trim() || 'Traveler'
  const [stop, setStop] = useState<Stop>('Peak')
  const [ink, setInk] = useState<Ink>('Vermilion')
  const [face, setFace] = useState<Face>('Fraunces')
  const [error, setError] = useState(false)
  const [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>('loading')
  const preview = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    let active = true
    Promise.all(Object.values(faces).map((f) => document.fonts.load('700 50px ' + f)))
      .then(() => {
        if (active) setStatus('ready')
      })
      .catch(() => {
        if (active) setStatus('fallback')
      })
    return () => {
      active = false
    }
  }, [])
  useEffect(() => {
    printTicket(preview.current!, name, stop, ink, face)
  }, [name, stop, ink, face, status])
  function download() {
    preview.current!.toBlob((blob) => {
      if (blob) {
        downloadBlob(blob, 'ticket-' + stop.toLowerCase() + '.png')
        onDiscover()
      }
      setError(!blob)
    })
  }
  return (
    <div className="ticket-lab">
      <canvas
        width="2000"
        height="900"
        ref={preview}
        role="img"
        aria-label={
          destinations[stop] + ' souvenir ticket for ' + name + ' in ' + ink + ' ink, set in ' + face
        }
      />
      <label>
        Passenger name
        <input
          placeholder="Traveler"
          value={passenger}
          maxLength={24}
          onChange={(e) => setPassenger(e.currentTarget.value)}
        />
      </label>
      <div className="ticket-tools">
        <div role="group" aria-label="Destination">
          {stops.map((s) => (
            <button key={s} aria-pressed={stop === s} onClick={() => setStop(s)}>
              {s}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Ink">
          {(Object.keys(inks) as Ink[]).map((t) => (
            <button key={t} aria-pressed={ink === t} onClick={() => setInk(t)}>
              <i style={{ background: inks[t][1] }} />
              {t}
            </button>
          ))}
        </div>
      </div>
      <div className="ticket-tools">
        <div role="group" aria-label="Typeface">
          {(Object.keys(faces) as Face[]).map((f) => (
            <button
              key={f}
              style={{ fontFamily: faces[f] }}
              aria-pressed={face === f}
              onClick={() => setFace(f)}
            >
              {f}
            </button>
          ))}
        </div>
        <button className="save-ticket" disabled={status === 'loading'} onClick={download}>
          <Download size={17} /> Save PNG
        </button>
      </div>
      {status === 'fallback' && (
        <p role="status">A typeface is unavailable. Your ticket uses a substitute.</p>
      )}
      {error && <p role="alert">Couldn’t save the ticket. Please try again.</p>}
    </div>
  )
}
