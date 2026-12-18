import { createContext, useContext } from 'react'

export const stops = {
  notes: ['Read field notes', 'about'],
  resource: ['Save a resource', 'skills'],
  project: ['Open a project', 'projects'],
  trail: ['Run a search', 'lab'],
  loop: ['Play a loop', 'lab'],
  print: ['Design a print', 'lab'],
  ticket: ['Print a ticket', 'lab'],
  flight: ['Fly the plane', 'play'],
  starfall: ['Finish Starfall', 'play'],
  pairs: ['Match a pair', 'play'],
  puzzle: ['Solve the puzzle', 'play'],
  card: ['Save a postcard', 'contact'],
} as const

export type Stamp = keyof typeof stops
export const stamps = Object.keys(stops) as Stamp[]
export const unlockAt = 3
export const TravelContext = createContext<{
  collection: Stamp[]
  collect: (stamp: Stamp) => void
  openLog: () => void
  openMap: () => void
} | null>(null)

export function useTravel() {
  return useContext(TravelContext)!
}
