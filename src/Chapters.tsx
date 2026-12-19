import { Fragment, useState, useSyncExternalStore } from 'react'
import { motion } from 'motion/react'
import {
  AppWindow,
  ArrowUp,
  ArrowUpRight,
  Braces,
  Check,
  ChevronRight,
  CaseSensitive,
  Database,
  Download,
  FileText,
  Lightbulb,
  Link2,
  PenTool,
  Server,
  Wrench,
} from 'lucide-react'
import { Breeze, Label, Sun } from './Design'
import { LogButton } from './TravelLog'
import { FieldNotes } from './FieldNotes'
import { Postcard } from './Postcard'
import { scenery } from './scene'
import { journey, profile, skills } from './profile'
import { ResourceLinks, ResourceLibrary } from './Resources'
import { PaletteButton } from './PaletteButton'
import { Activity } from './Activities'
import './toolkit.css'

export function About({ night }: { night: boolean }) {
  return (
    <section id="about" className="about spread" aria-labelledby="about-title">
      <div className="snapshot">
        <figure>
          <div className="crop">
            <img
              loading="lazy"
              className="desk"
              src={night ? scenery.night.desk : scenery.day.desk}
              alt="A study desk looking out over the valley"
            />
          </div>
          <figcaption className="script">Where ideas take shape.</figcaption>
        </figure>
      </div>
      <div className="notes">
        <Label>01 / About me</Label>
        <h2 id="about-title">
          Behind the
          <br />
          <em>code.</em>
        </h2>
        {profile.about.map((line) => (
          <p className="thought" key={line}>
            {line}
          </p>
        ))}
        <div className="about-links">
          <FieldNotes />
          <a className="overview-link" href="./overview/">
            <FileText size={20} />
            Portfolio overview
          </a>
        </div>
      </div>
    </section>
  )
}

const narrowScreen = matchMedia('(max-width: 740px)')
function watchLayout(change: () => void) {
  narrowScreen.addEventListener('change', change)
  return () => narrowScreen.removeEventListener('change', change)
}

const symbols = [Braces, AppWindow, Server, Database, Wrench, Lightbulb, PenTool, CaseSensitive]

export function Skills() {
  const [current, select] = useState(0)
  const active = skills[current]
  const [printing, setPrinting] = useState(false)
  const narrow = useSyncExternalStore(watchLayout, () => narrowScreen.matches)
  // On a phone show the links directly after the selected category, in tap
  // and keyboard order. Wider layouts have room beside the category list.
  const links = (
    <div className="skill-sources" id="skill-sources">
      {active.items.map((item) => (
        <div key={item.name}>
          <strong>{item.name}</strong>
          <ResourceLinks item={item} />
        </div>
      ))}
    </div>
  )
  return (
    <section className="skills spread" id="skills" aria-labelledby="skill-title">
      <div>
        <Label>02 / Skills</Label>
        <h2 id="skill-title">Project toolkit.</h2>
        <div className="skill-actions">
          <ResourceLibrary />
          <PaletteButton />
        </div>
        <div className="skill-list" role="group" aria-label="Skill categories">
          {skills.map(({ name }, index) => {
            const Icon = symbols[index]
            return (
              <Fragment key={name}>
                <button
                  className="flex items-center w-full"
                  aria-pressed={current === index}
                  aria-controls="skill-sources skill-example"
                  onClick={() => select(index)}
                >
                  <Icon aria-hidden="true" />
                  {name}
                  <ChevronRight className="ml-auto" aria-hidden="true" />
                </button>
                {narrow && current === index && links}
              </Fragment>
            )
          })}
        </div>
      </div>
      <div id="skill-example" className="skill-example" aria-live="polite">
        <div className="system">
          <div className="orbit">
            {symbols.map((Icon, i) => (
              <button
                key={i}
                tabIndex={-1}
                style={{ rotate: (i * 360) / skills.length + 'deg' }}
                onClick={() => select(i)}
                aria-label={skills[i].name}
                aria-pressed={current === i}
              >
                <Icon style={{ rotate: (-i * 360) / skills.length + 'deg' }} />
              </button>
            ))}
          </div>
          <motion.div
            key={current}
            initial={{ scale: 0.94 }}
            animate={{ scale: 1 }}
            className="planet"
            data-many={active.items.length > 2}
          >
            <Sun className="w-7" />
            <h3>{active.name}</h3>
            <p>
              {active.items.map(({ name, guide }) => (
                <a
                  key={name}
                  href={guide}
                  target="_blank"
                  rel="noreferrer"
                  title={'Open the official ' + name + ' reference'}
                >
                  {name}
                </a>
              ))}
            </p>
          </motion.div>
        </div>
        <p>
          {active.example}
          {active.name === 'Fonts & Icons' && (
            <>
              {' '}
              <button className="try-ticket" aria-haspopup="dialog" onClick={() => setPrinting(true)}>
                Try Ticket press
              </button>
            </>
          )}
        </p>
        {!narrow && links}
      </div>
      {printing && <Activity name="ticket" dismiss={() => setPrinting(false)} />}
    </section>
  )
}

export function Journey({ night }: { night: boolean }) {
  return (
    <section id="journey" className="journey spread" aria-labelledby="journey-title">
      <div className="stop">
        <Label>05 / Journey</Label>
        <h2 id="journey-title">On the way.</h2>
        <div className="rail crop">
          <img
            src={night ? scenery.night.train : scenery.day.train}
            alt="An orange train crossing a bridge over the lake"
            loading="lazy"
          />
        </div>
      </div>
      <ol className="path">
        {journey.map((step) => (
          <li key={step.title}>
            <span className="pin">
              <Sun />
            </span>
            <div className="station">
              <p className="script">{step.label}</p>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

export function Contact({ night }: { night: boolean }) {
  const [status, setStatus] = useState('')
  async function copy() {
    const link = new URL('.', window.location.href).href
    try {
      await navigator.clipboard.writeText(link)
      setStatus('Link copied')
    } catch {
      setStatus(link)
    }
    setTimeout(() => setStatus(''), 2500)
  }
  return (
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <img className="night" src="./images/dusk.webp" loading="lazy" alt="" />
      <Breeze night />
      <div className="invitation">
        <Label>07 / Contact</Label>
        <h2 id="contact-title">Let’s talk.</h2>
        <p className="script">What are you working on?</p>
        <div className="contact-links flex flex-wrap items-center gap-x-7 gap-y-4">
          {profile.email && (
            <div className="flex items-center gap-3">
              <a href={'mailto:' + profile.email}>{profile.email}</a>
            </div>
          )}
          <a className="pill magnetic" href={profile.github} target="_blank" rel="noreferrer">
            GitHub <ArrowUpRight />
          </a>
          <button className="copy-site" onClick={copy}>
            {status === 'Link copied' ? <Check size={19} /> : <Link2 size={19} />}
            {status === 'Link copied' ? status : 'Copy site link'}
          </button>
          <Postcard night={night} />
          <LogButton />
          {profile.linkedin && (
            <a href={profile.linkedin} target="_blank" rel="noreferrer">
              LinkedIn <ArrowUpRight />
            </a>
          )}
          {profile.resume ? (
            <a href={profile.resume} download>
              Résumé <Download />
            </a>
          ) : (
            <a className="copy-site" href="./vickoji-portfolio.pdf" download>
              <Download size={19} /> Portfolio PDF
            </a>
          )}
        </div>
        <p role="status" className={status === 'Link copied' ? 'sr-only' : 'copy-feedback'}>
          {status}
        </p>
      </div>
      <footer className="flex items-center justify-between">
        <span className="flex gap-3 items-center">
          <Sun className="w-6" />© {new Date().getFullYear()} {profile.name}
        </span>
        <a className="flex items-center gap-2" href="#home">
          Back to top <ArrowUp size={17} />
        </a>
      </footer>
    </section>
  )
}
