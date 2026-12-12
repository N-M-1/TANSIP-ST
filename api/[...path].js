// بروكسي على Vercel: بيحوّل أي طلب /api/* إلى الباك إند (اللي لازم يشتغل على سيرفر دايم).
// عنوان الباك إند بييجي من صف 'tunnel_url' في جدول bot_state على Supabase (كاش دقيقة في الذاكرة)،
// ولو القراءة فشلت بيرجع لمتغير البيئة BACKEND_URL. السر: PROXY_SECRET.
const ALLOWED = new Set(['GET /api/stats', 'POST /api/pair', 'GET /api/status', 'POST /api/unlink'])

const SUPABASE_URL = (process.env.SUPABASE_URL || '').replace(/\/+$/, '')
const SUPABASE_KEY = process.env.SUPABASE_ANON_KEY || ''
const CACHE_MS = 60 * 1000
const STATE_TIMEOUT_MS = 4000
let cache = { url: '', at: 0 }

const json = (res, status, body) => {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(body))
}

// بيقرا لينك التونل من bot_state، ولو ماقدرش بيرجع لمتغير البيئة أو آخر قيمة ناجحة
async function backendUrl() {
  const now = Date.now()
  if (cache.url && now - cache.at < CACHE_MS) return cache.url

  if (SUPABASE_URL && SUPABASE_KEY) {
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), STATE_TIMEOUT_MS)
    try {
      const r = await fetch(`${SUPABASE_URL}/rest/v1/bot_state?id=eq.tunnel_url&select=value`, {
        headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
        signal: ctrl.signal,
      })
      if (r.ok) {
        const rows = await r.json()
        const v = Array.isArray(rows) && rows[0] && rows[0].value
        if (typeof v === 'string' && /^https?:\/\//.test(v)) {
          cache = { url: v.replace(/\/+$/, ''), at: now }
          return cache.url
        }
      }
    } catch {
      // فشل القراءة: نكمل بالـfallback
    } finally {
      clearTimeout(timer)
    }
  }

  const env = (process.env.BACKEND_URL || '').replace(/\/+$/, '')
  return env || cache.url
}

export default async function handler(req, res) {
  const base = await backendUrl()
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
