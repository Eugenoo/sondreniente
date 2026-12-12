<script setup lang="ts">
const { locale } = useLang()
const now = ref<Date | null>(null)
let timer: ReturnType<typeof setInterval>
onMounted(() => { now.value = new Date(); timer = setInterval(() => (now.value = new Date()), 1000) })
onBeforeUnmount(() => clearInterval(timer))

const hands = computed(() => {
  const d = now.value ?? new Date(0)
  const s = d.getSeconds(), m = d.getMinutes() + s / 60, h = (d.getHours() % 12) + m / 60
  return { s: s * 6, m: m * 6, h: h * 30 }
})
const digital = computed(() => now.value?.toLocaleTimeString(locale.value, { hour: '2-digit', minute: '2-digit', second: '2-digit' }) ?? '')
const date = computed(() => now.value?.toLocaleDateString(locale.value, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) ?? '')
</script>

<template>
  <div class="clock95">
    <svg viewBox="-100 -100 200 200" role="img" :aria-label="digital">
      <circle r="94" fill="#fff" stroke="#0d1240" stroke-width="3" />
      <circle r="88" fill="none" stroke="#55608a" stroke-width="1" />
      <line
        v-for="i in 60" :key="i" y1="-84" :y2="i % 5 === 0 ? -72 : -79"
        :stroke="i % 5 === 0 ? '#0d1240' : '#55608a'" :stroke-width="i % 5 === 0 ? 3 : 1" :transform="`rotate(${i * 6})`"
      />
      <line y1="8" y2="-50" stroke="#0d1240" stroke-width="6" stroke-linecap="square" :transform="`rotate(${hands.h})`" />
      <line y1="10" y2="-72" stroke="#1b2bb8" stroke-width="4" stroke-linecap="square" :transform="`rotate(${hands.m})`" />
      <line y1="14" y2="-78" stroke="#ff77c0" stroke-width="1.5" :transform="`rotate(${hands.s})`" />
      <circle r="5" fill="#0d1240" />
    </svg>
    <div class="digital" aria-hidden="true">{{ digital }}</div>
    <div class="cdate">{{ date }}</div>
  </div>
</template>
