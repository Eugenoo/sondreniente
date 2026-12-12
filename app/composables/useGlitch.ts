export const GLITCH_COUNT = 9
const SPAWN_MS = 110
const UNDO_MS = 45

/* the "hung computer" prank: windows pile up with no repaint, then each one asks whether to cancel.
   wins holds the slot index of every open ghost window, bottom to top */
export const useGlitch = () => {
  const wins = useState<number[]>('glitchWins', () => [])
  const phase = useState<'idle' | 'spawning' | 'dialog' | 'closing'>('glitchPhase', () => 'idle')

  const settle = () => { if (!wins.value.length) phase.value = 'idle' }

  function start() {
    if (phase.value !== 'idle') return
    phase.value = 'spawning'
    const t = setInterval(() => {
      wins.value.push(wins.value.length)
      if (wins.value.length < GLITCH_COUNT) return
      clearInterval(t)
      setTimeout(() => { phase.value = 'dialog' }, 450)
    }, SPAWN_MS)
  }

  /* OK: everything rolls back */
  function confirm() {
    if (phase.value !== 'dialog') return
    phase.value = 'closing'
    const t = setInterval(() => {
      wins.value.pop()
      if (wins.value.length) return
      clearInterval(t)
      phase.value = 'idle'
    }, UNDO_MS)
  }

  /* x on a window: just that one goes */
  function remove(slot: number) {
    if (phase.value !== 'dialog') return
    const i = wins.value.indexOf(slot)
    if (i >= 0) wins.value.splice(i, 1)
    settle()
  }

  /* cancel: only the top window goes, then the question comes back */
  function cancel() {
    if (phase.value !== 'dialog') return
    wins.value.pop()
    settle()
  }

  return { wins, phase, start, confirm, cancel, remove }
}
