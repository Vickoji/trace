import { useCallback, useEffect, useRef, useState } from 'react'

function readNames<T extends string>(key: string, allowed: readonly T[]) {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
    if (Array.isArray(list)) return allowed.filter((name) => list.includes(name))
  } catch {
    // When storage is unavailable the current tab keeps its own copy.
  }
}

// Re-read before editing, since a background tab may not have received its
// storage event yet. Refreshing the view must never write an old list back.
export function useSavedNames<T extends string>(key: string, allowed: readonly T[]) {
  const [items, setItems] = useState<T[]>(() => readNames(key, allowed) ?? [])
  const latest = useRef(items)
  const inMemory = useRef(false)

  useEffect(() => {
    function refresh(event: StorageEvent | PageTransitionEvent) {
      if (inMemory.current || ('key' in event && event.key && event.key !== key)) return
      const stored = readNames(key, allowed)
      if (stored) {
        latest.current = stored
        setItems(stored)
      }
    }
    window.addEventListener('storage', refresh)
    window.addEventListener('pageshow', refresh)
    return () => {
      window.removeEventListener('storage', refresh)
      window.removeEventListener('pageshow', refresh)
    }
  }, [key, allowed])

  const save = useCallback(
    (name: T, include = true) => {
      const current = inMemory.current ? latest.current : (readNames(key, allowed) ?? latest.current)
      if (current.includes(name) === include) return false
      const next = include ? [...current, name] : current.filter((item) => item !== name)
      latest.current = next
      setItems(next)
      try {
        localStorage.setItem(key, JSON.stringify(next))
      } catch {
        inMemory.current = true
      }
      return true
    },
    [key, allowed],
  )
  return [items, save] as const
}
