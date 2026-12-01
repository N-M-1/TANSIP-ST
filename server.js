import http from 'http'
import fs from 'fs'
import path from 'path'
import { timingSafeEqual } from 'crypto'
import { config } from './lib/config.js'
import manager, { PairingError } from './lib/session-manager.js'

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
  '.txt': 'text/plain; charset=utf-8'
}

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' https://fonts.googleapis.com",
    "font-src https://fonts.gstatic.com",
    "img-src 'self' data:",
    "connect-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'"
  ].join('; ')
}

function hasProxySecret(req) {
  if (!config.proxySecret) return false
  const a = Buffer.from(String(req.headers['x-proxy-secret'] || ''))
  const b = Buffer.from(config.proxySecret)
  return a.length === b.length && timingSafeEqual(a, b)
}

function clientIp(req) {
  // الطلب جاي من بروكسي Vercel الموثوق: IP الزائر الحقيقي في x-client-ip
  if (hasProxySecret(req) && req.headers['x-client-ip']) return String(req.headers['x-client-ip']).trim()
  if (config.trustProxy) {
    const xf = req.headers['x-forwarded-for']
    if (xf) return String(xf).split(',')[0].trim()
  }
  return req.socket.remoteAddress || 'unknown'
}

function sendJson(res, status, body) {
  const data = JSON.stringify(body)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...SECURITY_HEADERS
  })
  res.end(data)
}

const sendError = (res, status, code, message) => sendJson(res, status, { error: { code, message } })

function readJson(req, limit = 2048) {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks = []
    req.on('data', c => {
      size += c.length
      if (size > limit) {
        reject(new PairingError('TOO_LARGE', 'الطلب كبير.', 413))
        req.destroy()
      } else chunks.push(c)
    })
    req.on('end', () => {
      try {
        resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {})
      } catch {
        reject(new PairingError('BAD_JSON', 'صيغة الطلب غير صحيحة.'))
      }
    })
    req.on('error', reject)
  })
}

async function handleApi(req, res, url) {
  if (config.proxySecret && !hasProxySecret(req)) return sendError(res, 403, 'FORBIDDEN', 'غير مسموح.')
  const route = `${req.method} ${url.pathname}`

  if (route === 'GET /api/stats') return sendJson(res, 200, manager.stats())

  if (route === 'POST /api/pair') {
    const body = await readJson(req)
    const out = await manager.register(body.number, {
      ip: clientIp(req),
      previousToken: typeof body.previousToken === 'string' ? body.previousToken : ''
    })
    return sendJson(res, 200, out)
  }

  if (route === 'GET /api/status') {
    return sendJson(res, 200, manager.status(url.searchParams.get('token') || ''))
  }

  if (route === 'POST /api/unlink') {
    const body = await readJson(req)
    const ok = await manager.unlink(typeof body.token === 'string' ? body.token : '')
    return sendJson(res, 200, { ok })
  }

  return sendError(res, 404, 'NOT_FOUND', 'المسار غير موجود.')
}

function serveStatic(req, res, url) {
  let rel = decodeURIComponent(url.pathname)
  if (rel === '/') rel = '/index.html'
  const file = path.normalize(path.join(config.publicDir, rel))
  if (!file.startsWith(config.publicDir + path.sep)) {
    res.writeHead(403, SECURITY_HEADERS)
    return res.end('Forbidden')
  }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', ...SECURITY_HEADERS })
      return res.end('الصفحة غير موجودة')
    }
    const ext = path.extname(file)
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Content-Length': st.size,
      'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=3600',
      ...SECURITY_HEADERS
    })
    if (req.method === 'HEAD') return res.end()
    fs.createReadStream(file).pipe(res)
  })
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost')
    if (url.pathname === '/healthz') return sendJson(res, 200, { ok: true })
    if (url.pathname.startsWith('/api/')) return await handleApi(req, res, url)
    if (!fs.existsSync(config.publicDir)) return sendJson(res, 200, { ok: true, service: 'st-installer-backend' })
    if (req.method !== 'GET' && req.method !== 'HEAD') return sendError(res, 405, 'METHOD', 'الطريقة غير مسموحة.')
    return serveStatic(req, res, url)
  } catch (e) {
    if (e instanceof PairingError) return sendError(res, e.status, e.code, e.message)
    console.error('[server]', e)
    sendError(res, 500, 'INTERNAL', 'حصل خطأ داخلي. حاول مرة أخرى.')
  }
})

server.listen(config.port, config.host, () => {
  console.log(`\x1b[32m[web]\x1b[0m http://localhost:${config.port}`)
  manager.startAll().catch(e => console.error('[startAll]', e))
})

const shutdown = () => {
  console.log('\nshutting down…')
  server.close(() => process.exit(0))
  setTimeout(() => process.exit(0), 2000).unref()
}
process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
process.on('unhandledRejection', e => console.error('[unhandledRejection]', e?.message || e))
