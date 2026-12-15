import { useSyncExternalStore } from 'react'

const preference = matchMedia('(prefers-reduced-motion: reduce)')
const read = () => preference.matches
function subscribe(onChange: () => void) {
  preference.addEventListener('change', onChange)
  return () => preference.removeEventListener('change', onChange)
}

export function useReducedMotion() {
  return useSyncExternalStore(subscribe, read)
}
