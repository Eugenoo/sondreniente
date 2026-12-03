<script setup lang="ts">
import { COL } from '~/data/site'

const { t } = useLang()
const dark = ['ultra', 'blue', 'violet']
</script>

<template>
  <h2 class="h">{{ t('r_inspo') }}</h2>
  <p class="lead">{{ t('inspo_intro') }}</p>
  <h3 class="h" style="font-size:19px">{{ t('palette_h') }}</h3>
  <div class="pal">
    <div v-for="(hex, k) in COL" :key="k" :style="{ background: hex, color: dark.includes(k) ? '#fff' : '#0d1240' }">{{ t('c_' + k) }}</div>
  </div>
  <h3 class="h" style="font-size:19px">{{ t('vibe_h') }}</h3>
  <div class="chips"><span v-for="n in 4" :key="n" class="chip">{{ t('v' + n) }}</span></div>
  <div class="stickers" aria-hidden="true">💚💕🌴🌊👙🛼🧤🍬🤍🎽💅🐟👾🩴👛🐬🌎🏄‍♀️💿🔫🧿🖼</div>
</template>
