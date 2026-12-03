<script setup lang="ts">
import { TRACKS } from '~/data/site'

const { t } = useLang()
const { config } = useSite()
const playing = ref(false)

let ac: AudioContext, master: GainNode, noise: AudioBuffer
let timer: ReturnType<typeof setInterval> | null = null
let step = 0, next = 0
const spb = 60 / 98
const prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
const f = (n: number) => 440 * Math.pow(2, (n - 69) / 12)

function setup() {
  ac = new (window.AudioContext || (window as any).webkitAudioContext)()
  master = ac.createGain(); master.gain.value = .45; master.connect(ac.destination)
  noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate)
  const d = noise.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
}
function osc(type: OscillatorType, freq: number, det: number, cut: number, t0: number, dur: number, vol: number, att: number) {
  const o = ac.createOscillator(), g = ac.createGain(), fl = ac.createBiquadFilter()
  o.type = type; o.frequency.value = freq; o.detune.value = det
  fl.type = 'lowpass'; fl.frequency.value = cut
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + att); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur)
  o.connect(fl); fl.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + .05)
}
function kick(t0: number) {
  const o = ac.createOscillator(), g = ac.createGain()
  o.frequency.setValueAtTime(140, t0); o.frequency.exponentialRampToValueAtTime(40, t0 + .12)
  g.gain.setValueAtTime(.9, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + .25)
  o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + .3)
}
function hit(t0: number, hp: number, vol: number, dur: number) {
  const s = ac.createBufferSource(), g = ac.createGain(), fl = ac.createBiquadFilter()
  s.buffer = noise; fl.type = 'highpass'; fl.frequency.value = hp
  g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + dur)
  s.connect(fl); fl.connect(g); g.connect(master); s.start(t0); s.stop(t0 + dur + .02)
}
function play(st: number, t0: number) {
  const ch = prog[Math.floor(st / 16) % 4], pos = st % 16
  if (pos === 0) ch.forEach(n => [-7, 7].forEach(dt => osc('sawtooth', f(n), dt, 900, t0, spb * 4, .05, .6)))
  if (pos % 4 === 0) kick(t0)
  if (pos === 4 || pos === 12) hit(t0, 1500, .3, .18)
  if (pos % 2 === 1) hit(t0, 7000, .07, .04)
  if (pos === 0 || pos === 6 || pos === 10) osc('sawtooth', f(ch[0] - 24), 0, 500, t0, .35, .28, .01)
  if (pos % 2 === 0) osc('square', f(ch[[0, 1, 2, 1, 2, 1, 0, 2][pos / 2]] + 12), 0, 2400, t0, .28, .07, .01)
}
function sched() {
  while (next < ac.currentTime + .25) { play(step, next); next += spb / 4; step++ }
}
function stop() {
  if (timer) { clearInterval(timer); timer = null }
  if (ac) ac.suspend()
  playing.value = false
}
async function toggle() {
  if (timer) { stop(); return }
  try {
    if (!ac) setup()
    await ac.resume()
    step = 0; next = ac.currentTime + .08
    timer = setInterval(sched, 60)
    playing.value = true
  } catch (e) {}
}
onBeforeUnmount(() => { stop(); if (ac) ac.close() })
</script>

<template>
  <h2 class="h">{{ t('r_music') }}</h2>
  <p class="lead">{{ t('music_intro') }}</p>
  <div class="player">
    <button class="btn pri" @click="toggle">{{ t(playing ? 'stop' : 'play') }}</button>
    <div><b>{{ t('fm_h') }}</b><div style="font-size:13px">{{ t('fm_note') }}</div></div>
    <div class="eq" :class="{ on: playing }" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
  </div>
  <h3 class="h" style="font-size:19px">{{ t('tracks_h') }}</h3>
  <ul class="tracks">
    <li v-for="[a, s] in TRACKS" :key="a + s">
      <b>{{ a }}</b> · <a :href="'https://open.spotify.com/search/' + encodeURIComponent(a + ' ' + s)" target="_blank" rel="noopener">{{ s }}</a>
    </li>
  </ul>
  <p v-if="config.spotify">
    <a class="btn pri" style="display:inline-block;text-decoration:none;color:var(--ink)" :href="config.spotify" target="_blank" rel="noopener">{{ t('playlist') }}</a>
  </p>
</template>
