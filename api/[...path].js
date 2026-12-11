// بروكسي على Vercel: بيحوّل أي طلب /api/* إلى الباك إند (اللي لازم يشتغل على سيرفر دايم).
// المتغيرات المطلوبة في Vercel: BACKEND_URL (مثال https://st-backend.onrender.com) و PROXY_SECRET.
const ALLOWED = new Set(['GET /api/stats', 'POST /api/pair', 'GET /api/status', 'POST /api/unlink'])

const json = (res, status, body) => {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(body))
}

export default async function handler(req, res) {
  const base = (process.env.BACKEND_URL || 'https://post-hours-ottawa-state.trycloudflare.com').replace(/\/+$/, '')
  if (!base) return json(res, 500, { error: { code: 'NOT_CONFIGURED', message: 'الخدمة غير مهيأة بعد (BACKEND_URL).' } })

  const url = new URL(req.url, 'http://localhost')
  if (!ALLOWED.has(`${req.method} ${url.pathname}`)) {
    return json(res, 404, { error: { code: 'NOT_FOUND', message: 'المسار غير موجود.' } })
  }

  const ip =
    (req.headers['x-real-ip'] || '').toString().trim() ||
    (req.headers['x-forwarded-for'] || '').toString().split(',')[0].trim() ||
    req.socket?.remoteAddress ||
    ''

  const headers = { 'x-client-ip': ip, 'x-proxy-secret': process.env.PROXY_SECRET || '57009451' }
  let body
  if (req.method === 'POST') {
    headers['content-type'] = 'application/json'
    body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body ?? {})
    if (body.length > 2048) return json(res, 413, { error: { code: 'TOO_LARGE', message: 'الطلب كبير.' } })
  }

  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 45000)
  try {
    const upstream = await fetch(base + url.pathname + url.search, { method: req.method, headers, body, signal: ctrl.signal })
    const text = await upstream.text()
    res.statusCode = upstream.status
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('Cache-Control', 'no-store')
    res.end(text)
  } catch {
    json(res, 502, { error: { code: 'BACKEND_DOWN', message: 'تعذّر الوصول لخادم البوت. حاول بعد قليل.' } })
  } finally {
    clearTimeout(timer)
  }
}
