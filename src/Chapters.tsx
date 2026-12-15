import { useState } from 'react'
import { motion } from 'motion/react'
import {
  AppWindow,
  ArrowUp,
  ArrowUpRight,
  Braces,
  Check,
  Copy,
  Database,
  Download,
  Lightbulb,
  Server,
  Wrench,
} from 'lucide-react'
import { Breeze, Label, Sun } from './Design'
import { journey, profile, skills } from './profile'

export function About() {
  return (
    <section id="about" className="about spread" aria-labelledby="about-title">
      <div className="snapshot">
        <figure>
          <div className="crop">
            <img
              loading="lazy"
              className="desk"
              src="./images/desk.webp"
              alt="A sunny study desk looking out over the valley"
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
            {line.split(' ').map((word, i) => (
              <span key={i}>{word} </span>
            ))}
          </p>
        ))}
      </div>
    </section>
  )
}

const symbols = [Braces, AppWindow, Server, Database, Wrench, Lightbulb]

export function Skills() {
  const [current, select] = useState(0)
  const active = skills[current]
  return (
    <section className="skills spread" id="skills" aria-labelledby="skill-title">
      <div>
        <Label>02 / Skills</Label>
        <h2 id="skill-title">My toolkit.</h2>
        <div className="skill-list" role="group" aria-label="Skill categories">
          {skills.map(({ name }, index) => {
            const Icon = symbols[index]
            return (
              <button
                key={name}
                className="flex items-center w-full"
                aria-pressed={current === index}
                onClick={() => select(index)}
              >
                <Icon aria-hidden="true" />
                {name}
                <ArrowUpRight className="ml-auto" />
              </button>
            )
          })}
        </div>
      </div>
      <div className="system" aria-live="polite">
        <div className="orbit">
          {symbols.map((Icon, i) => (
            <button
              key={i}
              tabIndex={-1}
              style={{ rotate: i * 60 + 'deg' }}
              onClick={() => select(i)}
              aria-label={skills[i].name}
              aria-pressed={current === i}
            >
              <Icon style={{ rotate: -i * 60 + 'deg' }} />
            </button>
          ))}
        </div>
        <motion.div
          key={current}
          initial={{ scale: 0.85, opacity: 0.1 }}
          animate={{ scale: 1, opacity: 1 }}
          className="planet"
        >
          <Sun className="w-7" />
          <h3>{active.name}</h3>
          <p>{active.items.length ? active.items.join(' · ') : 'Skill details coming soon'}</p>
        </motion.div>
      </div>
    </section>
  )
}

export function Journey() {
  return (
    <section id="journey" className="journey spread" aria-labelledby="journey-title">
      <div className="stop">
        <Label>04 / Journey</Label>
        <h2 id="journey-title">On the way.</h2>
        <div className="rail crop">
          <img
            src="./images/rail.webp"
            alt="An orange train crossing a bridge over the lake at sunset"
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

export function Contact() {
  const [status, setStatus] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email)
      setStatus('Copied')
    } catch {
      setStatus('Select the email address to copy it')
    }
    setTimeout(() => setStatus(''), 2500)
  }
  return (
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <img className="night" src="./images/dusk.webp" loading="lazy" alt="" />
      <Breeze night />
      <div className="invitation">
        <Label>05 / Contact</Label>
        <h2 id="contact-title">Let’s talk.</h2>
        <p className="script">What are you working on?</p>
        <div className="contact-links flex flex-wrap items-center gap-x-7 gap-y-4">
          {profile.email && (
            <div className="flex items-center gap-3">
              <a href={'mailto:' + profile.email}>{profile.email}</a>
              <button aria-label="Copy email" onClick={copy}>
                {status === 'Copied' ? <Check /> : <Copy />}
              </button>
              <span role="status">{status}</span>
            </div>
          )}
          <a className="pill magnetic" href={profile.github} target="_blank" rel="noreferrer">
            GitHub <ArrowUpRight />
          </a>
          {profile.linkedin && (
            <a href={profile.linkedin} target="_blank" rel="noreferrer">
              LinkedIn <ArrowUpRight />
            </a>
          )}
          {profile.resume && (
            <a href={profile.resume} download>
              Résumé <Download />
            </a>
          )}
        </div>
        {(!profile.email || !profile.linkedin || !profile.resume) && (
          <p className="pending">
            {[!profile.email && 'Email', !profile.linkedin && 'LinkedIn', !profile.resume && 'Résumé']
              .filter(Boolean)
              .join(' · ')}{' '}
            — coming soon
          </p>
        )}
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
