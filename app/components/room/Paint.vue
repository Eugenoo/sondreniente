<script setup lang="ts">
import { COL } from '~/data/site'

const { t } = useLang()
const colors = [...Object.values(COL), '#0d1240']
const col = ref(COL.ultra)
const size = ref(8)
const eraser = ref(false)
const cv = ref<HTMLCanvasElement>()
let ctx: CanvasRenderingContext2D
let down = false
let last: [number, number] | null = null

const clear = () => { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 600, 360) }
const pos = (e: PointerEvent): [number, number] => {
  const r = cv.value!.getBoundingClientRect()
  return [(e.clientX - r.left) / r.width * 600, (e.clientY - r.top) / r.height * 360]
}
function seg(a: [number, number], b: [number, number]) {
  ctx.strokeStyle = eraser.value ? '#fff' : col.value
  ctx.lineWidth = +size.value
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0] + .01, b[1]); ctx.stroke()
}
function onDown(e: PointerEvent) {
  down = true; cv.value!.setPointerCapture(e.pointerId); last = pos(e); seg(last, last)
}
function onMove(e: PointerEvent) {
  if (!down) return
  const p = pos(e); seg(last!, p); last = p
}

/* saved drawings: only the ids are kept in this browser; the admin decides which ones go public */
type Item = { id: string; url: string; status?: string }
const KEY = 'sond-drawings'
const view = ref<'draw' | 'mine' | 'gallery'>('draw')
const mine = ref<Item[]>([])
const gallery = ref<Item[]>([])
const err = ref(false)
const ids = (): string[] => { try { return JSON.parse(localStorage.getItem(KEY) || '[]') } catch { return [] } }
async function refresh() {
  const l = ids()
  try {
    const r = await $fetch<{ approved: Item[]; mine: Item[] }>('/api/drawings', { query: { mine: l.join(',') } })
    gallery.value = r.approved; mine.value = r.mine
    localStorage.setItem(KEY, JSON.stringify(r.mine.map(m => m.id)))
  } catch (e) {}
}
async function save() {
  err.value = false
  try {
    const d = await $fetch<Item>('/api/drawings', { method: 'POST', body: { image: cv.value!.toDataURL('image/png') } })
    localStorage.setItem(KEY, JSON.stringify([d.id, ...ids()]))
    await refresh(); view.value = 'mine'
  } catch (e) { err.value = true }
}
watch(view, v => { if (v !== 'draw') refresh() })
const pick = (c: string) => { col.value = c; eraser.value = false }

onMounted(() => {
  ctx = cv.value!.getContext('2d')!
  clear(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'
})
</script>

<template>
  <h2 class="h">{{ t('r_paint') }}</h2>
  <div class="tabs" role="tablist">
    <button v-for="v in (['draw', 'mine', 'gallery'] as const)" :key="v" class="tab" role="tab" :aria-selected="view === v" @click="view = v">{{ t('pt_' + v) }}</button>
  </div>
  <div v-show="view === 'draw'">
  <div class="tools">
    <button
      v-for="c in colors" :key="c" class="dot" :style="{ background: c }" :aria-label="c"
      :aria-pressed="!eraser && col === c" @click="pick(c)"
    ></button>
    <label for="p-size" style="margin:0">{{ t('size') }}</label>
    <input id="p-size" v-model="size" type="range" min="2" max="40">
    <button class="btn" :class="{ pressed: eraser }" :aria-pressed="eraser" @click="eraser = !eraser">{{ t('eraser') }}</button>
    <button class="btn" @click="clear">{{ t('clear') }}</button>
    <button class="btn pri" @click="save">{{ t('save') }}</button>
    <b v-if="err" class="err">{{ t('save_fail') }}</b>
  </div>
  <canvas
    ref="cv" width="600" height="360" aria-label="canvas"
    @pointerdown="onDown" @pointermove="onMove" @pointerup="down = false" @pointercancel="down = false"
  ></canvas>
  </div>
  <div v-if="view !== 'draw'" class="grid">
    <figure v-for="d in (view === 'mine' ? mine : gallery)" :key="d.id" class="dw">
      <img :src="d.url" alt="" loading="lazy">
      <span v-if="view === 'mine'" class="badge" :class="{ alt: d.status === 'approved' }">{{ t('st_' + d.status) }}</span>
    </figure>
  </div>
</template>
