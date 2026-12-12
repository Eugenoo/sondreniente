export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  css: ['~/assets/css/r95-fonts.css', '~/assets/css/main.css'],
  typescript: { strict: false },
  app: {
    head: {
      htmlAttrs: { lang: 'pl' },
      title: 'Sondreniente',
      meta: [{ name: 'viewport', content: 'width=device-width, initial-scale=1' }],
      link: [
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32.png' },
        { rel: 'icon', type: 'image/png', sizes: '64x64', href: '/favicon.png' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'preload', href: '/fonts/windows-2000-thin.otf', as: 'font', type: 'font/otf', crossorigin: '' }
      ]
    }
  }
})
