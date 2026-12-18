import { useEffectEvent, useLayoutEffect, useRef, useState, type Touch } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Expand, X } from 'lucide-react'
import { useTravel } from './travel'
import { useReducedMotion } from './preference'
import { projects, type Project } from './profile'
import { CopyLink } from './Panel'
import { ProjectDemo } from './ProjectDemo'
import { Label } from './Design'
import { goTo, ScrollTrigger } from './motion'
import './gallery.css'

const title = (project: Project) =>
  project.name || 'Project ' + String(projects.indexOf(project) + 1).padStart(2, '0')

// Hold both ends of the gallery still for the first and last tenth of the scroll.
const hold = 0.1
const travel = 1 - 2 * hold
const scrollRange = (element: HTMLElement) =>
  element.offsetHeight - element.firstElementChild!.clientHeight

function Details({ project, dismiss }: { project: Project; dismiss: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const panel = ref.current!
    const covers = panel.closest('.projects')!.querySelectorAll<HTMLButtonElement>('.cover')
    covers[projects.indexOf(project)]?.focus({ preventScroll: true })
    panel.showModal()
    return () => panel.close()
  }, [project])
  return (
    <dialog
      className="project-details"
      ref={ref}
      aria-labelledby="case-title"
      data-lenis-prevent
      onCancel={dismiss}
      onClick={(event) => {
        if (event.target === event.currentTarget) dismiss()
      }}
    >
      <div className="project-heading">
        <h3 id="case-title">{title(project)}</h3>
        <button className="round" aria-label="Close project" onClick={dismiss}>
          <X />
        </button>
      </div>
      <article>
        <img src={project.image} alt={project.alt} />
        <div className="case-content">
          <p>{project.description || 'Placeholder artwork. Project details will be added here.'}</p>
          <ProjectDemo project={project} />
          <dl>
            {project.contribution && (
              <>
                <dt>My contribution</dt>
                <dd>{project.contribution}</dd>
              </>
            )}
            <dt>Technologies</dt>
            <dd>{project.technologies?.join(', ') || 'Coming soon'}</dd>
            <dt>Key features</dt>
            <dd>{project.features?.join(' · ') || 'Coming soon'}</dd>
          </dl>
          <div className="project-links flex gap-6">
            {project.github ? (
              <a href={project.github} target="_blank" rel="noreferrer">
                GitHub <ArrowUpRight />
              </a>
            ) : (
              <span>GitHub link pending</span>
            )}
            {project.demo && (
              <a href={project.demo} target="_blank" rel="noreferrer">
                Live demo <ArrowUpRight />
              </a>
            )}
            <CopyLink id={'project/' + project.id} />
          </div>
        </div>
      </article>
    </dialog>
  )
}

export function Projects() {
  const { collect } = useTravel()
  const stage = useRef<HTMLElement>(null)
  const reel = useRef<HTMLDivElement>(null)
  const marker = useRef<HTMLElement>(null)
  const start = useRef<Touch | null>(null)
  const [selected, setSelected] = useState<Project>()
  const [index, setIndex] = useState(0)
  const stacked = useReducedMotion() || projects.length === 1

  function showCover(next: number, immediate = false) {
    if (next < 0 || next >= projects.length || stacked) return
    const element = stage.current!
    const top = element.getBoundingClientRect().top + window.scrollY
    goTo(top + scrollRange(element) * (hold + (travel * next) / (projects.length - 1)), immediate)
  }

  function advance(direction: number) {
    showCover(index + direction)
  }

  // Position the reel before opening a shared project. Only the current
  // cover is focusable, and the dialog returns to it when closed.
  const followProject = useEffectEvent((next: number) => {
    const cover = reel.current!.querySelectorAll<HTMLButtonElement>('.cover')[next]
    if (stacked) cover.scrollIntoView({ block: 'center' })
    else {
      ScrollTrigger.refresh()
      showCover(next, true)
      setIndex(next)
    }
    history.replaceState(history.state, '', '#projects')
    setSelected(projects[next])
    collect('project')
  })

  useLayoutEffect(() => {
    let mounted = true
    function visit() {
      const next = projects.findIndex(({ id }) => location.hash === '#project/' + id)
      if (next < 0) return
      document.fonts.ready.then(() => {
        if (
          mounted &&
          location.hash === '#project/' + projects[next].id &&
          !document.querySelector('dialog[open]')
        )
          followProject(next)
      })
    }
    visit()
    window.addEventListener('hashchange', visit)
    return () => {
      mounted = false
      window.removeEventListener('hashchange', visit)
    }
  }, [])

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    if (
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      selected
    )
      return
    const element = stage.current!
    if (event.target !== document.body && !element.contains(event.target as Node)) return
    const bounds = element.getBoundingClientRect()
    if (bounds.top > 1 || bounds.bottom < element.firstElementChild!.clientHeight - 1) return
    event.preventDefault()
    advance(event.key === 'ArrowLeft' ? -1 : 1)
  })

  useLayoutEffect(() => {
    if (stacked) return
    const element = stage.current!
    const indicator = marker.current!
    const images = reel.current!.querySelectorAll('img')
    function move({ progress }: ScrollTrigger) {
      // Scrub the indicator and artwork, but always settle on a full cover
      // without forcing the page to scroll to a snap point.
      const offset = Math.max(0, Math.min(1, (progress - hold) / travel)) * (projects.length - 1)
      indicator.style.transform = `translateX(${100 * offset}%)`
      images.forEach((image, i) => {
        const distance = Math.min(Math.abs(i - offset), 1)
        image.style.transform = `scale(${1 + distance * 0.2})`
      })
      setIndex(Math.round(offset))
    }
    const scroll = ScrollTrigger.create({
      trigger: element,
      start: 'top top',
      end: () => '+=' + scrollRange(element),
      onUpdate: move,
      onRefresh: move,
    })
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      scroll.kill()
      images.forEach((img) => (img.style.transform = ''))
    }
  }, [stacked])

  useLayoutEffect(() => {
    const film = reel.current!
    if (!stacked && film.contains(document.activeElement)) {
      film.querySelector<HTMLButtonElement>('.frame:not([inert]) .cover')?.focus({ preventScroll: true })
    }
  }, [index, stacked])

  return (
    <section
      ref={stage}
      className={`projects ${stacked ? 'stacked' : ''}`}
      id="projects"
      aria-labelledby="projects-title"
      style={stacked ? undefined : { height: `${100 + 115 * (projects.length - 1)}svh` }}
    >
      <div className="screen">
        <div className="gallery-heading flex items-end justify-between">
          <div>
            <Label>03 / Projects</Label>
            <h2 id="projects-title">Selected work.</h2>
          </div>
          {!stacked && (
            <div className="gallery-buttons flex items-center gap-3">
              <p className="gallery-hint">
                <ArrowDown aria-hidden="true" />
                {index === projects.length - 1 ? 'Keep scrolling' : 'Scroll or swipe'}
              </p>
              <div className="gallery-track" aria-hidden="true">
                <i ref={marker} style={{ width: `${100 / projects.length}%` }} />
              </div>
              <span aria-live="polite" aria-atomic="true">
                {index + 1} / {projects.length}
              </span>
              <button
                className="round"
                aria-label="Previous project"
                aria-keyshortcuts="ArrowLeft"
                aria-disabled={!index}
                onClick={() => advance(-1)}
              >
                <ArrowLeft />
              </button>
              <button
                className="round"
                aria-label="Next project"
                aria-keyshortcuts="ArrowRight"
                aria-disabled={index === projects.length - 1}
                onClick={() => advance(1)}
              >
                <ArrowRight />
              </button>
            </div>
          )}
        </div>
        <div
          ref={reel}
          className="reel"
          style={stacked ? undefined : { transform: `translateX(${-100 * index}%)` }}
          onTouchStart={(event) => {
            start.current = event.touches.length === 1 ? event.touches[0] : null
          }}
          onTouchCancel={() => {
            start.current = null
          }}
          onTouchEnd={(event) => {
            if (!start.current) return
            const dx = event.changedTouches[0].clientX - start.current.clientX
            const dy = event.changedTouches[0].clientY - start.current.clientY
            start.current = null
            if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 2) advance(dx < 0 ? 1 : -1)
          }}
        >
          {projects.map((project, i) => (
            <div className="frame" key={project.image} inert={!stacked && i !== index}>
              <button
                className="cover"
                aria-haspopup="dialog"
                onClick={() => {
                  setSelected(project)
                  collect('project')
                }}
              >
                <span className="crop">
                  <img alt="" loading="lazy" src={project.image} />
                  <span className="round expand">
                    <Expand />
                  </span>
                </span>
                <span
                  data-inactive={!stacked && i !== index}
                  className="caption flex justify-between items-center"
                >
                  <span>{title(project)}</span>
                  <span>
                    {project.name ? 'View project' : 'Placeholder'} <ArrowUpRight />
                  </span>
                </span>
              </button>
            </div>
          ))}
        </div>
      </div>
      {selected && <Details project={selected} dismiss={() => setSelected(undefined)} />}
    </section>
  )
}
