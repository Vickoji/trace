import { useEffect, useRef, useState } from 'react'
import { Check, RotateCcw, Trophy } from 'lucide-react'
import { scenery } from './scene'
import './memory-pairs.css'

function deal() {
  const view = document.documentElement.dataset.scene === 'night' ? scenery.night : scenery.day
  const scenes = [
    { name: 'Lighthouse', image: view.coast, position: '79% 55%' },
    { name: 'Desk', image: view.desk, position: '50% 51%' },
    { name: 'Meadow', image: view.wide, position: '77% 55%' },
    { name: 'Train', image: view.train, position: '50% 54%' },
    { name: 'Computer', image: './images/cloud.webp', position: '50% 50%' },
    { name: 'Cassette', image: './images/tape.webp', position: '50% 50%' },
  ]
  const cards = [...scenes, ...scenes]
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[cards[i], cards[j]] = [cards[j], cards[i]]
  }
  return cards
}

function bestScore() {
  try {
    return Number(localStorage.getItem('trace.pairs.best')) || 0
  } catch {
    return 0
  }
}

function Sunrise() {
  return (
    <svg viewBox="0 0 100 76" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
        {Array.from({ length: 11 }, (_, i) => (
          <path
            key={i}
            transform={`rotate(${(i - 5) * 15} 50 44)`}
            d={i % 2 ? 'M50 12v10' : 'M50 17v5'}
          />
        ))}
        <path d="M33 44a17 17 0 0 1 34 0" fill="currentColor" />
        <path d="M11 44h78m-65 8h20m9 0h23M36 60h27m-17 7h8" />
      </g>
      <path
        fill="var(--paper)"
        d="m11 16 2 6 6 2-6 2-2 6-2-6-6-2 6-2zm73-8 1.7 5.3L91 15l-5.3 1.7L84 22l-1.7-5.3L77 15l5.3-1.7z"
      />
    </svg>
  )
}

export default function MemoryPairs({ onDiscover }: { onDiscover: () => void }) {
  const board = useRef<HTMLDivElement>(null)
  const [cards, setCards] = useState(deal)
  const [revealed, setRevealed] = useState<number[]>([])
  const [pairs, setPairs] = useState<string[]>([])
  const [moves, setMoves] = useState(0)
  const [best, setBest] = useState(bestScore)
  const total = cards.length / 2
  const won = pairs.length === total

  useEffect(() => {
    if (revealed.length !== 2) return
    const timer = setTimeout(() => setRevealed([]), 1400)
    return () => clearTimeout(timer)
  }, [revealed])

  function flip(index: number) {
    const { name } = cards[index]
    if (pairs.includes(name)) return
    // Starting the next turn early lets quick players skip the mismatch delay.
    if (revealed.length !== 1) {
      setRevealed([index])
      return
    }
    const first = revealed[0]
    if (first === index) return
    const nextMoves = moves + 1
    setMoves(nextMoves)
    if (cards[first].name !== name) {
      setRevealed([first, index])
      return
    }

    setRevealed([])
    setPairs([...pairs, name])
    if (!pairs.length) onDiscover()
    if (pairs.length + 1 === total) {
      const stored = bestScore()
      const record = Math.min(nextMoves, best || nextMoves, stored || nextMoves)
      setBest(record)
      if (record === stored) return
      try {
        localStorage.setItem('trace.pairs.best', String(record))
      } catch {
        // Play continues with a session score if storage is blocked.
      }
    }
  }

  function restart() {
    setCards(deal())
    setRevealed([])
    setPairs([])
    setMoves(0)
    board.current?.querySelector('button')?.focus()
  }

  return (
    <div className="memory-pairs">
      <div className="pairs-heading">
        <p role="status">
          {won ? `All six pairs in ${moves} moves!` : 'Find all six matching pairs.'}
          {!won && (
            <span className="sr-only">
              {revealed.length === 2 ? ' No match.' : ''}
              {pairs.length} of {total} pairs found.
            </span>
          )}
        </p>
        {best > 0 && (
          <span>
            <Trophy size={16} aria-hidden="true" /> Best {best}
          </span>
        )}
      </div>
      <div className="pairs-board" role="group" aria-label="Memory cards" ref={board}>
        {cards.map(({ name, image, position }, i) => {
          const matched = pairs.includes(name)
          const visible = matched || revealed.includes(i)
          return (
            <button
              key={i}
              className="pairs-card"
              aria-label={`Card ${i + 1}, ${visible ? name : 'face down'}${matched ? ', matched' : ''}`}
              aria-disabled={matched || (visible && revealed.length === 1)}
              data-face={visible}
              onClick={() => flip(i)}
              onKeyDown={(event) => {
                const directions: Record<string, number> = {
                  ArrowLeft: -1,
                  ArrowRight: 1,
                  ArrowUp: -4,
                  ArrowDown: 4,
                }
                const step = directions[event.key]
                if (!step) return
                event.preventDefault()
                board.current?.querySelectorAll('button')[i + step]?.focus()
              }}
            >
              <span className="pairs-back">
                <Sunrise />
              </span>
              <span className="pairs-face">
                <img alt="" src={image} style={{ objectPosition: position }} draggable={false} />
                {matched && <Check aria-hidden="true" size={20} strokeWidth={3} />}
              </span>
            </button>
          )
        })}
      </div>
      <div className="pairs-stats">
        <span>
          {pairs.length} / {total} pairs · {moves} {moves === 1 ? 'move' : 'moves'}
        </span>
        <button onClick={restart}>
          <RotateCcw size={16} aria-hidden="true" />
          {won ? 'Play again' : 'New game'}
        </button>
      </div>
    </div>
  )
}
