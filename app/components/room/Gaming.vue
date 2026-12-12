<script setup lang="ts">
const { t } = useLang()
const W = 360, H = 440
const HATS = 12, SIZE = 56
const imgs: HTMLImageElement[] = []
let catcher: HTMLImageElement | undefined
const CATCH_W = 76

const cv = ref<HTMLCanvasElement>()
const score = ref(0), lives = ref(3), best = ref(0)
const over = ref(true), gameOver = ref(false)

const s = { run: false, x: W / 2, items: [] as { x: number; y: number; v: number; f: number }[], t: 0, L: false, R: false }
let ctx: CanvasRenderingContext2D
let raf = 0

function draw() {
  const g = ctx.createLinearGradient(0, 0, 0, H)
  g.addColorStop(0, '#1b2bb8'); g.addColorStop(.5, '#8b5cf6'); g.addColorStop(.85, '#ff77c0'); g.addColorStop(1, '#8fd9f5')
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  s.items.forEach(i => {
    const im = imgs[i.f]
    if (!im || !im.naturalWidth) return
    const k = SIZE / Math.max(im.naturalWidth, im.naturalHeight)
    const w = im.naturalWidth * k, h = im.naturalHeight * k
    ctx.drawImage(im, i.x - w / 2, i.y - h / 2, w, h)
  })
  if (catcher?.naturalWidth) {
    /* the catching hat is shown upside down so its opening faces the falling hats */
    const h = CATCH_W * catcher.naturalHeight / catcher.naturalWidth
    ctx.save(); ctx.translate(s.x, H - 30); ctx.scale(1, -1)
    ctx.drawImage(catcher, -CATCH_W / 2, -h / 2, CATCH_W, h)
    ctx.restore()
  } else {
    ctx.font = '46px "Apple Color Emoji","Segoe UI Emoji",system-ui'
    ctx.fillText('🧢', s.x, H - 30)
  }
}
function tick() {
  if (!s.run) return
  s.t++
  if (s.L) s.x = Math.max(24, s.x - 6)
  if (s.R) s.x = Math.min(W - 24, s.x + 6)
  if (s.t % Math.max(22, 66 - score.value) === 0)
    s.items.push({ x: 24 + Math.random() * (W - 48), y: -20, v: 1.8 + Math.min(3.2, score.value / 22), f: Math.floor(Math.random() * HATS) })
  s.items = s.items.filter(i => {
    i.y += i.v
    if (i.y > H - 62 && i.y < H - 14 && Math.abs(i.x - s.x) < 36) { score.value++; return false }
    if (i.y > H + 10) { lives.value--; return false }
    return true
  })
  if (score.value > best.value) {
    best.value = score.value
    try { localStorage.setItem('sond-best', String(best.value)) } catch (e) {}
  }
  draw()
  if (lives.value <= 0) { s.run = false; gameOver.value = true; over.value = true; return }
  raf = requestAnimationFrame(tick)
}
function start() {
  s.items = []; score.value = 0; lives.value = 3; s.t = 0; s.x = W / 2; s.run = true
  over.value = false
  raf = requestAnimationFrame(tick)
}
const pos = (e: PointerEvent) => {
  const r = cv.value!.getBoundingClientRect()
  s.x = Math.max(24, Math.min(W - 24, (e.clientX - r.left) / r.width * W))
}
const onDown = (e: PointerEvent) => { if (s.run) pos(e) }
const onMove = (e: PointerEvent) => { if (s.run && (e.buttons || e.pointerType === 'touch')) pos(e) }
const kd = (e: KeyboardEvent) => {
  if (!s.run) return
  const k = e.key.toLowerCase()
  if (k === 'arrowleft' || k === 'a') { s.L = true; e.preventDefault() }
  if (k === 'arrowright' || k === 'd') { s.R = true; e.preventDefault() }
}
const ku = (e: KeyboardEvent) => {
  const k = e.key.toLowerCase()
  if (k === 'arrowleft' || k === 'a') s.L = false
  if (k === 'arrowright' || k === 'd') s.R = false
}

onMounted(() => {
  ctx = cv.value!.getContext('2d')!
  catcher = new Image(); catcher.onload = () => { if (!s.run) draw() }; catcher.src = '/hats/catcher.png'
  for (let n = 1; n <= HATS; n++) { const im = new Image(); im.src = `/hats/hat${n}.png`; imgs.push(im) }
  try { best.value = +localStorage.getItem('sond-best')! || 0 } catch (e) {}
  addEventListener('keydown', kd); addEventListener('keyup', ku)
  draw()
})
onBeforeUnmount(() => {
  s.run = false; cancelAnimationFrame(raf)
  removeEventListener('keydown', kd); removeEventListener('keyup', ku)
})
</script>

<template>
  <h2 class="h">{{ t('r_gaming') }}</h2>
  <p class="lead">{{ t('game_intro') }}</p>
  <div class="hud">
    <span>{{ t('score') }}: <b>{{ score }}</b></span>
    <span>{{ t('lives') }}: <b>{{ lives }}</b></span>
    <span>{{ t('best') }}: <b>{{ best }}</b></span>
  </div>
  <div style="position:relative">
    <canvas ref="cv" width="360" height="440" aria-label="game" @pointerdown="onDown" @pointermove="onMove"></canvas>
    <div v-show="over" style="position:absolute;inset:0;display:grid;place-items:center;align-content:center;gap:10px;background:rgba(13,18,64,.45)">
      <b style="color:#fff;font:600 28px var(--display)">{{ gameOver ? t('game_over') : '' }}</b>
      <button class="btn pri" @click="start">{{ t(gameOver ? 'again' : 'start_game') }}</button>
    </div>
  </div>
</template>
