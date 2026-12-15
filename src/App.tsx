import { useEffect, useState } from 'react'
import { Spike } from './spike/Spike'
import { Wizard } from './wizard/Wizard'
import { Privacy } from './pages/Privacy'
import { Delete } from './pages/Delete'

export default function App() {
  const [hash, setHash] = useState(window.location.hash)
  useEffect(() => {
    const on = () => {
      setHash(window.location.hash)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  if (window.location.pathname.replace(/\/$/, '') === '/spike') return <Spike />
  if (hash === '#privacy') return <Privacy />
  if (hash === '#delete') return <Delete />
  return <Wizard />
}
