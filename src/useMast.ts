import { useEffect, useState } from 'react'

// The header stays available at the top and while the visitor is using it.
// Downward scrolling makes room for the illustrations. Reverse to bring it back.
export function useMast(open: boolean) {
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    const mast = document.querySelector('header.mast')!
    let timer: number
    let last = scrollY
    let direction = 0
    let navigating = Boolean(location.hash)
    function hide() {
      if (
        scrollY > 80 &&
        !open &&
        !mast.matches(':has(:focus-visible)') &&
        !document.querySelector('dialog[open]')
      ) {
        setHidden(true)
      }
    }
    function schedule() {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        navigating = false
        if (!mast.matches(':hover')) hide()
      }, 3500)
    }
    function reveal() {
      setHidden(false)
      schedule()
    }
    function move(event: PointerEvent) {
      if (event.clientY <= 45 && event.pointerType !== 'touch') reveal()
    }
    function jump(event: MouseEvent) {
      if ((event.target as Element).closest('a[href^="#"]')) {
        navigating = true
        reveal()
      }
    }
    function manual() {
      navigating = false
    }
    function scrollPage() {
      const delta = scrollY - last
      last = scrollY
      direction = delta * direction < 0 ? delta : direction + delta
      if (open || scrollY <= 80 || direction < -5) reveal()
      else if (direction > 20 && !navigating) hide()
      schedule()
    }
    reveal()
    window.addEventListener('scroll', scrollPage, { passive: true })
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('wheel', manual, { passive: true })
    window.addEventListener('touchmove', manual, { passive: true })
    document.addEventListener('click', jump, true)
    mast.addEventListener('focusin', reveal)
    mast.addEventListener('focusout', schedule)
    mast.addEventListener('pointerleave', schedule)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('scroll', scrollPage)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('wheel', manual)
      window.removeEventListener('touchmove', manual)
      document.removeEventListener('click', jump, true)
      mast.removeEventListener('focusin', reveal)
      mast.removeEventListener('focusout', schedule)
      mast.removeEventListener('pointerleave', schedule)
    }
  }, [open])
  return hidden && !open
}
