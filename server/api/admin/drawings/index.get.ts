export default defineEventHandler(() =>
  (useDb().prepare('SELECT id, file, status, created_at FROM drawings ORDER BY (status = \'pending\') DESC, created_at DESC').all() as any[])
    .map(r => ({ id: r.id, url: `/uploads/${r.file}`, status: r.status, createdAt: r.created_at })))
