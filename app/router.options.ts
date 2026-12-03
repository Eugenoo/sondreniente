import type { RouterConfig } from '@nuxt/schema'

/* #room links open windows; they are not scroll targets */
export default <RouterConfig>{
  scrollBehavior: to => (to.hash ? false : { top: 0 })
}
