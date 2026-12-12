<script setup lang="ts">
type Op = '+' | '-' | '*' | '/'

const display = ref('0')
const acc = ref<number | null>(null)
const op = ref<Op | null>(null)
const fresh = ref(true)
const mem = ref(0)
const error = ref(false)

const num = () => parseFloat(display.value)
const show = (n: number) => {
  if (!Number.isFinite(n)) { error.value = true; display.value = 'Error'; return }
  display.value = String(parseFloat(n.toPrecision(12)))
}
const calc = (a: number, o: Op, b: number) => o === '+' ? a + b : o === '-' ? a - b : o === '*' ? a * b : a / b

function reset() { display.value = '0'; acc.value = null; op.value = null; fresh.value = true; error.value = false }
function digit(d: string) {
  if (error.value) reset()
  if (fresh.value) { display.value = d; fresh.value = false }
  else if (display.value.replace(/[-.]/g, '').length < 12) display.value = display.value === '0' ? d : display.value + d
}
function dot() {
  if (error.value) reset()
  if (fresh.value) { display.value = '0.'; fresh.value = false }
  else if (!display.value.includes('.')) display.value += '.'
}
function neg() { if (!error.value && num() !== 0) display.value = display.value.startsWith('-') ? display.value.slice(1) : '-' + display.value }
function back() {
  if (error.value || fresh.value) return
  display.value = display.value.length > 1 && display.value !== '-0' ? display.value.slice(0, -1) : '0'
  if (display.value === '-') display.value = '0'
}
function ce() { display.value = '0'; fresh.value = true; error.value = false }
function operate(o: Op) {
  if (error.value) return
  if (op.value && !fresh.value) show(calc(acc.value!, op.value, num()))
  if (error.value) return
  acc.value = num(); op.value = o; fresh.value = true
}
function equals() {
  if (error.value || !op.value) return
  show(calc(acc.value!, op.value, num()))
  acc.value = null; op.value = null; fresh.value = true
}
function unary(f: (n: number) => number) { if (!error.value) { show(f(num())); fresh.value = true } }
const sqrt = () => unary(Math.sqrt)
const inv = () => unary(n => 1 / n)
function pct() { if (!error.value && acc.value !== null) { show(acc.value * num() / 100); fresh.value = true } }

const mc = () => { mem.value = 0 }
const mr = () => { if (!error.value) { display.value = String(mem.value); fresh.value = true } }
const ms = () => { if (!error.value) { mem.value = num(); fresh.value = true } }
const mplus = () => { if (!error.value) { mem.value += num(); fresh.value = true } }

const keys: [string, () => void, string?][] = [
  ['MC', mc, 'mem'], ['7', () => digit('7')], ['8', () => digit('8')], ['9', () => digit('9')], ['/', () => operate('/'), 'op'], ['√', sqrt],
  ['MR', mr, 'mem'], ['4', () => digit('4')], ['5', () => digit('5')], ['6', () => digit('6')], ['*', () => operate('*'), 'op'], ['%', pct],
  ['MS', ms, 'mem'], ['1', () => digit('1')], ['2', () => digit('2')], ['3', () => digit('3')], ['-', () => operate('-'), 'op'], ['1/x', inv],
  ['M+', mplus, 'mem'], ['0', () => digit('0')], ['+/-', neg], ['.', dot], ['+', () => operate('+'), 'op'], ['=', equals, 'equals']
]

const onKey = (e: KeyboardEvent) => {
  const k = e.key
  if (/^[0-9]$/.test(k)) digit(k)
  else if (k === '.' || k === ',') dot()
  else if (k === '+' || k === '-' || k === '*' || k === '/') operate(k)
  else if (k === 'Enter' || k === '=') equals()
  else if (k === 'Backspace') back()
  else if (k === 'Escape') reset()
  else return
  e.preventDefault()
}
</script>

<template>
  <div class="calc95" tabindex="0" @keydown="onKey">
    <div class="cdisp" aria-live="polite"><i v-if="mem !== 0" class="cm">M</i>{{ display }}</div>
    <div class="ctop">
      <button class="btn" @click="back">←</button>
      <button class="btn" @click="ce">CE</button>
      <button class="btn" @click="reset">C</button>
    </div>
    <div class="ckeys">
      <button v-for="[label, fn, kind] in keys" :key="label" class="btn" :class="kind" @click="fn">{{ label }}</button>
    </div>
  </div>
</template>
