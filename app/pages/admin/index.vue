<script setup lang="ts">
import { COL, TINTS, DEFAULT_WALLPAPER, wallpaperStyle, FONTS, DEFAULT_FONTS, fontStyle } from '~/data/site'
import type { ProductRow, SiteData, Wallpaper, Fonts } from '~/data/site'

useHead({ title: 'Admin · Sondreniente', meta: [{ name: 'robots', content: 'noindex' }], bodyAttrs: { class: 'admin' } })

const PATTERNS = ['stripes', 'dots', 'waves', 'half']
const colorKeys = Object.keys(COL)
const errText = (e: any) => e?.data?.statusMessage || e?.statusMessage || 'Something went wrong'

const state = ref<'loading' | 'out' | 'in'>('loading')
const tab = ref<'products' | 'drawings' | 'settings' | 'wallpaper' | 'fonts'>('products')
const password = ref('')
const loginError = ref('')

type Row = ProductRow & { msg?: string; bad?: boolean }
const rows = ref<Row[]>([])
const blank = (): ProductRow => ({ id: '', name: '', price: 89, stock: null, c1: 'turq', c2: 'white', c3: 'sky', pattern: 'stripes', image: null })
const fresh = ref<ProductRow>(blank())
const freshMsg = ref('')

const form = reactive({ email: '', instagram: '', phone: '', spotify: '', circumference: 57, years: '' })
const wp = reactive<Wallpaper>({ ...DEFAULT_WALLPAPER })
const wpStyle = computed(() => wallpaperStyle(wp))
const wpMsg = ref('')
const wpBad = ref(false)
const SLIDERS: { k: keyof Wallpaper; label: string; min: number; max: number; step: number }[] = [
  { k: 'fx', label: 'Horizontal stretch (smaller = longer clouds)', min: 0.002, max: 0.1, step: 0.002 },
  { k: 'fy', label: 'Vertical stretch (smaller = taller clouds)', min: 0.002, max: 0.1, step: 0.002 },
  { k: 'octaves', label: 'Detail (layers of fluff)', min: 1, max: 6, step: 1 },
  { k: 'density', label: 'Density (cloud contrast)', min: 0.2, max: 4, step: 0.1 },
  { k: 'cutoff', label: 'Amount of cloud (lower = fewer clouds)', min: -2, max: 0.5, step: 0.05 },
  { k: 'size', label: 'Tile size (px)', min: 100, max: 700, step: 10 },
  { k: 'seed', label: 'Pattern seed', min: 0, max: 99, step: 1 }
]
const wpReset = () => Object.assign(wp, DEFAULT_WALLPAPER)
const wpRandom = () => { wp.seed = Math.floor(Math.random() * 100) }
async function saveWallpaper() {
  wpMsg.value = ''; wpBad.value = false
  try { await $fetch('/api/admin/wallpaper', { method: 'PUT', body: { ...wp } }); wpMsg.value = 'Saved' }
  catch (e) { wpMsg.value = errText(e); wpBad.value = true }
}
const fonts = reactive<Fonts>({ ...DEFAULT_FONTS })
const fontsStyle = computed(() => fontStyle(fonts))
const fontsMsg = ref('')
const fontsBad = ref(false)
const fontsReset = () => Object.assign(fonts, DEFAULT_FONTS)
async function saveFonts() {
  fontsMsg.value = ''; fontsBad.value = false
  try { await $fetch('/api/admin/fonts', { method: 'PUT', body: { ...fonts } }); fontsMsg.value = 'Saved' }
  catch (e) { fontsMsg.value = errText(e); fontsBad.value = true }
}
const settingsMsg = ref('')
const settingsBad = ref(false)

type Drawing = { id: string; url: string; status: 'pending' | 'approved' }
const drawings = ref<Drawing[]>([])
const pendingN = computed(() => drawings.value.filter(d => d.status === 'pending').length)
const loadDrawings = async () => { drawings.value = await $fetch<Drawing[]>('/api/admin/drawings') }
async function setDrawing(d: Drawing, status: Drawing['status']) {
  try { await $fetch(`/api/admin/drawings/${d.id}`, { method: 'PUT', body: { status } }); d.status = status } catch (e) { alert(errText(e)) }
}
async function delDrawing(d: Drawing) {
  if (!confirm('Delete this drawing for good?')) return
  try { await $fetch(`/api/admin/drawings/${d.id}`, { method: 'DELETE' }); drawings.value = drawings.value.filter(x => x.id !== d.id) } catch (e) { alert(errText(e)) }
}

async function load() {
  await loadDrawings()
  const d = await $fetch<SiteData>('/api/site')
  rows.value = d.products.map(p => ({ ...p }))
  Object.assign(form, { ...d.config, years: d.config.lookbookYears.join(', ') })
  Object.assign(wp, d.config.wallpaper)
  Object.assign(fonts, d.config.fonts)
}
async function enter() {
  try { await $fetch('/api/admin/me'); await load(); state.value = 'in' } catch (e) { state.value = 'out' }
}
onMounted(enter)

async function login() {
  loginError.value = ''
  try {
    await $fetch('/api/admin/login', { method: 'POST', body: { password: password.value } })
    password.value = ''
    await enter()
  } catch (e) { loginError.value = errText(e) }
}
async function logout() {
  await $fetch('/api/admin/logout', { method: 'POST' })
  state.value = 'out'
}

const body = (p: ProductRow) => ({ name: p.name, price: p.price, stock: p.stock === null || (p.stock as any) === '' ? null : p.stock, c1: p.c1, c2: p.c2, c3: p.c3, pattern: p.pattern, image: p.image || null })

/* shrink in the browser first: phones and cameras produce huge files */
async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file)
  const scale = Math.min(1, 1200 / bmp.width)
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale)
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height)
  return await new Promise((ok, no) => c.toBlob(b => (b ? ok(b) : no(new Error('Could not read that image'))), 'image/webp', 0.85))
}
async function pickPhoto(e: Event, target: { image: string | null }, setMsg: (m: string, bad?: boolean) => void) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]; input.value = ''
  if (!file) return
  setMsg('Uploading…')
  try {
    const fd = new FormData(); fd.append('file', await shrink(file), 'photo.webp')
    const { url } = await $fetch<{ url: string }>('/api/admin/upload', { method: 'POST', body: fd })
    target.image = url
    setMsg('Photo ready: press Save to keep it')
  } catch (err) { setMsg(errText(err), true) }
}

async function saveRow(r: Row) {
  r.msg = ''; r.bad = false
  try { await $fetch(`/api/admin/products/${r.id}`, { method: 'PUT', body: body(r) }); r.msg = 'Saved' }
  catch (e) { r.msg = errText(e); r.bad = true }
}
async function removeRow(r: Row) {
  if (!confirm(`Delete "${r.name}"?`)) return
  try { await $fetch(`/api/admin/products/${r.id}`, { method: 'DELETE' }); rows.value = rows.value.filter(x => x.id !== r.id) }
  catch (e) { r.msg = errText(e); r.bad = true }
}
async function addRow() {
  freshMsg.value = ''
  try {
    await $fetch('/api/admin/products', { method: 'POST', body: body(fresh.value) })
    fresh.value = blank(); await load(); freshMsg.value = 'Added'
  } catch (e) { freshMsg.value = errText(e) }
}
async function saveSettings() {
  settingsMsg.value = ''; settingsBad.value = false
  const lookbookYears = form.years.split(/[\s,]+/).filter(Boolean).map(Number)
  try {
    await $fetch('/api/admin/settings', { method: 'PUT', body: { ...form, lookbookYears } })
    settingsMsg.value = 'Saved'
  } catch (e) { settingsMsg.value = errText(e); settingsBad.value = true }
}
</script>

<template>
  <main class="adm">
    <section class="win">
      <div class="wtb">
        <span>🧢</span><span class="tt">Sondreniente · admin</span>
        <NuxtLink to="/">← site</NuxtLink>
        <button v-if="state === 'in'" class="bevel" style="width:auto;padding:0 8px" @click="logout">Log out</button>
      </div>
      <div class="wb">
        <p v-if="state === 'loading'">Loading…</p>

        <form v-else-if="state === 'out'" style="max-width:340px" @submit.prevent="login">
          <h2 class="h">Log in</h2>
          <label for="pw">Password</label>
          <input id="pw" v-model="password" type="password" autocomplete="current-password" autofocus>
          <p v-if="loginError" class="err">{{ loginError }}</p>
          <p><button class="btn pri" type="submit">Log in</button></p>
        </form>

        <template v-else>
          <div class="tabs" role="tablist">
            <button class="tab" role="tab" :aria-selected="tab === 'products'" @click="tab = 'products'">Products</button>
            <button class="tab" role="tab" :aria-selected="tab === 'drawings'" @click="tab = 'drawings'; loadDrawings()">Drawings<template v-if="pendingN"> ({{ pendingN }} new)</template></button>
            <button class="tab" role="tab" :aria-selected="tab === 'settings'" @click="tab = 'settings'">Site settings</button>
            <button class="tab" role="tab" :aria-selected="tab === 'wallpaper'" @click="tab = 'wallpaper'">Wallpaper</button>
            <button class="tab" role="tab" :aria-selected="tab === 'fonts'" @click="tab = 'fonts'">Fonts</button>
          </div>

          <div v-if="tab === 'drawings'">
            <p class="note">Drawings from the paint room. The visitor always sees their own; only <b>approved</b> ones show in the public gallery.</p>
            <div class="grid">
              <figure v-for="d in drawings" :key="d.id" class="dw">
                <img :src="d.url" alt="">
                <span class="badge" :class="{ alt: d.status === 'approved' }">{{ d.status === 'approved' ? 'public' : 'waiting' }}</span>
                <span class="acts">
                  <button v-if="d.status === 'pending'" class="btn pri" @click="setDrawing(d, 'approved')">Approve</button>
                  <button v-else class="btn" @click="setDrawing(d, 'pending')">Hide</button>
                  <button class="btn" @click="delDrawing(d)">Delete</button>
                </span>
              </figure>
            </div>
          </div>

          <div v-else-if="tab === 'products'">
            <p class="note">Leave <b>stock</b> empty for hats that are always available (sewn after the order). A number puts the hat in “Small batch”.</p>
            <div v-for="(r, i) in rows" :key="r.id" class="prow">
              <div>
                <div class="tile" :style="{ background: TINTS[i % 4] }"><img v-if="r.image" :src="r.image" alt=""><span v-else style="display:contents" v-html="hat(COL[r.c1], COL[r.c2], r.pattern, COL[r.c3])"></span></div>
                <label class="btn photo">Photo<input type="file" accept="image/*" hidden @change="pickPhoto($event, r, (m, bad) => { r.msg = m; r.bad = !!bad })"></label>
                <button v-if="r.image" class="btn" @click="r.image = null">No photo</button>
              </div>
              <div>
                <div class="fields">
                  <div class="wide"><label>Name</label><input v-model="r.name" type="text" maxlength="60"></div>
                  <div><label>Price (PLN)</label><input v-model.number="r.price" type="number" min="0"></div>
                  <div><label>Stock</label><input v-model.number="r.stock" type="number" min="0" placeholder="always"></div>
                  <div><label>Hat color</label><select v-model="r.c1"><option v-for="k in colorKeys" :key="k" :value="k">{{ k }}</option></select></div>
                  <div><label>Brim color</label><select v-model="r.c2"><option v-for="k in colorKeys" :key="k" :value="k">{{ k }}</option></select></div>
                  <div><label>Pattern</label><select v-model="r.pattern"><option v-for="k in PATTERNS" :key="k">{{ k }}</option></select></div>
                  <div><label>Pattern color</label><select v-model="r.c3"><option v-for="k in colorKeys" :key="k" :value="k">{{ k }}</option></select></div>
                </div>
                <div class="acts">
                  <button class="btn pri" @click="saveRow(r)">Save</button>
                  <button class="btn danger" @click="removeRow(r)">Delete</button>
                  <span :class="r.bad ? 'err' : 'ok'">{{ r.msg }}</span>
                </div>
              </div>
            </div>

            <h3 class="h" style="font-size:19px;margin-top:18px">Add a hat</h3>
            <div class="prow" style="border:0">
              <div>
                <div class="tile" :style="{ background: TINTS[0] }"><img v-if="fresh.image" :src="fresh.image" alt=""><span v-else style="display:contents" v-html="hat(COL[fresh.c1], COL[fresh.c2], fresh.pattern, COL[fresh.c3])"></span></div>
                <label class="btn photo">Photo<input type="file" accept="image/*" hidden @change="pickPhoto($event, fresh, (m) => { freshMsg = m })"></label>
                <button v-if="fresh.image" class="btn" @click="fresh.image = null">No photo</button>
              </div>
              <div>
                <div class="fields">
                  <div class="wide"><label>Name</label><input v-model="fresh.name" type="text" maxlength="60"></div>
                  <div><label>Price (PLN)</label><input v-model.number="fresh.price" type="number" min="0"></div>
                  <div><label>Stock</label><input v-model.number="fresh.stock" type="number" min="0" placeholder="always"></div>
                  <div><label>Hat color</label><select v-model="fresh.c1"><option v-for="k in colorKeys" :key="k" :value="k">{{ k }}</option></select></div>
                  <div><label>Brim color</label><select v-model="fresh.c2"><option v-for="k in colorKeys" :key="k" :value="k">{{ k }}</option></select></div>
                  <div><label>Pattern</label><select v-model="fresh.pattern"><option v-for="k in PATTERNS" :key="k">{{ k }}</option></select></div>
                  <div><label>Pattern color</label><select v-model="fresh.c3"><option v-for="k in colorKeys" :key="k" :value="k">{{ k }}</option></select></div>
                </div>
                <div class="acts">
                  <button class="btn pri" @click="addRow">Add</button>
                  <span :class="/^(Added|Uploading|Photo ready)/.test(freshMsg) ? 'ok' : 'err'">{{ freshMsg }}</span>
                </div>
              </div>
            </div>
          </div>

          <form v-else-if="tab === 'wallpaper'" style="max-width:560px" @submit.prevent="saveWallpaper">
            <p class="note">Design the repeating tile of the desktop wallpaper. The preview shows exactly what the site will use.</p>
            <div class="wp-prev" :style="wpStyle"></div>
            <div class="wp-colors">
              <div><label for="wp-base">Background color</label><input id="wp-base" v-model="wp.base" type="color"></div>
              <div><label for="wp-cloud">Cloud color</label><input id="wp-cloud" v-model="wp.cloud" type="color"></div>
            </div>
            <div v-for="sl in SLIDERS" :key="sl.k" class="wp-row">
              <label :for="'wp-' + sl.k">{{ sl.label }}</label>
              <input :id="'wp-' + sl.k" v-model.number="wp[sl.k]" type="range" :min="sl.min" :max="sl.max" :step="sl.step">
              <output>{{ wp[sl.k] }}</output>
            </div>
            <p class="acts">
              <button class="btn pri" type="submit">Save</button>
              <button class="btn" type="button" @click="wpRandom">Random seed</button>
              <button class="btn" type="button" @click="wpReset">Reset</button>
              <span :class="wpBad ? 'err' : 'ok'">{{ wpMsg }}</span>
            </p>
          </form>

          <form v-else-if="tab === 'fonts'" style="max-width:560px" @submit.prevent="saveFonts">
            <p class="note">Pick the fonts and colors of the text on the site. The R95 fonts are bitmap fonts: they look sharpest at the pixel size shown in their name, and slightly soft at other sizes.</p>
            <label for="f-display">Headings, buttons and window titles</label>
            <select id="f-display" v-model="fonts.display"><option v-for="f in FONTS" :key="f.id" :value="f.id">{{ f.label }}</option></select>
            <label for="f-body">Text</label>
            <select id="f-body" v-model="fonts.body"><option v-for="f in FONTS" :key="f.id" :value="f.id">{{ f.label }}</option></select>
            <div class="wp-colors">
              <div><label for="f-text">Text color</label><input id="f-text" v-model="fonts.textColor" type="color"></div>
              <div><label for="f-head">Window headings</label><input id="f-head" v-model="fonts.headColor" type="color"></div>
              <div><label for="f-brand">Desktop title</label><input id="f-brand" v-model="fonts.brandColor" type="color"></div>
              <div><label for="f-desk">Icon labels</label><input id="f-desk" v-model="fonts.deskColor" type="color"></div>
            </div>
            <div class="font-prev" :style="fontsStyle">
              <h3>Sondreniente · Hat shop</h3>
              <p>Hand-sewn bucket hats in sunset colors. The quick brown fox jumps over the lazy dog. 0123456789 zażółć gęślą jaźń</p>
            </div>
            <p class="acts">
              <button class="btn pri" type="submit">Save</button>
              <button class="btn" type="button" @click="fontsReset">Reset</button>
              <span :class="fontsBad ? 'err' : 'ok'">{{ fontsMsg }}</span>
            </p>
          </form>

          <form v-else style="max-width:520px" @submit.prevent="saveSettings">
            <label for="s-email">Email</label><input id="s-email" v-model="form.email" type="email">
            <label for="s-ig">Instagram (without @)</label><input id="s-ig" v-model="form.instagram" type="text">
            <label for="s-ph">Phone (optional)</label><input id="s-ph" v-model="form.phone" type="text">
            <label for="s-sp">Spotify playlist link (optional)</label><input id="s-sp" v-model="form.spotify" type="text" placeholder="https://open.spotify.com/…">
            <label for="s-ci">Hat circumference (cm)</label><input id="s-ci" v-model.number="form.circumference" type="number" min="30" max="90">
            <label for="s-ye">Lookbook years (comma separated, empty = no lookbook)</label><input id="s-ye" v-model="form.years" type="text">
            <p class="acts"><button class="btn pri" type="submit">Save</button><span :class="settingsBad ? 'err' : 'ok'">{{ settingsMsg }}</span></p>
          </form>
        </template>
      </div>
    </section>
  </main>
</template>
