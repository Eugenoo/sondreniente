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
const pick = (c: string) => { col.value = c; eraser.value = false }

onMounted(() => {
  ctx = cv.value!.getContext('2d')!
  clear(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'
})
</script>

<template>
  <h2 class="h">{{ t('r_paint') }}</h2>
  <p class="lead">{{ t('paint_intro') }}</p>
  <div class="tools">
    <button
      v-for="c in colors" :key="c" class="dot" :style="{ background: c }" :aria-label="c"
      :aria-pressed="!eraser && col === c" @click="pick(c)"
    ></button>
    <label for="p-size" style="margin:0">{{ t('size') }}</label>
    <input id="p-size" v-model="size" type="range" min="2" max="40">
    <button class="btn" :class="{ pressed: eraser }" :aria-pressed="eraser" @click="eraser = !eraser">{{ t('eraser') }}</button>
    <button class="btn" @click="clear">{{ t('clear') }}</button>
  </div>
  <canvas
    ref="cv" width="600" height="360" aria-label="canvas"
    @pointerdown="onDown" @pointermove="onMove" @pointerup="down = false" @pointercancel="down = false"
  ></canvas>
</template>
