import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Expand, X } from 'lucide-react'
import { useTravel } from './travel'
import { useReducedMotion } from './preference'
import { projects, type Project } from './profile'
import { ProjectDemo } from './ProjectDemo'
import { Label } from './Design'
import { goTo, ScrollTrigger } from './motion'

const title = (project: Project) =>
  project.name || 'Project ' + String(projects.indexOf(project) + 1).padStart(2, '0')

function Details({ project, dismiss }: { project: Project; dismiss: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const panel = ref.current!
    panel.showModal()
    return () => panel.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby="case-title"
      data-lenis-prevent
      onCancel={dismiss}
      onClick={(event) => {
        if (event.target === event.currentTarget) dismiss()
      }}
    >
      <article>
        <button className="close round" aria-label="Close project" onClick={dismiss}>
          <X />
        </button>
        <img src={project.image} alt={project.alt} />
        <div className="case-content">
          <h3 id="case-title">{title(project)}</h3>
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
          <div className="flex gap-6">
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
  const start = useRef([0, 0])
  const [selected, setSelected] = useState<Project>()
  const [index, setIndex] = useState(0)
  const stacked = useReducedMotion() || projects.length === 1

  useLayoutEffect(() => {
    if (stacked) return
    const film = reel.current!
    function move({ progress }: ScrollTrigger) {
      // Pause briefly at each end so the covers can be read while pinned.
      const offset = Math.max(0, Math.min(1, (progress - 0.1) / 0.8)) * (projects.length - 1)
      film.style.transform = `translate3d(${-100 * offset}%,0,0)`
      Array.from(film.children).forEach((item, i) => {
        const distance = Math.min(Math.abs(i - offset), 1)
        const image = item.querySelector('img')!
        image.style.transform = `scale(${1 + distance * 0.2})`
      })
      setIndex(Math.round(offset))
    }
    const scroll = ScrollTrigger.create({
      trigger: stage.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: move,
      onRefresh: move,
    })
    return () => {
      scroll.kill()
      film.style.transform = ''
      film.querySelectorAll('img').forEach((img) => (img.style.transform = ''))
    }
  }, [stacked])

  function advance(direction: number) {
    const next = index + direction
    if (next < 0 || next >= projects.length || stacked) return
    const element = stage.current!
    const range = element.offsetHeight - element.firstElementChild!.clientHeight
    goTo(element.offsetTop + range * (0.07 + (0.86 * next) / (projects.length - 1)))
  }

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
              <span aria-live="polite">
                {index + 1} / {projects.length}
              </span>
              <button
                className="round"
                aria-label="Previous project"
                aria-disabled={!index}
                onClick={() => advance(-1)}
              >
                <ArrowLeft />
              </button>
              <button
                className="round"
                aria-label="Next project"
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
          onTouchStart={(event) => {
            start.current = [event.touches[0].clientX, event.touches[0].clientY]
          }}
          onTouchEnd={(event) => {
            const dx = event.changedTouches[0].clientX - start.current[0]
            const dy = event.changedTouches[0].clientY - start.current[1]
            if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 2) advance(dx < 0 ? 1 : -1)
          }}
        >
          {projects.map((project, i) => (
            <div className="frame" key={project.image}>
              <button
                className="cover"
                aria-haspopup="dialog"
                tabIndex={stacked || i === index ? 0 : -1}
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
