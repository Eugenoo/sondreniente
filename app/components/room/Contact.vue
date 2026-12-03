<script setup lang="ts">
const { t, locale } = useLang()
const { config: CONFIG, igURL } = useSite()
const copied = ref('')
const now = new Date()
const odd = now.getDate() % 2 === 1
const today = computed(() => {
  const d = now.toLocaleDateString(locale.value, { day: 'numeric', month: 'long' })
  return t(odd ? 'today_odd' : 'today_even', { d })
})
async function copy() {
  copied.value = (await copyText(CONFIG.value.email)) ? 'copied' : 'copy_fail'
  setTimeout(() => (copied.value = ''), 1800)
}
</script>

<template>
  <h2 class="h">{{ t('contact_h') }}</h2>
  <p class="lead">{{ t('contact_intro') }}</p>
  <dl class="kv">
    <dt>{{ t('email_l') }}</dt>
    <dd><span>{{ CONFIG.email }}</span> <button class="btn" @click="copy">{{ t(copied || 'copy_email') }}</button></dd>
    <dt>{{ t('ig_l') }}</dt>
    <dd><a :href="igURL" target="_blank" rel="noopener">@{{ CONFIG.instagram }}</a></dd>
    <template v-if="CONFIG.phone"><dt>{{ t('phone_l') }}</dt><dd>{{ CONFIG.phone }}</dd></template>
  </dl>
  <p><b>{{ t('calls_rule') }}</b></p>
  <p><span class="badge-call" :class="{ even: !odd }">{{ today }}</span></p>
</template>
