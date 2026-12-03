<script setup lang="ts">
import { COL } from '~/data/site'

const props = defineProps<{ room: string }>()
const { t } = useLang()
const green = computed(() => props.room === 'green')
const grid = computed(() =>
  hatGrid(green.value ? 7 : 11,
    green.value ? [COL.green, COL.turq, COL.white, COL.gray, COL.sky] : [COL.pink, COL.violet, COL.white, COL.sky, COL.gray], 6))
</script>

<template>
  <h2 class="h">{{ t('r_' + room) }}</h2>
  <p class="lead">{{ t(room + '_intro') }}</p>
  <div class="banner" v-html="scene(room, true)"></div>
  <div v-html="grid"></div>
</template>
