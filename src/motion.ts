import { useLayoutEffect } from 'react'
import { useReducedMotion } from './preference'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)
export { ScrollTrigger }

let scroll: Lenis | undefined

export function goTo(target: number | HTMLElement, immediate = false) {
  if (!scroll) {
    window.scrollTo(0, typeof target === 'number' ? target : target.offsetTop)
    return
  }
  // Fonts and responsive images can change page height before Lenis' debounced resize.
  scroll.resize()
  scroll.scrollTo(target, { immediate, duration: 1.05, easing: (t) => 1 - (1 - t) ** 4, force: true })
}

function anchorClick(event: MouseEvent) {
  if (
    event.defaultPrevented ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.button !== 0
  )
    return
  const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]')
  if (!link) return
  const destination = document.getElementById(link.hash.slice(1))
  if (!destination) return
  event.preventDefault()
  if (location.hash !== link.hash) history.pushState(null, '', link.hash)
  // Release the modal's focus trap before focusing a chapter from the map or search.
  link.closest<HTMLDialogElement>('dialog[open]')?.close()
  destination.tabIndex = -1
  destination.focus({ preventScroll: true })
  goTo(destination)
}

function storytelling() {
  const scrub = (trigger: string | Element, start = 'top bottom', end = 'bottom top') => ({
    trigger,
    start,
    end,
    scrub: true,
  })
  gsap.from('.intro > *', {
    y: 16,
    duration: 0.65,
    stagger: 0.09,
    ease: 'power3.out',
    clearProps: 'transform',
  })
  gsap.to('.landscape', {
    scale: 1.14,
    yPercent: 17,
    ease: 'none',
    scrollTrigger: scrub('.hero', 'top top'),
  })
  gsap.to('.intro', {
    '--shift': '-100px',
    scrollTrigger: scrub('.hero', 'top top', '60% top'),
  })
  gsap.to('.hero .flight', {
    xPercent: 95,
    yPercent: -140,
    rotation: -28,
    scrollTrigger: scrub('.hero', 'top top', '75% top'),
  })
  gsap.from('.snapshot figure', {
    rotation: -12,
    y: 80,
    scrollTrigger: scrub('.about', 'top 90%', 'top 15%'),
  })
  gsap.fromTo(
    '.desk',
    { scale: 1.2, yPercent: -6 },
    { scale: 1.08, yPercent: 3, ease: 'none', scrollTrigger: scrub('.about') },
  )
  // Keep the full text readable even when a visitor stops mid-scroll.
  document.querySelectorAll('h2, .thought').forEach((element) => {
    gsap.from(element, { y: 18, ease: 'none', scrollTrigger: scrub(element, 'top bottom', 'top 70%') })
  })
  gsap.to('.day', {
    '--wash': '100%',
    scrollTrigger: scrub('.skills', 'top bottom', 'top 10%'),
  })
  gsap.from('.system', {
    scale: 0.74,
    scrollTrigger: scrub('.skills', 'top 85%', 'top 20%'),
  })
  gsap.from('.skill-list button', {
    x: -25,
    stagger: 0.16,
    scrollTrigger: scrub('.skill-list', 'top 96%', 'bottom 91%'),
  })
  gsap.from('.screen', {
    clipPath: 'inset(0 9% 0 9%)',
    scrollTrigger: scrub('.projects', 'top 75%', 'top top'),
  })
  gsap.from('.lab-device', {
    yPercent: 18,
    rotation: 12,
    ease: 'none',
    scrollTrigger: scrub('.lab', 'top bottom', 'top 10%'),
  })
  gsap.fromTo(
    '.rail img',
    { scale: 1.25, xPercent: 7 },
    { scale: 1.15, xPercent: -6, ease: 'none', scrollTrigger: scrub('.journey') },
  )
  gsap.to('.path', {
    '--distance': '100%',
    ease: 'none',
    scrollTrigger: scrub('.path', 'top 66%', 'bottom 52%'),
  })
  document.querySelectorAll('.path li').forEach((point) => {
    gsap.from(point.querySelector('.station'), {
      x: 16,
      scrollTrigger: scrub(point, 'top 86%', 'top 54%'),
    })
    gsap.from(point.querySelector('.pin'), {
      scale: 0.55,
      rotation: -90,
      scrollTrigger: scrub(point, 'top 85%', 'top 64%'),
    })
  })
  gsap.from('.playground .flight', {
    xPercent: -62,
    yPercent: 50,
    rotation: 18,
    ease: 'none',
    scrollTrigger: scrub('.playground', 'top bottom', 'top 12%'),
  })
  gsap.from('.coast', { scale: 1.1, ease: 'none', scrollTrigger: scrub('.playground') })
  gsap.from('.night', {
    scale: 1.15,
    ease: 'none',
    scrollTrigger: scrub('.contact', 'top bottom', 'bottom bottom'),
  })
  gsap.from('.invitation > :not(h2)', {
    y: 36,
    stagger: 0.15,
    scrollTrigger: scrub('.contact', 'top 75%', 'bottom bottom'),
  })
}

function cursorEffects() {
  const cursor = document.querySelector('.view-cursor')!
  const x = gsap.quickTo(cursor, 'x', { duration: 0.21, ease: 'power3' })
  const y = gsap.quickTo(cursor, 'y', { duration: 0.21, ease: 'power3' })
  const track = (e: PointerEvent) => {
    x(e.clientX)
    y(e.clientY)
    cursor.classList.toggle('show', Boolean((e.target as Element).closest('.cover .crop')))
  }
  document.addEventListener('pointermove', track)
  const cleanup = Array.from(document.querySelectorAll<HTMLElement>('.magnetic'), (button) => {
    const moveX = gsap.quickTo(button, 'x', { duration: 0.4 })
    const moveY = gsap.quickTo(button, 'y', { duration: 0.4 })
    function magnet(e: PointerEvent) {
      const rect = button.getBoundingClientRect()
      moveX((e.clientX - rect.left - rect.width / 2) * 0.13)
      moveY((e.clientY - rect.top - rect.height / 2) * 0.22)
    }
    function reset() {
      moveX(0)
      moveY(0)
    }
    button.addEventListener('pointermove', magnet)
    button.addEventListener('pointerleave', reset)
    return () => {
      button.removeEventListener('pointermove', magnet)
      button.removeEventListener('pointerleave', reset)
    }
  })
  return () => {
    document.removeEventListener('pointermove', track)
    cleanup.forEach((fn) => fn())
  }
}

// The same button handles clicks, shared activity URLs and trips from the map.
// Restore the section URL so reloading after closing a panel returns to its chapter.
function visitActivity() {
  if (!location.hash || document.querySelector('dialog[open]')) return
  const fragment = location.hash.slice(1)
  const target = fragment === 'daily' ? 'puzzle' : fragment.split('/', 1)[0]
  const buttons = document.querySelectorAll<HTMLButtonElement>('button[data-activity]')
  const button = Array.from(buttons).find((item) => item.dataset.activity === target)
  if (!button) return
  const section = button.closest('section')
  if (section?.id === 'home') section.scrollIntoView()
  else if (section) button.scrollIntoView({ block: 'center' })
  button.focus({ preventScroll: true })
  button.click()
  history.replaceState(history.state, '', '#' + (section?.id ?? 'home'))
}

export function useStory() {
  const reduced = useReducedMotion()
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to('.progress', {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { start: 0, end: 'max', scrub: true },
      })
      if (!reduced) storytelling()
    })
    const desktop = gsap.matchMedia()
    if (!reduced) {
      desktop.add('(pointer:fine)', cursorEffects)
      scroll = new Lenis({ lerp: 0.13, prevent: () => !!document.querySelector('dialog[open]') })
      scroll.on('scroll', ScrollTrigger.update)
      document.addEventListener('click', anchorClick)
    }
    const tick = (time: number) => scroll?.raf(time * 1000)
    gsap.ticker.add(tick)
    const refresh = () => ScrollTrigger.refresh()
    // Expanding a toolkit category on a phone changes where the gallery starts.
    const size = new ResizeObserver(refresh)
    size.observe(document.querySelector('#skills')!)
    document.fonts.ready.then(refresh)
    return () => {
      size.disconnect()
      document.removeEventListener('click', anchorClick)
      gsap.ticker.remove(tick)
      scroll?.destroy()
      scroll = undefined
      desktop.revert()
      ctx.revert()
    }
  }, [reduced])
  useLayoutEffect(() => {
    // A history change must not leave the previous chapter's dialog over the new one.
    function closeOnNavigation() {
      scroll?.reset()
      const dialog = document.querySelector<HTMLDialogElement>('dialog[open]')
      if (!dialog) return
      if (dialog.requestClose) dialog.requestClose()
      else if (dialog.dispatchEvent(new Event('cancel', { cancelable: true }))) dialog.close()
    }
    visitActivity()
    window.addEventListener('popstate', closeOnNavigation)
    window.addEventListener('hashchange', visitActivity)
    return () => {
      window.removeEventListener('popstate', closeOnNavigation)
      window.removeEventListener('hashchange', visitActivity)
    }
  }, [])
  useLayoutEffect(() => {
    // On a direct visit the browser can look for the fragment before React has rendered it.
    const hash = location.hash
    const section = document.getElementById(hash.slice(1))
    // A linked panel already positioned its trigger for when the dialog closes.
    if (!section?.matches('main > section') || section.contains(document.activeElement)) return
    let active = true
    document.fonts.ready.then(() => {
      if (!active || location.hash !== hash) return
      if (scroll) {
        scroll.resize()
        scroll.scrollTo(section, { immediate: true })
      } else section.scrollIntoView()
    })
    return () => {
      active = false
    }
  }, [])
  return reduced
}
