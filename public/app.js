// ملصق صوتي — منطق واجهة التنصيب
const COUNTRIES = [
  ['EG', 'مصر', '20'], ['SA', 'السعودية', '966'], ['AE', 'الإمارات', '971'], ['KW', 'الكويت', '965'],
  ['QA', 'قطر', '974'], ['BH', 'البحرين', '973'], ['OM', 'عُمان', '968'], ['JO', 'الأردن', '962'],
  ['LB', 'لبنان', '961'], ['SY', 'سوريا', '963'], ['IQ', 'العراق', '964'], ['PS', 'فلسطين', '970'],
  ['YE', 'اليمن', '967'], ['LY', 'ليبيا', '218'], ['TN', 'تونس', '216'], ['DZ', 'الجزائر', '213'],
  ['MA', 'المغرب', '212'], ['SD', 'السودان', '249'], ['SO', 'الصومال', '252'], ['MR', 'موريتانيا', '222'],
  ['TR', 'تركيا', '90'], ['US', 'الولايات المتحدة', '1'], ['CA', 'كندا', '1'], ['GB', 'بريطانيا', '44'],
  ['DE', 'ألمانيا', '49'], ['FR', 'فرنسا', '33'], ['IT', 'إيطاليا', '39'], ['ES', 'إسبانيا', '34'],
  ['NL', 'هولندا', '31'], ['SE', 'السويد', '46'], ['RU', 'روسيا', '7'], ['IN', 'الهند', '91'],
  ['PK', 'باكستان', '92'], ['ID', 'إندونيسيا', '62'], ['MY', 'ماليزيا', '60'], ['NG', 'نيجيريا', '234'],
  ['BR', 'البرازيل', '55'], ['AU', 'أستراليا', '61']
]

const $ = id => document.getElementById(id)
const flag = iso => String.fromCodePoint(...[...iso].map(c => 0x1f1a5 + c.charCodeAt(0)))
const store = {
  get: k => { try { return localStorage.getItem(k) } catch { return null } },
  set: (k, v) => { try { localStorage.setItem(k, v) } catch {} },
  del: k => { try { localStorage.removeItem(k) } catch {} }
}

const el = {
  steps: [...document.querySelectorAll('.steps__item')],
  pNumber: $('panelNumber'), pCode: $('panelCode'), pRetry: $('panelRetry'), pDone: $('panelDone'),
  phone: $('phone'), field: $('field'), err: $('phoneError'), submit: $('submitBtn'),
  ccBtn: $('ccBtn'), ccPop: $('ccPop'), ccSearch: $('ccSearch'), ccList: $('ccList'), ccFlag: $('ccFlag'), ccDial: $('ccDial'),
  code: $('code'), copyBtn: $('copyBtn'), copyLabel: $('copyLabel'),
  ring: $('ring'), ringFg: $('ringFg'), ringNum: $('ringNum'),
  status: $('status'), statusText: $('statusText'),
  retryTitle: $('retryTitle'), retryBody: $('retryBody'), retryBtn: $('retryBtn'),
  doneNum: $('doneNum'), openChat: $('openChat'),
  unlinkBtn: $('unlinkBtn'), unlinkConfirm: $('unlinkConfirm'), unlinkYes: $('unlinkYes'), unlinkNo: $('unlinkNo'),
  live: $('live'), liveText: $('liveText')
}

const state = { country: COUNTRIES[0], token: store.get('st.token') || '', number: '', code: '', poll: null, tick: null, statusTimer: null }

/* ───────── مساعدات ───────── */
function show(panel, step) {
  for (const p of [el.pNumber, el.pCode, el.pRetry, el.pDone]) p.hidden = p !== panel
  el.steps.forEach(li => {
    const n = Number(li.dataset.s)
    li.classList.toggle('is-current', n === step)
    li.classList.toggle('is-done', n < step)
    if (n === step) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current')
  })
}

function setError(msg) {
  el.err.hidden = !msg
  el.err.textContent = msg || ''
  el.field.classList.toggle('has-error', Boolean(msg))
}

function busy(btn, on) {
  btn.classList.toggle('is-loading', on)
  btn.disabled = on
}

function maskNumber(num) {
  const dial = state.country[2]
  const full = String(num)
  const rest = full.startsWith(dial) ? full.slice(dial.length) : full
  const head = rest.slice(0, 2)
  const tail = rest.slice(-3)
  return `+${full.startsWith(dial) ? dial : ''} ${head}${'•'.repeat(Math.max(2, rest.length - 5))}${tail}`
}

function stopTimers() {
  clearInterval(state.poll); clearInterval(state.tick); clearInterval(state.statusTimer)
  state.poll = state.tick = state.statusTimer = null
}

async function api(path, opts) {
  const res = await fetch(path, opts)
  let data = {}
  try { data = await res.json() } catch {}
  if (!res.ok) throw new Error(data?.error?.message || 'حصل خطأ. حاول مرة أخرى.')
  return data
}

/* ───────── اختيار الدولة ───────── */
function renderCountries(filter = '') {
  const q = filter.trim().replace(/^\+/, '').toLowerCase()
  const list = COUNTRIES.filter(([iso, name, dial]) => !q || name.includes(q) || dial.startsWith(q) || iso.toLowerCase().startsWith(q))
  el.ccList.replaceChildren()
  if (!list.length) {
    const li = document.createElement('li'); li.className = 'cc__none'; li.textContent = 'مفيش نتائج'; el.ccList.append(li); return
  }
  list.forEach(c => {
    const li = document.createElement('li')
    li.className = 'cc__opt'; li.setAttribute('role', 'option'); li.tabIndex = -1
    li.setAttribute('aria-selected', String(c[0] === state.country[0]))
    li.dataset.iso = c[0]
    li.innerHTML = '<span class="cc__flag"></span><span class="cc__name"></span><span class="cc__dial" dir="ltr"></span>'
    li.children[0].textContent = flag(c[0]); li.children[1].textContent = c[1]; li.children[2].textContent = '+' + c[2]
    el.ccList.append(li)
  })
}

function setCountry(c) {
  state.country = c
  el.ccFlag.textContent = flag(c[0])
  el.ccDial.textContent = '+' + c[2]
  store.set('st.cc', c[0])
}

function togglePop(open) {
  el.ccPop.hidden = !open
  el.ccBtn.setAttribute('aria-expanded', String(open))
  if (open) { renderCountries(); el.ccSearch.value = ''; el.ccSearch.focus() }
}

el.ccBtn.addEventListener('click', () => togglePop(el.ccPop.hidden))
el.ccSearch.addEventListener('input', () => renderCountries(el.ccSearch.value))
el.ccList.addEventListener('click', e => {
  const li = e.target.closest('.cc__opt'); if (!li) return
  setCountry(COUNTRIES.find(c => c[0] === li.dataset.iso)); togglePop(false); el.phone.focus()
})
el.ccSearch.addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); el.ccList.querySelector('.cc__opt')?.click() }
})
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !el.ccPop.hidden) { togglePop(false); el.ccBtn.focus() } })
document.addEventListener('click', e => { if (!el.ccPop.hidden && !e.target.closest('.cc')) togglePop(false) })

// الدولة الافتراضية: آخر اختيار، أو من لغة المتصفح، أو مصر
;(() => {
  const saved = store.get('st.cc')
  const region = (navigator.language || '').split('-')[1]?.toUpperCase()
  const pick = COUNTRIES.find(c => c[0] === saved) || COUNTRIES.find(c => c[0] === region) || COUNTRIES[0]
  setCountry(pick)
})()

/* ───────── رقم الهاتف ───────── */
el.phone.addEventListener('input', () => {
  el.phone.value = el.phone.value.replace(/[^\d\s]/g, '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
  setError('')
})
// يدعم الأرقام العربية الهندية والصق برقم دولي كامل
el.phone.addEventListener('paste', e => {
  const raw = (e.clipboardData?.getData('text') || '').trim()
  if (!raw.startsWith('+')) return
  const digits = raw.replace(/\D/g, '')
  const match = [...COUNTRIES].sort((a, b) => b[2].length - a[2].length).find(c => digits.startsWith(c[2]))
  if (match) {
    e.preventDefault(); setCountry(match); el.phone.value = digits.slice(match[2].length)
  }
})

function normalizedNumber() {
  const ar = el.phone.value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
  let national = ar.replace(/\D/g, '').replace(/^0+/, '')
  if (national.startsWith(state.country[2]) && national.length > 10) national = national.slice(state.country[2].length)
  return { national, full: state.country[2] + national }
}

/* ───────── طلب الكود ───────── */
async function requestCode(btn) {
  const { national, full } = normalizedNumber()
  if (national.length < 6 || national.length > 12) {
    setError('الرقم قصير أو طويل. اكتبه بدون الصفر الأول واتأكد من الدولة.')
    el.phone.focus(); return
  }
  setError(''); busy(btn, true)
  try {
    const out = await api('/api/pair', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ number: full, previousToken: state.token })
    })
    state.token = out.token; state.number = full; state.code = out.code
    store.set('st.token', out.token); store.set('st.number', full)
    showCode(out.code, out.expiresIn || 60)
  } catch (e) {
    if (btn === el.retryBtn) { showRetry('تعذّر طلب كود جديد', e.message) } else { setError(e.message); el.phone.focus() }
  } finally { busy(btn, false) }
}

el.pNumber.addEventListener('submit', e => { e.preventDefault(); requestCode(el.submit) })
el.retryBtn.addEventListener('click', () => requestCode(el.retryBtn))
$('backBtn').addEventListener('click', backToNumber)
$('retryBack').addEventListener('click', backToNumber)

function backToNumber() {
  stopTimers(); show(el.pNumber, 1); el.phone.focus()
}

/* ───────── عرض الكود + العدّاد + المتابعة ───────── */
function showCode(code, seconds) {
  stopTimers()
  el.code.replaceChildren()
  const chars = code.replace(/-/g, '').split('')
  chars.forEach((ch, i) => {
    if (i === 4) { const s = document.createElement('span'); s.className = 'code__sep'; el.code.append(s) }
    const c = document.createElement('span'); c.className = 'code__cell'; c.textContent = ch
    c.style.setProperty('animation-delay', `${i * 55}ms`)
    el.code.append(c)
  })
  el.code.setAttribute('aria-label', 'الكود: ' + chars.join(' '))
  el.copyLabel.textContent = 'انسخ الكود'; el.copyBtn.classList.remove('is-copied')
  el.status.classList.remove('is-linking'); el.statusText.textContent = 'في انتظار إدخال الكود…'
  show(el.pCode, 2)

  // العدّاد
  const C = 2 * Math.PI * 19
  el.ringFg.style.setProperty('stroke-dasharray', String(C))
  let left = seconds
  const paint = () => {
    el.ringNum.textContent = String(left)
    el.ringFg.style.setProperty('stroke-dashoffset', String(C * (1 - left / seconds)))
    el.ring.classList.toggle('is-low', left <= 10)
  }
  paint()
  state.tick = setInterval(() => {
    left--; paint()
    if (left <= 0) { stopTimers(); showRetry('انتهى الكود', 'الكود صالح لدقيقة واحدة فقط. اطلب كود جديد وأدخله بسرعة.') }
  }, 1000)

  // متابعة حالة الربط
  state.poll = setInterval(checkStatus, 2500)
}

async function checkStatus() {
  if (!state.token) return
  let s
  try { s = await api('/api/status?token=' + encodeURIComponent(state.token)) } catch { return }
  switch (s.state) {
    case 'linking':
      el.status.classList.add('is-linking'); el.statusText.textContent = 'تم إدخال الكود، جاري إتمام الربط…'; break
    case 'connected':
      stopTimers(); showDone(s.number || state.number); break
    case 'expired':
    case 'failed':
      stopTimers(); showRetry(s.state === 'expired' ? 'انتهى وقت الربط' : 'فشل الربط', s.message || 'حاول مرة أخرى.'); break
    case 'unknown':
    case 'removed':
    case 'loggedOut':
      stopTimers(); store.del('st.token'); state.token = ''; showRetry('الجلسة اتقفلت', 'ابدأ من جديد واطلب كود جديد.'); break
  }
}

function showRetry(title, body) {
  stopTimers()
  el.retryTitle.textContent = title; el.retryBody.textContent = body
  show(el.pRetry, 2)
}

/* ───────── نسخ الكود ───────── */
el.copyBtn.addEventListener('click', async () => {
  const text = state.code.replace(/-/g, '')
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    const ta = document.createElement('textarea'); ta.value = text; ta.style.setProperty('position', 'fixed'); ta.style.setProperty('opacity', '0')
    document.body.append(ta); ta.select(); try { document.execCommand('copy') } catch {} ta.remove()
  }
  el.copyLabel.textContent = 'اتنسخ'; el.copyBtn.classList.add('is-copied')
  setTimeout(() => { el.copyLabel.textContent = 'انسخ الكود'; el.copyBtn.classList.remove('is-copied') }, 2000)
})

/* ───────── تم التنصيب ───────── */
function showDone(number) {
  stopTimers()
  state.number = number
  el.doneNum.textContent = maskNumber(number)
  el.openChat.href = 'https://wa.me/' + encodeURIComponent(number)
  el.unlinkConfirm.hidden = true; el.unlinkBtn.hidden = false
  show(el.pDone, 4)
  // مراقبة هادئة: لو اتفصل من الموبايل نعرف
  state.statusTimer = setInterval(async () => {
    try {
      const s = await api('/api/status?token=' + encodeURIComponent(state.token))
      if (['unknown', 'removed', 'loggedOut'].includes(s.state)) {
        stopTimers(); store.del('st.token'); state.token = ''
        showRetry('البوت اتفصل', 'الجهاز اتفصل من واتساب. تقدر تنصّبه تاني في أي وقت.')
      }
    } catch {}
  }, 20000)
}

el.unlinkBtn.addEventListener('click', () => { el.unlinkConfirm.hidden = false; el.unlinkBtn.hidden = true; el.unlinkNo.focus() })
el.unlinkNo.addEventListener('click', () => { el.unlinkConfirm.hidden = true; el.unlinkBtn.hidden = false; el.unlinkBtn.focus() })
el.unlinkYes.addEventListener('click', async () => {
  busy(el.unlinkYes, true)
  try { await api('/api/unlink', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: state.token }) }) } catch {}
  busy(el.unlinkYes, false)
  stopTimers(); store.del('st.token'); store.del('st.number'); state.token = ''
  el.phone.value = ''; show(el.pNumber, 1)
})

/* ───────── البداية ───────── */
async function init() {
  api('/api/stats').then(s => {
    if (s.active > 0) { el.liveText.textContent = `${s.active.toLocaleString('ar-EG')} حساب شغّال الآن`; el.live.hidden = false }
  }).catch(() => {})

  if (!state.token) return
  try {
    const s = await api('/api/status?token=' + encodeURIComponent(state.token))
    if (s.state === 'connected' || s.state === 'reconnecting') {
      const saved = store.get('st.number')
      const match = [...COUNTRIES].sort((a, b) => b[2].length - a[2].length).find(c => (saved || '').startsWith(c[2]))
      if (match) setCountry(match)
      showDone(s.number || saved || '')
    } else if (s.state === 'unknown') { store.del('st.token'); state.token = '' }
  } catch {}
}
init()
