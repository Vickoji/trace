import { useRef, useState } from 'react'
import { Eye, Mountain, Shuffle, TrainFront, Waves } from 'lucide-react'
import { useReducedMotion } from './preference'
import { scenery } from './scene'
import './scene-puzzle.css'

const scenes = [
  { name: 'Railway', key: 'train', Icon: TrainFront, description: 'A train on a bridge over a lake' },
  { name: 'Meadow', key: 'wide', Icon: Mountain, description: 'A traveler on a grassy hill' },
  { name: 'Coast', key: 'coast', Icon: Waves, description: 'A lighthouse overlooking the sea' },
] as const

function shuffle() {
  const tiles = Array.from({ length: 9 }, (_, i) => i)
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[tiles[i], tiles[j]] = [tiles[j], tiles[i]]
  }
  if (tiles.every((tile, i) => tile === i)) tiles.reverse()
  return { tiles, moves: 0 }
}

export default function ScenePuzzle({ onDiscover }: { onDiscover: () => void }) {
  const [scene, setScene] = useState(0)
  const [rounds, setRounds] = useState(() => scenes.map(shuffle))
  const [selected, setSelected] = useState<number>()
  const [preview, setPreview] = useState(false)
  const board = useRef<HTMLDivElement>(null)
  const replay = useRef<HTMLButtonElement>(null)
  const reduced = useReducedMotion()
  const views = document.documentElement.dataset.scene === 'night' ? scenery.night : scenery.day
  const { key, description } = scenes[scene]
  const src = views[key]
  const { tiles, moves } = rounds[scene]
  const placed = tiles.filter((tile, i) => tile === i).length
  const solved = placed === tiles.length

  function changeRound(round: ReturnType<typeof shuffle>) {
    setRounds(rounds.map((previous, i) => (i === scene ? round : previous)))
    setSelected(undefined)
    setPreview(false)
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
        {scenes.map(({ name, Icon }, index) => (
          <button
            key={name}
            aria-pressed={scene === index}
            onClick={() => {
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
      <p className="puzzle-hint" role="status">
        {solved ? (
          <span className="script">Scene restored!</span>
        ) : preview ? (
          'Select Preview again to return to the tiles.'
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
          {placed} / 9 placed · {moves} {moves === 1 ? 'swap' : 'swaps'}
        </span>
        <button aria-pressed={preview} disabled={solved} onClick={() => setPreview(!preview)}>
          <Eye aria-hidden="true" size={18} />
          Preview
        </button>
        <button ref={replay} onClick={() => changeRound(shuffle())}>
          <Shuffle aria-hidden="true" size={17} />
          Shuffle
        </button>
      </div>
    </div>
  )
}
