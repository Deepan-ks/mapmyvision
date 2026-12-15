import { useEffect, useState } from 'react'

/** True when the media query matches. Used so desktop-only panes are absent from the DOM on phones. */
export function useMedia(query: string): boolean {
  const get = () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query).matches : false)
  const [on, setOn] = useState(get)
  useEffect(() => {
    const m = window.matchMedia(query)
    const f = () => setOn(m.matches)
    f()
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [query])
  return on
}

export const useDesktop = () => useMedia('(min-width: 1024px)')
export const useReducedMotion = () => useMedia('(prefers-reduced-motion: reduce)')
