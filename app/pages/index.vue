<script setup lang="ts">
import { ROOMS, wallpaperStyle, fontStyle } from '~/data/site'
import RoomShopping from '~/components/room/Shopping.vue'
import RoomAbout from '~/components/room/About.vue'
import RoomLookbook from '~/components/room/Lookbook.vue'
import RoomMusic from '~/components/room/Music.vue'
import RoomGaming from '~/components/room/Gaming.vue'
import RoomColor from '~/components/room/Color.vue'
import RoomInspo from '~/components/room/Inspo.vue'
import RoomPaint from '~/components/room/Paint.vue'
import RoomPictures from '~/components/room/Pictures.vue'
import RoomMission from '~/components/room/Mission.vue'
import RoomContact from '~/components/room/Contact.vue'
import RoomClock from '~/components/room/Clock.vue'
import RoomCalculator from '~/components/room/Calculator.vue'

const { lang, t, locale, setLang, initLang } = useLang()
const { igURL, config, loadSite } = useSite()
await callOnce('site', loadSite, { mode: 'navigation' })
const { start: startGlitch } = useGlitch()
const { wins, activeId, startOpen, open, close, focus, minimize, toggleTask } = useWindows()

const rooms: Record<string, any> = {
  shopping: RoomShopping, about: RoomAbout, lookbook: RoomLookbook, music: RoomMusic, gaming: RoomGaming,
  green: RoomColor, inspo: RoomInspo, paint: RoomPaint, pictures: RoomPictures,
  mission: RoomMission, contact: RoomContact, clock: RoomClock, calculator: RoomCalculator
}
const roomImg: Record<string, string> = { contact: '/icons/phone.png', mission: '/icons/text_file_2.png', music: '/icons/music.png', paint: '/icons/paint.png', lookbook: '/icons/movies.png', clock: '/icons/clock.png', calculator: '/icons/calculator.png' }
/* rooms that open empty for now: the ones that still wear the plain folder icon (gaming stays full) */
const emptied = new Set(['shopping', 'about', 'mission', 'inspo', 'pictures', 'green'])
const isOpen = (id: string) => wins.value.some(w => w.id === id)
const iconOf = (id: string) => roomImg[id] ?? (isOpen(id) ? '/icons/folder_open.png' : '/icons/folder_closed.png')

/* a start menu taller than the screen drops the two desk tools so the rest fits without scrolling */
const TOOLS = new Set(['clock', 'calculator'])
const compactStart = ref(false)
async function fitStart() {
  if (!startOpen.value) return
  compactStart.value = false
  await nextTick()
  const list = document.querySelector<HTMLElement>('.startlist')
  compactStart.value = !!list && list.scrollHeight > list.clientHeight
}
watch(startOpen, fitStart)
const wall = computed(() => wallpaperStyle(config.value.wallpaper))
const icoOf = (id: string) => ROOMS.find(r => r.id === id)!.ico

useHead({ htmlAttrs: { lang, style: computed(() => fontStyle(config.value.fonts)) } })

const palms = palm(90, 60, 1.3, '#0d1240') + palm(200, 100, 1, '#0d1240')
const now = ref<Date | null>(null)
const clock = computed(() =>
  now.value ? now.value.toLocaleTimeString(locale.value, { hour: '2-digit', minute: '2-digit' }) : '')

const fromHash = () => {
  const id = location.hash.slice(1)
  if (ROOMS.some(r => r.id === id)) open(id)
}
const onDocPointer = (e: PointerEvent) => {
  if (!(e.target as HTMLElement).closest('#start,#startbtn')) startOpen.value = false
}

let timer: ReturnType<typeof setInterval>
onMounted(() => {
  initLang()
  now.value = new Date()
  timer = setInterval(() => (now.value = new Date()), 20000)
  document.addEventListener('pointerdown', onDocPointer)
  addEventListener('hashchange', fromHash)
  addEventListener('resize', fitStart)
  const id = location.hash.slice(1)
  if (ROOMS.some(r => r.id === id)) open(id)
  else if (!matchMedia('(max-width:720px)').matches) open('shopping')
})
onBeforeUnmount(() => {
  clearInterval(timer)
  document.removeEventListener('pointerdown', onDocPointer)
  removeEventListener('hashchange', fromHash)
  removeEventListener('resize', fitStart)
})
</script>

<template>
  <div id="desktop" class="desktop-dark" :style="wall">
    <div class="sun" aria-hidden="true"></div>
    <div class="sea" aria-hidden="true"></div>
    <svg class="palms" viewBox="0 0 300 260" aria-hidden="true" v-html="palms"></svg>
    <header class="brand"><h1><small>Welcome to</small>Sondreniente</h1></header>
    <nav class="icons" aria-label="Rooms">
      <template v-for="r in ROOMS" :key="r.id">
        <!-- "my computer" sits between info.exe and the clock -->
        <button v-if="r.id === 'clock'" class="icon" @click="startGlitch">
          <img class="folder" src="/icons/this_computer.png" alt="" draggable="false"><span>{{ t('r_computer') }}</span>
        </button>
        <button class="icon" @click="open(r.id)">
          <img class="folder" :src="iconOf(r.id)" alt="" draggable="false"><span>{{ t('r_' + r.id) }}</span>
        </button>
      </template>
      <a class="icon" :href="igURL" target="_blank" rel="noopener">
        <img class="folder" src="/icons/folder_closed.png" alt="" draggable="false"><span>{{ t('r_instagram') }}</span>
      </a>
    </nav>
  </div>

  <div id="wins">
    <WindowFrame
      v-for="w in wins" :key="w.id" :win="w" :ico="icoOf(w.id)" :active="activeId === w.id"
      @focus="focus(w.id)" @close="close(w.id)" @minimize="minimize(w.id)"
    >
      <component :is="rooms[w.id]" v-if="!emptied.has(w.id)" v-bind="w.id === 'green' ? { room: w.id } : {}" />
    </WindowFrame>
  </div>

  <GlitchWindows />

  <div id="start" :hidden="!startOpen">
    <NuxtLink to="/admin" class="startband" title="Admin">Sondreniente</NuxtLink>
    <div class="startlist">
      <template v-for="r in ROOMS" :key="r.id">
        <button v-if="!(compactStart && TOOLS.has(r.id))" @click="open(r.id)">
          <img class="sico" :src="iconOf(r.id)" alt="" draggable="false"><span>{{ t('r_' + r.id) }}</span>
        </button>
      </template>
      <hr>
      <a href="https://odwrotnie.com" target="_blank" rel="noopener">
        <img class="sico" src="/icons/tools.png" alt="" draggable="false"><span>made with <img class="heart" src="/icons/heart.png" alt="love" draggable="false"> by <span class="flip">odwrotnie</span></span>
      </a>
      <a :href="igURL" target="_blank" rel="noopener">
        <img class="sico" src="/icons/folder_closed.png" alt="" draggable="false"><span>{{ t('r_instagram') }}</span>
      </a>
    </div>
  </div>

  <footer id="taskbar">
    <button
      id="startbtn" class="startbtn bevel" :class="{ pressed: startOpen }" :aria-expanded="startOpen" aria-controls="start"
      @click="startOpen = !startOpen"
    >
      <span class="logo" aria-hidden="true">
        <i style="background:var(--turq)"></i><i style="background:var(--pink)"></i><i style="background:var(--ultra)"></i><i style="background:var(--green)"></i>
      </span>Sondreniente
    </button>
    <div id="tasks">
      <button
        v-for="w in wins" :key="w.id" class="tbtn bevel" :class="{ pressed: activeId === w.id && !w.hidden }"
        @click="toggleTask(w.id)"
      >{{ icoOf(w.id) }} <span>{{ t('r_' + w.id) }}</span></button>
    </div>
    <div class="tray">
      <div class="lang" role="group" aria-label="Language">
        <button :aria-pressed="lang === 'pl'" @click="setLang('pl')">PL</button>
        <button :aria-pressed="lang === 'en'" @click="setLang('en')">EN</button>
      </div>
      <span class="clock">{{ clock }}</span>
    </div>
  </footer>
</template>
