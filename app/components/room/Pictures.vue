<script setup lang="ts">
const PIC = ['sunset', 'pool', 'palm', 'waves', 'grid', 'neon']
const { t } = useLang()
const i = useState('picIndex', () => 0)
const go = (d: number) => { i.value = (i.value + d + PIC.length) % PIC.length }
</script>

<template>
  <h2 class="h">{{ t('r_pictures') }}</h2>
  <p class="lead">{{ t('pics_intro') }}</p>
  <div class="slide" @click="go(1)" v-html="scene(PIC[i])"></div>
  <div class="row" style="margin-top:10px;justify-content:space-between">
    <button class="btn" @click="go(-1)">{{ t('prev') }}</button>
    <b style="font-family:var(--mono)">{{ i + 1 }}/{{ PIC.length }} · {{ t('p' + i) }}</b>
    <button class="btn pri" @click="go(1)">{{ t('next') }}</button>
  </div>
</template>
