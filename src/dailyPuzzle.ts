export type Round = { tiles: number[]; moves: number }

export function shuffle(random = Math.random): Round {
  const tiles = Array.from({ length: 9 }, (_, i) => i)
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[tiles[i], tiles[j]] = [tiles[j], tiles[i]]
  }
  if (tiles.every((tile, i) => tile === i)) tiles.reverse()
  return { tiles, moves: 0 }
}

// A cycle of n misplaced tiles takes exactly n − 1 swaps to untangle.
function minimumSwaps(tiles: number[]) {
  const seen = new Set<number>()
  let cycles = 0
  for (let i = 0; i < tiles.length; i++) {
    if (seen.has(i)) continue
    cycles++
    for (let j = i; !seen.has(j); j = tiles[j]) seen.add(j)
  }
  return tiles.length - cycles
}

const key = 'trace.puzzle.daily'

function read(day: number, par: number): (Round & { best?: number }) | undefined {
  const data = JSON.parse(localStorage.getItem(key) ?? 'null')
  if (data?.day !== day || !Number.isSafeInteger(data.moves) || data.moves < 0) return
  if (
    !Array.isArray(data.tiles) ||
    data.tiles.length !== 9 ||
    !data.tiles.every((tile: number) => Number.isInteger(tile) && tile >= 0 && tile < 9) ||
    new Set(data.tiles).size !== 9
  )
    return
  const best = Number.isSafeInteger(data.best) && data.best >= par ? data.best : undefined
  return { tiles: data.tiles, moves: data.moves, best }
}

export function localDay() {
  // Count local calendar days without daylight-saving changes altering the seed.
  const now = new Date()
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000
}

export function dailyPuzzle(day: number) {
  let seed = day
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  let start, par
  do {
    start = shuffle(random)
    par = minimumSwaps(start.tiles)
  } while (par < 5)
  const label = new Date(day * 86400000).toLocaleDateString('en', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
  let saved
  try {
    saved = read(day, par)
  } catch {
    // A blocked or unreadable save leaves today's original board playable.
  }
  return { day, label, start, par, round: saved ?? start, best: saved?.best, local: true }
}

export function saveDaily(daily: ReturnType<typeof dailyPuzzle>, round: Round) {
  const { day, par } = daily
  const candidate = round.tiles.every((tile, i) => tile === i) ? round.moves : Infinity
  let best = Math.min(candidate, daily.best ?? Infinity)
  let local = false
  if (day === localDay()) {
    try {
      // Account for a faster solve in another tab during this attempt.
      best = Math.min(best, read(day, par)?.best ?? Infinity)
    } catch {
      // A malformed record can be replaced on the next move.
    }
    try {
      localStorage.setItem(
        key,
        JSON.stringify({ day, ...round, best: Number.isFinite(best) ? best : undefined }),
      )
      local = true
    } catch {
      // Keep the board and today's best in memory instead.
    }
  }
  return { ...daily, round, local, best: Number.isFinite(best) ? best : undefined }
}
