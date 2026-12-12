<script setup lang="ts">
import { GLITCH_COUNT } from '~/composables/useGlitch'

const { t } = useLang()
const { wins, phase, confirm, cancel, remove } = useGlitch()

const root = ref<HTMLElement>()
const erroring = ref<number | null>(null)
let errTimer: ReturnType<typeof setTimeout>

const STEP_X = 26, STEP_Y = 22, EDGE = 8
const vw = ref(1024)
const syncVw = () => (vw.value = innerWidth)

/* each window sits one step right of the previous; when its right edge meets the viewport edge the
   cascade bounces and runs back to the left (and bounces again off the left edge) */
const xs = computed(() => {
  const mobile = vw.value <= 720
  const w = mobile ? Math.min(300, vw.value * 0.8) : 360
  const lo = EDGE, hi = Math.max(lo, vw.value - w - EDGE)
  let x = mobile ? lo : Math.min(60, hi), dir = 1
  return Array.from({ length: GLITCH_COUNT }, () => {
    const at = x
    x += dir * STEP_X
    if (x > hi) { x = Math.max(lo, 2 * hi - x); dir = -1 }
    else if (x < lo) { x = Math.min(hi, 2 * lo - x); dir = 1 }
    return at
  })
})
const ghostStyle = (slot: number) => ({ '--gx': xs.value[slot] + 'px', '--gy': 50 + slot * STEP_Y + 'px', zIndex: 900 + slot })
const isTop = (slot: number) => slot === wins.value[wins.value.length - 1]
const live = (slot: number) => phase.value === 'dialog' && isTop(slot)

/* minimize does nothing on a hung machine: the window just flashes like an error */
function flash(slot: number) {
  if (phase.value !== 'dialog') return
  clearTimeout(errTimer)
  erroring.value = null
  nextTick(() => {
    erroring.value = slot
    errTimer = setTimeout(() => (erroring.value = null), 1250)
  })
}

/* the question lives on the top window; after each close the next one down takes over */
watch([phase, wins], async () => {
  if (phase.value !== 'dialog') return
  await nextTick()
  root.value?.querySelector<HTMLButtonElement>('.ghost.top .btn')?.focus()
}, { deep: true })
const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && phase.value === 'dialog') cancel() }
onMounted(() => { syncVw(); addEventListener('keydown', onKey); addEventListener('resize', syncVw) })
onBeforeUnmount(() => { removeEventListener('keydown', onKey); removeEventListener('resize', syncVw); clearTimeout(errTimer) })
</script>

<template>
  <div v-if="phase !== 'idle'" ref="root" class="ghosts">
    <div class="gshield"></div>
    <section
      v-for="slot in wins" :key="slot" class="win ghost active"
      :class="{ top: isTop(slot), err: erroring === slot }" :style="ghostStyle(slot)"
      role="alertdialog" :aria-hidden="!live(slot)" :aria-labelledby="'gt-' + slot"
    >
      <div class="wtb">
        <img src="/icons/this_computer.png" alt="" class="gico">
        <span :id="'gt-' + slot" class="tt">{{ t('r_computer') }}</span>
        <button class="bevel" tabindex="-1" :aria-label="t('minimize')" @click="flash(slot)">_</button>
        <button class="bevel" tabindex="-1" :aria-label="t('close')" @click="remove(slot)">×</button>
      </div>
      <div class="wb gbody">
        <p>{{ t('ask_cancel') }}</p>
        <div class="gbtns">
          <button class="btn" :tabindex="live(slot) ? 0 : -1" @click="live(slot) && confirm()">{{ t('btn_ok') }}</button>
          <button class="btn" :tabindex="live(slot) ? 0 : -1" @click="live(slot) && cancel()">{{ t('btn_cancel') }}</button>
        </div>
      </div>
    </section>
  </div>
</template>
