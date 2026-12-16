import { useId, useLayoutEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import './panel.css'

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
