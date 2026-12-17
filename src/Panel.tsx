import { useEffectEvent, useId, useLayoutEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import './panel.css'

// A shared activity link opens its panel and leaves the parent chapter
// in the address bar so that closing and reloading return to that chapter.
export function usePanelLink(hash: string, show: () => void) {
  const trigger = useRef<HTMLButtonElement>(null)
  const open = useEffectEvent(show)
  useLayoutEffect(() => {
    function visit() {
      const button = trigger.current
      const section = button?.closest('section')
      if (location.hash !== hash || !button || !section) return
      history.replaceState(history.state, '', '#' + section.id)
      button.scrollIntoView({ block: 'center' })
      button.focus({ preventScroll: true })
      open()
    }
    visit()
    window.addEventListener('hashchange', visit)
    return () => window.removeEventListener('hashchange', visit)
  }, [hash])
  return trigger
}

export function Panel({
  title,
  dismiss,
  children,
}: {
  title: string
  dismiss: () => void
  children: ReactNode
}) {
  const label = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const modal = dialog.current!
    modal.showModal()
    return () => modal.close()
  }, [])

  return (
    <dialog
      className="panel"
      ref={dialog}
      data-lenis-prevent
      aria-labelledby={label}
      onCancel={dismiss}
      onClick={(event) => {
        if (event.target === event.currentTarget) dismiss()
      }}
    >
      <article>
        <div className="panel-head">
          <h3 id={label}>{title}</h3>
          <button aria-label={'Close ' + title.toLowerCase()} onClick={dismiss}>
            <X size={22} />
          </button>
        </div>
        {children}
      </article>
    </dialog>
  )
}
