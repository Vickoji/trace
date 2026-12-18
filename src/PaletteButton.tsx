import { lazy, Suspense, useState } from 'react'
import { ActivityLinks, Panel } from './Panel'

const PaletteStudio = lazy(() => import('./PaletteStudio'))

export function PaletteButton() {
  const [open, show] = useState(false)
  return (
    <>
      <button
        className="palette-open"
        data-activity="palette"
        aria-haspopup="dialog"
        onClick={() => show(true)}
      >
        <svg aria-hidden="true" viewBox="0 0 34 26">
          <g stroke="var(--ink)">
            <circle cx="10" cy="9" r="8" fill="#7fc4eb" />
            <circle cx="23" cy="9" r="8" fill="#ffcb60" />
            <circle cx="17" cy="17" r="8" fill="#fc8264" />
          </g>
        </svg>
        Palette studio
      </button>
      {open && (
        <Panel title="Palette studio" dismiss={() => show(false)}>
          <Suspense
            fallback={
              <p className="panel-load" role="status">
                Opening the sketchbook…
              </p>
            }
          >
            <PaletteStudio />
          </Suspense>
          <ActivityLinks id="palette" source="PaletteStudio.tsx" />
        </Panel>
      )}
    </>
  )
}
