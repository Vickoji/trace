import { useRef, useState } from 'react'
import { CalendarDays, Eye, Mountain, RotateCcw, Shuffle, TrainFront, Trophy, Waves } from 'lucide-react'
import { useReducedMotion } from './preference'
import { scenery } from './scene'
import { dailyPuzzle, localDay, saveDaily, shuffle, type Round } from './dailyPuzzle'
import './scene-puzzle.css'

const scenes = [
  { name: 'Railway', key: 'train', Icon: TrainFront, description: 'A train on a bridge over a lake' },
  { name: 'Meadow', key: 'wide', Icon: Mountain, description: 'A traveler on a grassy hill' },
  { name: 'Coast', key: 'coast', Icon: Waves, description: 'A lighthouse overlooking the sea' },
] as const

const choices = [...scenes, { name: 'Daily', Icon: CalendarDays }]
const dailyIndex = scenes.length
const dailyArt = [
  [scenery.day.train, 'Valley line', scenes[0].description],
  [scenery.night.coast, 'Beacon', scenes[2].description],
  [scenery.day.desk, 'Study', 'A sunlit desk overlooking the valley'],
  [scenery.night.wide, 'Moonrise', scenes[1].description],
  [scenery.day.coast, 'Seaside', scenes[2].description],
  [scenery.night.train, 'Night train', scenes[0].description],
  [scenery.day.wide, 'Meadow', scenes[1].description],
  [scenery.night.desk, 'After hours', 'A desk overlooking the valley at night'],
]

type Props = {
  onDiscover: () => void
  daily?: boolean
  onDailyChange?: (active: boolean) => void
}

export default function ScenePuzzle({ onDiscover, daily, onDailyChange }: Props) {
  const [scene, setScene] = useState(daily ? dailyIndex : 0)
  const [rounds, setRounds] = useState(() => scenes.map(() => shuffle()))
  const [challenge, setChallenge] = useState(() => dailyPuzzle(localDay()))
  const isDaily = scene === dailyIndex
  const [selected, setSelected] = useState<number>()
  const [preview, setPreview] = useState(false)
  const board = useRef<HTMLDivElement>(null)
  const replay = useRef<HTMLButtonElement>(null)
  const reduced = useReducedMotion()
  const views = document.documentElement.dataset.scene === 'night' ? scenery.night : scenery.day
  const [image, title, alt] = dailyArt.at(challenge.day % dailyArt.length)!
  const src = isDaily ? image : views[scenes[scene].key]
  const description = isDaily ? alt : scenes[scene].description
  const { tiles, moves } = isDaily ? challenge.round : rounds[scene]
  const placed = tiles.filter((tile, i) => tile === i).length
  const solved = placed === tiles.length

  function changeRound(round: Round) {
    if (isDaily) setChallenge(saveDaily(challenge, round))
    else setRounds(rounds.map((previous, i) => (i === scene ? round : previous)))
    setSelected(undefined)
    setPreview(false)
  }

  function restart() {
    const day = localDay()
    if (isDaily && day !== challenge.day) {
      setChallenge(dailyPuzzle(day))
      setSelected(undefined)
      setPreview(false)
    } else changeRound(isDaily ? challenge.start : shuffle())
  }

  function pick(i: number) {
    if (selected === undefined || selected === i) {
      setSelected(selected === i ? undefined : i)
      return
    }
    const next = tiles.slice()
    ;[next[i], next[selected]] = [next[selected], next[i]]
    changeRound({ tiles: next, moves: moves + 1 })
    if (next.every((tile, position) => tile === position)) {
      replay.current?.focus({ preventScroll: true })
      onDiscover()
    } else if (!reduced) {
      // Keep keyboard focus in its slot while the two pieces trade places.
      const x = ((selected % 3) - (i % 3)) * 100
      const y = (Math.floor(selected / 3) - Math.floor(i / 3)) * 100
      for (const slot of [i, selected]) {
        const sign = slot === i ? 1 : -1
        board.current?.children[slot].animate(
          [
            { transform: `translate(${x * sign}%, ${y * sign}%)`, zIndex: 2 },
            { transform: 'none', zIndex: 2 },
          ],
          { duration: 220, easing: 'ease-out' },
        )
      }
    }
  }

  return (
    <div className="scene-puzzle">
      <div className="puzzle-scenes" role="group" aria-label="Choose a puzzle">
        {choices.map(({ name, Icon }, index) => (
          <button
            key={name}
            aria-pressed={scene === index}
            onClick={() => {
              const nextDaily = index === dailyIndex
              const day = localDay()
              if (nextDaily && challenge.day !== day) setChallenge(dailyPuzzle(day))
              onDailyChange?.(nextDaily)
              setScene(index)
              setSelected(undefined)
              setPreview(false)
            }}
          >
            <Icon aria-hidden="true" size={18} />
            {name}
          </button>
        ))}
      </div>
      {isDaily && (
        <div className="daily-strip">
          <span>
            {challenge.label} · {title}
          </span>
          <span>Par {challenge.par}</span>
          {challenge.best && (
            <span>
              <Trophy aria-hidden="true" size={15} />
              Best {challenge.best}
            </span>
          )}
        </div>
      )}
      <p className="puzzle-hint" role="status">
        {solved && isDaily ? (
          <span className="daily-solved">
            <Trophy aria-hidden="true" size={22} />
            <span className="script">
              {moves === challenge.par ? 'Perfect solve!' : 'Scene restored!'}
            </span>
            <span>{moves} swaps</span>
          </span>
        ) : solved ? (
          <span className="script">Scene restored!</span>
        ) : preview ? (
          'Select Preview again to return to the tiles.'
        ) : isDaily && selected === undefined && moves === 0 ? (
          'Swap two tiles at a time. Can you finish in ' + challenge.par + ' swaps?'
        ) : selected === undefined ? (
          'Pick two tiles to swap them and restore the scene.'
        ) : (
          'Pick a second tile, or select the first again to cancel.'
        )}
      </p>
      {solved || preview ? (
        <img className="puzzle-picture" src={src} alt={description} />
      ) : (
        <div
          ref={board}
          className="puzzle-picture"
          role="group"
          aria-label="Puzzle tiles"
          onKeyDown={(event) => {
            const i = Array.prototype.indexOf.call(event.currentTarget.children, event.target)
            const offset = { ArrowUp: -3, ArrowDown: 3, ArrowLeft: -1, ArrowRight: 1 }[event.key]
            if (!offset) return
            event.preventDefault()
            const neighbor = event.currentTarget.children[i + offset] as HTMLButtonElement | undefined
            neighbor?.focus()
          }}
        >
          {tiles.map((tile, position) => (
            <button
              key={position}
              aria-label={`Position ${position + 1}, tile ${tile + 1}`}
              aria-pressed={selected === position}
              style={{
                backgroundImage: `url("${src}")`,
                backgroundPosition: `${(tile % 3) * 50}% ${Math.floor(tile / 3) * 50}%`,
              }}
              onClick={() => pick(position)}
            />
          ))}
        </div>
      )}
      <div className="puzzle-footer">
        <span aria-live="polite">
          {isDaily && solved
            ? 'New puzzle every day'
            : `${placed} / 9 placed · ${moves} ${moves === 1 ? 'swap' : 'swaps'}`}
        </span>
        <button aria-pressed={preview} disabled={solved} onClick={() => setPreview(!preview)}>
          <Eye aria-hidden="true" size={18} />
          Preview
        </button>
        <button ref={replay} onClick={restart}>
          {isDaily ? (
            <>
              <RotateCcw aria-hidden="true" size={17} /> Restart
            </>
          ) : (
            <>
              <Shuffle aria-hidden="true" size={17} /> Shuffle
            </>
          )}
        </button>
      </div>
      {isDaily && !challenge.local && (
        <p className="daily-unsaved">Progress is only available while this puzzle is open.</p>
      )}
    </div>
  )
}
