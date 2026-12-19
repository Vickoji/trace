import { useId, useState, useLayoutEffect, useRef, type ReactNode } from 'react'
import { Check, CodeXml, Link2, X } from 'lucide-react'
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

export function CopyLink({ id, label = 'Copy link' }: { id: string; label?: string }) {
  const [result, setResult] = useState('')
  async function copy() {
    const url = new URL('#' + id, location.origin + location.pathname)
    try {
      await navigator.clipboard.writeText(url.href)
      setResult('Link copied')
    } catch {
      setResult(url.href)
    }
  }
  const copied = result === 'Link copied'
  return (
    <>
      <button className="activity-source" onClick={copy}>
        {copied ? <Check size={18} /> : <Link2 size={18} />}
        {copied ? result : label}
      </button>
      <p aria-live="polite" className={copied || !result ? 'sr-only' : 'activity-url'}>
        {result}
      </p>
    </>
  )
}

export function ActivityLinks({ id, source, label }: { id: string; source: string; label?: string }) {
  return (
    <div className="activity-links">
      <a
        className="activity-source"
        href={'https://github.com/Vickoji/trace/blob/main/src/' + source}
        target="_blank"
        rel="noreferrer"
      >
        <CodeXml size={18} /> View source
      </a>
      <CopyLink key={id} id={id} label={label} />
    </div>
  )
}
