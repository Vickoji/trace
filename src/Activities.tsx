import { lazy, Suspense, useState } from 'react'
import { ActivityLinks, Panel } from './Panel'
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

type ActivityProps = {
  name: keyof typeof experiments
  dismiss: () => void
  shared?: string
  daily?: boolean
}

export function Activity({ name, dismiss, shared, daily = false }: ActivityProps) {
  const [showDaily, setShowDaily] = useState(daily)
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
        <View
          onDiscover={() => collect(name)}
          shared={shared}
          daily={daily}
          onDailyChange={setShowDaily}
        />
      </Suspense>
      {name !== 'loop' && <ActivityLinks id={showDaily ? 'daily' : name} source={source} />}
    </Panel>
  )
}
