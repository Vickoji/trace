import { CodeXml } from 'lucide-react'
import { lazy, Suspense } from 'react'
import { Panel } from './Panel'
import { useTravel } from './travel'

export const experiments = {
  trail: { title: 'Trail finder', source: 'TrailLab.tsx', View: lazy(() => import('./TrailLab')) },
  loop: { title: 'Loop studio', source: 'LoopLab.tsx', View: lazy(() => import('./LoopLab')) },
  print: { title: 'Mountain press', source: 'PrintLab.tsx', View: lazy(() => import('./PrintLab')) },
  ticket: { title: 'Ticket press', source: 'TicketLab.tsx', View: lazy(() => import('./TicketLab')) },
  pairs: { title: 'Memory pairs', source: 'MemoryPairs.tsx', View: lazy(() => import('./MemoryPairs')) },
  puzzle: {
    title: 'Scene puzzle',
    source: 'ScenePuzzle.tsx',
    View: lazy(() => import('./ScenePuzzle')),
  },
}

export function Activity({ name, dismiss }: { name: keyof typeof experiments; dismiss: () => void }) {
  const { collect } = useTravel()
  const { View, title, source } = experiments[name]
  return (
    <Panel title={title} dismiss={dismiss}>
      <Suspense
        fallback={
          <p className="panel-load" role="status">
            Loading {title}…
          </p>
        }
      >
        <View onDiscover={() => collect(name)} />
      </Suspense>
      <a
        className="activity-source"
        href={'https://github.com/Vickoji/trace/blob/main/src/' + source}
        target="_blank"
        rel="noreferrer"
      >
        <CodeXml size={18} /> View source
      </a>
    </Panel>
  )
}
