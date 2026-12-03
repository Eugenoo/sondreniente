<script setup lang="ts">
const { t } = useLang()
</script>

<template>
  <h2 class="h">{{ t('about_h') }}</h2>
  <div class="banner" v-html="scene('sunset', true)"></div>
  <p class="lead">{{ t('about_1') }}</p>
  <p class="lead">{{ t('about_2') }}</p>
  <p class="lead">{{ t('about_3') }}</p>
  <dl class="kv">
    <dt>{{ t('f_circ') }}</dt><dd>{{ t('f_circ_v') }}</dd>
    <dt>{{ t('f_hand') }}</dt><dd>{{ t('f_hand_v') }}</dd>
    <dt>{{ t('f_pal') }}</dt><dd>{{ t('f_pal_v') }}</dd>
    <dt>{{ t('f_mood') }}</dt><dd>{{ t('f_mood_v') }}</dd>
  </dl>
</template>
