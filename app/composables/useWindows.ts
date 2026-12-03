import { ROOMS } from '~/data/site'

export interface Win { id: string; x: number; y: number; w: number; h: number; hidden: boolean; z: number }

const TASKBAR = 40

export const useWindows = () => {
  const wins = useState<Win[]>('wins', () => [])
  const activeId = useState<string | null>('activeId', () => null)
  const startOpen = useState('startOpen', () => false)
  const zTop = useState('zTop', () => 10)
  const cascade = useState('cascade', () => 0)

  const get = (id: string) => wins.value.find(w => w.id === id)

  function focus(id: string) {
    const w = get(id); if (!w) return
    activeId.value = id
    w.z = ++zTop.value
  }

  function open(id: string) {
    const r = ROOMS.find(x => x.id === id); if (!r) return
    let w = get(id)
    if (!w) {
      const off = (cascade.value++ % 5) * 30
      const width = Math.min(r.w, innerWidth - 24)
      const top = Math.max(8, 18 + off)
      w = {
        id, w: width, hidden: false, z: 0, y: top,
        h: Math.max(280, Math.min(r.h, innerHeight - TASKBAR - top - 10)),
        x: Math.max(8, Math.min(300 + off, innerWidth - width - 12))
      }
      wins.value.push(w)
      w = get(id)!
    }
    w.hidden = false
    focus(id)
    startOpen.value = false
    if (location.hash !== '#' + id) location.hash = id
  }

  function close(id: string) {
    const i = wins.value.findIndex(w => w.id === id); if (i < 0) return
    wins.value.splice(i, 1)
    if (activeId.value === id) {
      activeId.value = null
      const visible = wins.value.filter(w => !w.hidden)
      if (visible.length) focus(visible[visible.length - 1].id)
    }
  }

  const minimize = (id: string) => { const w = get(id); if (w) w.hidden = true }

  function toggleTask(id: string) {
    const w = get(id); if (!w) return
    if (w.hidden) { w.hidden = false; focus(id) }
    else if (activeId.value === id) w.hidden = true
    else focus(id)
  }

  return { wins, activeId, startOpen, open, close, focus, minimize, toggleTask, TASKBAR }
}
