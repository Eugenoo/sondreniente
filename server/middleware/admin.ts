/* everything under /api/admin needs a logged-in admin, except logging in */
export default defineEventHandler((event) => {
  const path = getRequestURL(event).pathname
  if (!path.startsWith('/api/admin/') || path === '/api/admin/login') return
  if (!isAdmin(event)) throw createError({ statusCode: 401, statusMessage: 'Not logged in' })
})
