import { Spike } from './spike/Spike'
import { Wizard } from './wizard/Wizard'

export default function App() {
  return window.location.pathname.replace(/\/$/, '') === '/spike' ? <Spike /> : <Wizard />
}
