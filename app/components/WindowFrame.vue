<script setup lang="ts">
import type { Win } from '~/composables/useWindows'

const props = defineProps<{ win: Win; ico: string; active: boolean }>()
const emit = defineEmits<{ focus: []; close: []; minimize: [] }>()
const { t } = useLang()
const { TASKBAR } = useWindows()
const el = ref<HTMLElement>()

function startDrag(e: PointerEvent) {
  if ((e.target as HTMLElement).closest('button') || matchMedia('(max-width:720px)').matches) return
  const tb = e.currentTarget as HTMLElement
  const sx = e.clientX, sy = e.clientY, ox = props.win.x, oy = props.win.y
  tb.setPointerCapture(e.pointerId)
  const mv = (ev: PointerEvent) => {
    props.win.x = Math.max(80 - el.value!.offsetWidth, Math.min(innerWidth - 80, ox + ev.clientX - sx))
    props.win.y = Math.max(0, Math.min(innerHeight - TASKBAR - 30, oy + ev.clientY - sy))
  }
  const up = () => { tb.removeEventListener('pointermove', mv); tb.removeEventListener('pointerup', up) }
  tb.addEventListener('pointermove', mv)
  tb.addEventListener('pointerup', up)
}
</script>

<template>
  <section
    ref="el" class="win" :class="{ active }" role="dialog" :aria-labelledby="'tt-' + win.id" :hidden="win.hidden"
    :style="{ left: win.x + 'px', top: win.y + 'px', width: win.w + 'px', height: win.h + 'px', zIndex: win.z }"
    @pointerdown.capture="emit('focus')"
  >
    <div class="wtb" @pointerdown="startDrag">
      <span>{{ ico }}</span>
      <span :id="'tt-' + win.id" class="tt">{{ t('r_' + win.id) }}</span>
      <button class="bevel" title="–" :aria-label="t('minimize')" @click="emit('minimize')">_</button>
      <button class="bevel" :aria-label="t('close')" @click="emit('close')">×</button>
    </div>
    <div class="wb"><slot /></div>
  </section>
</template>
