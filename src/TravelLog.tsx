import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  Code2,
  Download,
  Layers,
  Mail,
  Map,
  Mountain,
  Music2,
  Puzzle,
  Send,
  Sparkles,
  Stamp as StampIcon,
  Telescope,
  Ticket,
  Trees,
} from 'lucide-react'
import { Panel } from './Panel'
import { stamps, stops, TravelContext, unlockAt, useTravel, type Stamp } from './travel'
import './travel.css'

const RouteMap = lazy(() => import('./RouteMap'))

const emblems = {
  notes: BookOpen,
  resource: Bookmark,
  project: Code2,
  trail: Trees,
  loop: Music2,
  print: Mountain,
  ticket: Ticket,
  flight: Send,
  starfall: Telescope,
  pairs: Layers,
  puzzle: Puzzle,
  card: Mail,
}
type Wallpaper = [file: string, caption: string, portrait?: string]
const wallpapers: Wallpaper[] = [
  ['meadow', 'Through the meadow', 'portrait'],
  ['rail', 'The valley line'],
  ['coast', 'Salt air'],
  ['dusk', 'Afterglow'],
  ['moonlight', 'Midnight walk', 'moonlight-portrait'],
  ['train', 'The last train'],
  ['beacon', 'Guiding light'],
]
const observatory: Wallpaper = ['observatory', 'Above the clouds']
const starfall: Wallpaper = ['starfall', 'Starfall', 'starfall-tall']

export function LogButton({ map = false }: { map?: boolean }) {
  const { openLog, openMap, collection } = useTravel()
  return (
    <button
      className="log-button"
      aria-haspopup="dialog"
      data-activity={map ? 'map' : undefined}
      onClick={map ? openMap : openLog}
      aria-keyshortcuts={map ? undefined : 'Control+k Meta+k'}
    >
      {map ? (
        <svg
          className="folded-map"
          aria-hidden="true"
          viewBox="0 0 44 40"
          fill="none"
          stroke="#122c42"
          strokeWidth="2"
          strokeLinejoin="round"
        >
          <path d="m2 14 13-6 14 5 11-4 2 22-13 5-15-5-12 6Z" fill="#fff3ba" />
          <path d="m3 25 12-10 14 4 10-6 1 8-12 6-13-5-12 8Z" fill="#92cc74" stroke="none" />
          <path d="m3 31 12-8 13 5 13-6v8l-12 5-15-5-11 5Z" fill="#83ceed" stroke="none" />
          <path d="M15 9 14 31m15-16v21" opacity=".58" />
          <path d="M31 1a8 8 0 0 1 8 8q0 5-8 14-8-9-8-14a8 8 0 0 1 8-8Z" fill="#fa6845" />
          <circle cx="31" cy="9" r="3" stroke="none" fill="#fff9ed" />
        </svg>
      ) : (
        <Map size={19} />
      )}{' '}
      Travel log
      {collection.length > 0 && (
        <span>
          {collection.length}
          <span className="sr-only"> stamps</span>
        </span>
      )}
    </button>
  )
}

function Album({ scenes, bonus }: { scenes: Wallpaper[]; bonus: boolean }) {
  const count = scenes.length
  const [current, select] = useState(bonus ? count - 1 : 0)
  const [file, caption, portrait] = scenes[current]
  const next = useCallback((step: number) => select((i) => (i + step + count) % count), [count])
  useEffect(() => {
    function navigate(event: KeyboardEvent) {
      if (event.altKey || event.metaKey || event.ctrlKey) return
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault()
        next(event.key === 'ArrowLeft' ? -1 : 1)
      }
    }
    document.addEventListener('keydown', navigate)
    return () => document.removeEventListener('keydown', navigate)
  }, [next])
  return (
    <div className="album">
      <img key={file} src={'./images/' + file + '.webp'} alt={caption} />
      <div className="album-nav">
        <span className="script" aria-live="polite">
          {caption}
        </span>
        <button aria-label="Previous wallpaper" onClick={() => next(-1)}>
          <ArrowLeft size={20} />
        </button>
        <span>
          {current + 1} / {count}
        </span>
        <button aria-label="Next wallpaper" onClick={() => next(1)}>
          <ArrowRight size={20} />
        </button>
      </div>
      <div className="downloads">
        <a className="pill" href={'./images/' + file + '.webp'} download>
          <Download /> Save wallpaper
        </a>
        {portrait && (
          <a href={'./images/' + portrait + '.webp'} download>
            Phone size <Download size={16} />
          </a>
        )}
      </div>
    </div>
  )
}

type Page = 'map' | 'stamps'
function Log({ start, dismiss }: { start: Page; dismiss: () => void }) {
  const { collection } = useTravel()
  const unlocked = collection.length >= unlockAt
  const complete = collection.length === stamps.length
  const scenes = [...wallpapers]
  if (unlocked) scenes.push(observatory)
  if (complete) scenes.push(starfall)
  const [tab, setTab] = useState<Page | 'gallery' | 'bonus'>(start)
  return (
    <Panel title="Travel log" dismiss={dismiss}>
      <div className="log-tabs">
        <button aria-pressed={tab === 'map'} onClick={() => setTab('map')}>
          Map
        </button>
        <button aria-pressed={tab === 'stamps'} onClick={() => setTab('stamps')}>
          Stamps{' '}
          <span>
            {collection.length} / {stamps.length}
          </span>
        </button>
        <button aria-pressed={tab === 'gallery' || tab === 'bonus'} onClick={() => setTab('gallery')}>
          Wallpapers
        </button>
      </div>
      {tab === 'map' ? (
        <Suspense
          fallback={
            <p className="panel-load" role="status">
              Unfolding the map…
            </p>
          }
        >
          <RouteMap dismiss={dismiss} />
        </Suspense>
      ) : tab !== 'stamps' ? (
        <Album bonus={tab === 'bonus'} scenes={scenes} />
      ) : (
        <>
          <p className="log-intro">
            {complete
              ? 'Every stamp collected! The Starfall wallpapers are yours.'
              : 'Choose a stamp to visit its chapter.'}
          </p>
          <nav className="stamp-sheet" aria-label="Stamp collection">
            {stamps.map((id, i) => {
              const [action, chapter] = stops[id]
              const Icon = emblems[id]
              const earned = collection.includes(id)
              return (
                <a href={'#' + chapter} key={id} data-earned={earned} onClick={dismiss}>
                  <span className="seal" style={{ rotate: (i % 2 ? 7 : -9) + 'deg' }}>
                    <svg viewBox="0 0 80 80" aria-hidden="true">
                      <circle
                        cx="40"
                        cy="40"
                        r="37"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="4"
                        strokeDasharray="4 2.46"
                      />
                      <circle
                        cx="40"
                        cy="40"
                        r="32"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.4"
                      />
                      <path d="M36 14h8M36 66h8M14 36v8M66 36v8" stroke="currentColor" strokeWidth="2" />
                    </svg>
                    <Icon size={32} strokeWidth={1.7} />
                    {earned && <Check size={18} strokeWidth={3} />}
                  </span>
                  {action}
                  <span className="sr-only">{earned ? 'collected' : 'to collect'}</span>
                </a>
              )
            })}
          </nav>
          {unlocked && !complete && (
            <p className="log-next">All {stamps.length} unlock the Starfall wallpapers.</p>
          )}
          {unlocked ? (
            <button className="log-bonus" onClick={() => setTab('bonus')}>
              <Sparkles size={19} />{' '}
              {complete ? 'View the Starfall wallpapers' : 'View the observatory wallpaper'}{' '}
              <ArrowRight size={18} />
            </button>
          ) : (
            <p className="log-goal">Collect any three stamps to unlock a secret wallpaper.</p>
          )}
        </>
      )}
    </Panel>
  )
}

const key = 'trace.stamps'
function loadStamps() {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(key) || '[]')
    if (Array.isArray(list)) return stamps.filter((item) => list.includes(item))
  } catch {
    /* Storage can be disabled. */
  }
  return []
}

export function TravelLog({ children }: { children: ReactNode }) {
  const [collection, setCollection] = useState(loadStamps)
  const [open, setOpen] = useState<Page>()
  const [notice, setNotice] = useState(false)
  const timer = useRef(0)
  const openLog = useCallback(() => {
    setNotice(false)
    setOpen('stamps')
  }, [])
  const openMap = useCallback(() => {
    setNotice(false)
    setOpen('map')
  }, [])
  const collect = useCallback((id: Stamp) => {
    setCollection((list) => (list.includes(id) ? list : [...list, id]))
  }, [])
  // Starfall is a separate page. A saved score (including zero) marks a finished round.
  useEffect(() => {
    function checkStarfall() {
      try {
        if (localStorage.getItem('trace.starfall.best') !== null) collect('starfall')
      } catch {
        /* Storage can be disabled. */
      }
    }
    checkStarfall()
    window.addEventListener('pageshow', checkStarfall)
    window.addEventListener('storage', checkStarfall)
    return () => {
      window.removeEventListener('pageshow', checkStarfall)
      window.removeEventListener('storage', checkStarfall)
    }
  }, [collect])
  const previous = useRef(collection)
  useEffect(() => {
    if (previous.current === collection) return
    previous.current = collection
    try {
      localStorage.setItem(key, JSON.stringify(collection))
    } catch {
      /* Session only */
    }
    // Wait until the activity has closed so the notice never interrupts a game.
    const modal = document.querySelector('dialog[open]')
    function show() {
      window.clearTimeout(timer.current)
      setNotice(true)
      timer.current = window.setTimeout(() => setNotice(false), 3200)
    }
    if (modal) modal.addEventListener('close', show, { once: true })
    else show()
    return () => modal?.removeEventListener('close', show)
  }, [collection])
  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === 'k' &&
        !document.querySelector('dialog[open]')
      ) {
        event.preventDefault()
        openLog()
      }
    }
    document.addEventListener('keydown', shortcut)
    return () => {
      window.clearTimeout(timer.current)
      document.removeEventListener('keydown', shortcut)
    }
  }, [openLog])
  const message =
    collection.length === stamps.length
      ? 'Starfall wallpapers unlocked'
      : collection.length === unlockAt
        ? 'Secret wallpaper unlocked'
        : 'Stamp collected · ' + collection.length + ' / ' + stamps.length
  return (
    <TravelContext.Provider value={{ collection, collect, openLog, openMap }}>
      {children}
      {open && <Log start={open} dismiss={() => setOpen(undefined)} />}
      {notice && (
        <div role="status" className="log-notice">
          <span>
            <StampIcon size={16} />
            {message}
          </span>
          <button onClick={openLog} aria-haspopup="dialog">
            <StampIcon size={18} />
            {message}
            <ArrowRight size={16} />
          </button>
        </div>
      )}
    </TravelContext.Provider>
  )
}
