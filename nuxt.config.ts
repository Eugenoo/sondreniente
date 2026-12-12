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
      link: [{ rel: 'preload', href: '/fonts/windows-2000-thin.otf', as: 'font', type: 'font/otf', crossorigin: '' }]
    }
  }
})
