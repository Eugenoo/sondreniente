<script setup lang="ts">
const { t } = useLang()
</script>

<template>
  <h2 class="h">{{ t('mission_h') }}</h2>
  <div class="banner" v-html="scene('grid', true)"></div>
  <p class="lead" style="font-size:18px;font-weight:600">{{ t('m_lead') }}</p>
  <div class="m">
    <div v-for="n in 3" :key="n"><b>{{ t(`m${n}_h`) }}</b><span>{{ t(`m${n}`) }}</span></div>
  </div>
  <p>{{ t('m_vibe') }}</p>
</template>
