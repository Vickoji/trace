import { useEffect, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowUpRight,
  Mail,
  Menu,
  Search,
  MoonStar,
  Sun as Daylight,
  LoaderCircle,
  X,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { scenery, type useScene } from './scene'
import { useMast } from './useMast'
import { profile } from './profile'
import { QuickFind } from './QuickFind'
import { LogButton } from './TravelLog'
import { Breeze, Plane, Sun } from './Design'

const links = ['About', 'Skills', 'Projects', 'Lab', 'Journey', 'Play']

export function Navigation({ night, loading, toggle }: ReturnType<typeof useScene>) {
  const [open, setOpen] = useState(false)
  const [finding, setFinding] = useState(false)
  const tucked = useMast(open)
  const finder = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (
        event.key !== '/' ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.isComposing ||
        event.defaultPrevented ||
        event.repeat
      )
        return
      if (
        document.querySelector('dialog[open]') ||
        (event.target instanceof Element &&
          event.target.closest('input,textarea,select,[contenteditable]'))
      )
        return
      event.preventDefault()
      finder.current?.focus({ preventScroll: true })
      finder.current?.click()
    }
    function resize() {
      if (innerWidth > 800) setOpen(false)
    }
    window.addEventListener('resize', resize)
    document.addEventListener('keydown', shortcut)
    return () => {
      window.removeEventListener('resize', resize)
      document.removeEventListener('keydown', shortcut)
    }
  }, [])
  const [active, setActive] = useState('home')
  const [away, setAway] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const sections = document.querySelectorAll('main > section[id]')
    const update = () => {
      let current = 'home'
      sections.forEach((section) => {
        if (section.getBoundingClientRect().top <= innerHeight * 0.36) current = section.id
      })
      setActive(current)
      setAway(scrollY > 65)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  function close() {
    setOpen(false)
  }
  return (
    <>
      <header
        data-section={active}
        data-tucked={tucked}
        className={`mast ${away || open ? 'solid' : ''}`}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && open) {
            close()
            trigger.current?.focus()
          }
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) close()
        }}
      >
        <div className="progress" />
        <div className="mast-inner flex items-center justify-between">
          <a
            className="brand inline-flex items-center"
            href="#home"
            onClick={close}
            aria-label={profile.name + ' home'}
          >
            <Sun />
            {profile.name}
          </a>
          <nav aria-label="Main" className="desktop-nav">
            {links.map((link) => (
              <a
                key={link}
                href={'#' + link.toLowerCase()}
                aria-current={active === link.toLowerCase() ? 'location' : undefined}
              >
                {link}
              </a>
            ))}
          </nav>
          <div className="nav-actions flex gap-4 items-center">
            <button
              ref={finder}
              className="change-scene find-button"
              aria-label="Quick find"
              aria-keyshortcuts="/"
              aria-haspopup="dialog"
              title="Quick find (/)"
              data-activity="find"
              onClick={() => {
                close()
                setFinding(true)
              }}
            >
              <Search />
            </button>
            <button
              className="change-scene"
              aria-label="Night mode"
              aria-pressed={night}
              aria-busy={loading}
              title={night ? 'Switch to daylight' : 'Explore at night'}
              onClick={(event) => {
                close()
                void toggle(event.currentTarget)
              }}
            >
              {loading ? <LoaderCircle className="animate-spin" /> : night ? <Daylight /> : <MoonStar />}
            </button>
            <a className="pill magnetic" href="#contact" onClick={close} aria-label="Get in touch">
              <span>Get in touch</span> <ArrowUpRight size={18} />
              <Mail className="contact-icon" />
            </a>
            <button
              ref={trigger}
              className="menu-toggle"
              onClick={() => setOpen(!open)}
              aria-label={open ? 'Close navigation' : 'Open navigation'}
              aria-expanded={open}
              aria-controls="mobile-nav"
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        <AnimatePresence>
          {open && (
            <motion.nav
              key="menu"
              id="mobile-nav"
              data-lenis-prevent
              aria-label="Mobile"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {links.map((link) => (
                <a key={link} href={'#' + link.toLowerCase()} onClick={close}>
                  {link}
                  <ArrowUpRight />
                </a>
              ))}
              <LogButton
                beforeOpen={() => {
                  trigger.current?.focus({ preventScroll: true })
                  close()
                }}
              />
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
      {finding && <QuickFind dismiss={() => setFinding(false)} />}
    </>
  )
}

export function Hero({ night }: { night: boolean }) {
  const landscape = night ? scenery.night : scenery.day
  return (
    <section className="hero" id="home" aria-label="Introduction">
      <picture className="landscape">
        <source media="(aspect-ratio < 1/1)" srcSet={landscape.tall} />
        <img src={landscape.wide} alt="" fetchPriority="high" />
      </picture>
      <Breeze night={night} />
      <div className="intro">
        <div className="hello script">
          Hey, I’m
          <svg
            aria-hidden="true"
            viewBox="0 0 43 40"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.3"
            strokeLinecap="round"
          >
            <path d="M5 20Q7 12 7 5M14 24L26 10M20 33L37 28" />
          </svg>
        </div>
        <h1>
          <span style={{ marginRight: '.022em' }}>{profile.name[0]}</span>
          {profile.name.slice(1)}.
        </h1>
        <p>
          A <strong>Computer Science Engineering</strong> student
          <br className="wide-break" /> and developer building thoughtful digital
          <br className="wide-break" /> experiences for the web.
        </p>
        <div className="intro-actions">
          <a className="pill explore magnetic" href="#projects">
            View projects <ArrowDown size={19} strokeWidth={2.1} />
          </a>
          <LogButton map />
        </div>
      </div>
      <Plane />
      <div className="controls flex justify-between items-center">
        <a href="#about" className="scroll-more inline-flex items-center gap-3">
          <span className="grid place-items-center rounded-full">
            <ArrowDown size={19} />
          </span>
          Scroll to explore
        </a>
      </div>
    </section>
  )
}
