<script setup lang="ts">
import { COL } from '~/data/site'

const { t } = useLang()
const { config } = useSite()
const years = computed(() => config.value.lookbookYears)
const picked = useState<number | null>('lbYear', () => null)
const year = computed(() => (picked.value && years.value.includes(picked.value) ? picked.value : years.value[years.value.length - 1]))
const grid = computed(() => !year.value ? '' : hatGrid(year.value, Object.values(COL), 6, i => `${year.value} · 0${i + 1}`))
</script>

<template>
  <h2 v-if="years.length" class="h">{{ t('r_lookbook') }}</h2>
  <div v-if="years.length" class="tabs" role="tablist">
    <button v-for="y in years" :key="y" class="tab" role="tab" :aria-selected="year === y" @click="picked = y">{{ y }}</button>
  </div>
  <div v-html="grid"></div>
</template>
