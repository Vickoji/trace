import { useLayoutEffect, useState } from 'react'
import { flushSync } from 'react-dom'

export const scenery = {
  day: {
    coast: './images/coast.webp',
    wide: './images/meadow.webp',
    tall: './images/portrait.webp',
    desk: './images/desk.webp',
    train: './images/rail.webp',
  },
  night: {
    coast: './images/beacon.webp',
    wide: './images/moonlight.webp',
    tall: './images/moonlight-portrait.webp',
    desk: './images/studio.webp',
    train: './images/train.webp',
  },
}

export function useScene(reduced: boolean) {
  const [night, setNight] = useState(document.documentElement.dataset.scene === 'night')
  const [loading, setLoading] = useState(false)

  useLayoutEffect(() => {
    const scene = night ? 'night' : 'day'
    document.documentElement.dataset.scene = scene
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', night ? '#061730' : '#9ed7f4')
    try {
      localStorage.setItem('trace.scene', scene)
    } catch {
      // The toggle still works when the browser blocks local storage.
    }
  }, [night])

  async function toggle(button: HTMLButtonElement) {
    if (loading) return
    setLoading(true)
    const next = night ? scenery.day : scenery.night
    // Decode only the matching hero before the wipe. Other scenes load as they enter view.
    const image = new Image()
    image.src = matchMedia('(aspect-ratio < 1/1)').matches ? next.tall : next.wide
    try {
      await image.decode()
      if (reduced || !document.startViewTransition) {
        setNight(!night)
        return
      }
      const bounds = button.getBoundingClientRect()
      document.documentElement.style.setProperty(
        '--origin',
        `${bounds.x + bounds.width / 2}px ${bounds.y + bounds.height / 2}px`,
      )
      const transition = document.startViewTransition(() => flushSync(() => setNight(!night)))
      await transition.finished
    } catch {
      // Keep the previous readable scene if the artwork couldn't be fetched.
    } finally {
      setLoading(false)
    }
  }

  return { night, loading, toggle }
}
