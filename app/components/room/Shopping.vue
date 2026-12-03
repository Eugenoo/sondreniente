<script setup lang="ts">
import { COL } from '~/data/site'
import type { Product } from '~/composables/useSite'

const { t, money } = useLang()
const { config: CONFIG, products: PRODUCTS, igURL } = useSite()
const shop = useShop()
const TABS = ['always', 'small', 'custom', 'order'] as const

const count = computed(() => Object.values(shop.value.cart).reduce((a, b) => a + b, 0))
const items = computed(() =>
  Object.entries(shop.value.cart).map(([id, q]) => ({ p: PRODUCTS.value.find(x => x.id === id)!, q })).filter(i => i.p))
const sum = computed(() => items.value.reduce((a, { p, q }) => a + p.price * q, 0))
const colorList = computed(() => shop.value.colors.map(k => t('c_' + k)).join(', '))
const empty = computed(() => !items.value.length && !shop.value.colors.length)
const list = computed(() => PRODUCTS.value.filter(p => (shop.value.tab === 'small' ? p.stock : !p.stock)))

const orderMsg = computed(() => {
  const L = [t(items.value.length ? 'msg_hi' : 'msg_custom')]
  items.value.forEach(({ p, q }) => L.push(`- ${p.name} ×${q} (${money(p.price * q)})`))
  L.push(t('msg_size', { c: CONFIG.value.circumference }))
  if (shop.value.colors.length) L.push(t('msg_colors', { c: colorList.value }))
  if (shop.value.notes.trim()) L.push(t('msg_notes', { n: shop.value.notes.trim() }))
  return L.join('\n')
})
const mailto = computed(() => `mailto:${CONFIG.value.email}?subject=Sondreniente&body=${encodeURIComponent(orderMsg.value)}`)

const qty = (p: Product) => shop.value.cart[p.id] || 0
const isFull = (p: Product) => !!p.stock && qty(p) >= p.stock
function add(p: Product) {
  const q = qty(p) + 1
  if (!p.stock || q <= p.stock) shop.value.cart[p.id] = q
}
const remove = (id: string) => { delete shop.value.cart[id] }
function toggleColor(k: string) {
  const c = shop.value.colors
  const i = c.indexOf(k)
  i >= 0 ? c.splice(i, 1) : c.push(k)
}

const copied = ref('')
async function copy() {
  copied.value = (await copyText(orderMsg.value)) ? 'copied' : 'copy_fail'
  setTimeout(() => (copied.value = ''), 1800)
}
</script>

<template>
  <h2 class="h">{{ t('shop_h') }}</h2>
  <p class="lead">{{ t('shop_intro') }}</p>
  <p class="note">{{ t('shop_size') }}</p>
  <div class="tabs" role="tablist">
    <button v-for="k in TABS" :key="k" class="tab" role="tab" :aria-selected="shop.tab === k" @click="shop.tab = k">
      {{ t('tab_' + k) }}<template v-if="k === 'order' && count"> ({{ count }})</template>
    </button>
  </div>

  <div v-if="shop.tab === 'always' || shop.tab === 'small'">
    <p class="lead">{{ t(shop.tab === 'always' ? 'always_blurb' : 'small_blurb') }}</p>
    <div class="grid">
      <article v-for="p in list" :key="p.id" class="card">
        <div v-if="p.image" class="tile" :style="{ background: p.bg }"><img :src="p.image" :alt="p.name" loading="lazy"></div>
        <div v-else class="tile" :style="{ background: p.bg }" v-html="hat(p.c[0], p.c[1], p.c[2], p.c[3])"></div>
        <div class="cb">
          <h3>{{ p.name }}</h3>
          <div class="row">
            <b>{{ money(p.price) }}</b>
            <span v-if="p.stock" class="badge">{{ t('left_n', { n: p.stock }) }}</span>
            <span v-else class="badge alt">{{ t('made_after') }}</span>
          </div>
          <button class="btn pri" :disabled="isFull(p)" @click="add(p)">{{ t('add') }}<template v-if="qty(p)"> ({{ qty(p) }})</template></button>
        </div>
      </article>
    </div>
  </div>

  <div v-else-if="shop.tab === 'custom'">
    <h3 class="h" style="font-size:19px">{{ t('custom_h') }}</h3>
    <p class="lead">{{ t('custom_intro') }}</p>
    <div class="swatches">
      <button v-for="(hex, k) in COL" :key="k" class="sw" :aria-pressed="shop.colors.includes(k)" @click="toggleColor(k)">
        <i :style="{ background: hex }"></i>{{ t('c_' + k) }}
      </button>
    </div>
    <p class="note">{{ t('custom_hint') }}</p>
    <button class="btn pri" @click="shop.tab = 'order'">{{ t('tab_order') }}</button>
  </div>

  <div v-else>
    <h3 class="h" style="font-size:19px">{{ t('order_h') }}</h3>
    <p v-if="empty" class="lead">{{ t('order_empty') }}</p>
    <template v-else>
      <ul class="lines">
        <li v-for="{ p, q } in items" :key="p.id">
          <span>{{ p.name }} ×{{ q }}</span>
          <span>{{ money(p.price * q) }} <button class="btn" @click="remove(p.id)">{{ t('remove') }}</button></span>
        </li>
      </ul>
      <p v-if="items.length"><b>{{ t('total') }}: {{ money(sum) }}</b></p>
      <p v-if="shop.colors.length">{{ t('msg_colors', { c: colorList }) }}</p>
      <label for="notes">{{ t('notes_label') }}</label>
      <textarea id="notes" v-model="shop.notes" rows="2" :placeholder="t('notes_ph')"></textarea>
      <label for="msg">{{ t('msg_label') }}</label>
      <textarea id="msg" :value="orderMsg" rows="6" readonly></textarea>
      <div class="row" style="justify-content:flex-start;margin:10px 0">
        <button class="btn pri" @click="copy">{{ t(copied || 'copy_msg') }}</button>
        <a :href="mailto">{{ t('mail_open') }}</a>
      </div>
      <p class="note">{{ t('order_how') }}</p>
      <dl class="kv">
        <dt>{{ t('email_l') }}</dt><dd>{{ CONFIG.email }}</dd>
        <dt>{{ t('ig_l') }}</dt><dd><a :href="igURL" target="_blank" rel="noopener">@{{ CONFIG.instagram }}</a></dd>
      </dl>
    </template>
  </div>
</template>
