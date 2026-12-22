// ملصق صوتي — منطق واجهة التنصيب
const COUNTRIES = [
  ['EG', 'مصر', '20'], ['IS', 'آيسلندا', '354'], ['AZ', 'أذربيجان', '994'],
  ['RE', 'ريونيون', '262'], ['TF', 'الأراضي الفرنسية الجنوبية', '262'], ['YT', 'مايوت', '262'],
  ['AR', 'الأرجنتين', '54'], ['JO', 'الأردن', '962'], ['AM', 'أرمينيا', '374'],
  ['AW', 'أروبا', '297'], ['AU', 'أستراليا', '61'], ['CC', 'جزر كوكوس', '61'],
  ['CX', 'جزيرة كريسماس', '61'], ['AF', 'أفغانستان', '93'], ['AL', 'ألبانيا', '355'],
  ['DE', 'ألمانيا', '49'], ['NF', 'جزيرة نورفولك', '672'], ['AQ', 'أنتاركتيكا', '672'],
  ['HM', 'جزيرة هيرد وجزر ماكدونالد', '672'], ['AG', 'أنتيغوا وباربودا', '1268'], ['AD', 'أندورا', '376'],
  ['AO', 'أنغولا', '244'], ['AI', 'أنغيلا', '1264'], ['UY', 'أوروغواي', '598'],
  ['UZ', 'أوزبكستان', '998'], ['UG', 'أوغندا', '256'], ['UA', 'أوكرانيا', '380'],
  ['IE', 'أيرلندا', '353'], ['ET', 'إثيوبيا', '251'], ['ER', 'إريتريا', '291'],
  ['ES', 'إسبانيا', '34'], ['EE', 'إستونيا', '372'], ['IL', 'إسرائيل', '972'],
  ['SZ', 'إسواتيني', '268'], ['IO', 'إقليم المحيط الهندي البريطاني', '246'], ['EC', 'الإكوادور', '593'],
  ['AE', 'الإمارات', '971'], ['ID', 'إندونيسيا', '62'], ['IR', 'إيران', '98'],
  ['IT', 'إيطاليا', '39'], ['PG', 'بابوا غينيا الجديدة', '675'], ['PY', 'باراغواي', '595'],
  ['PK', 'باكستان', '92'], ['PW', 'بالاو', '680'], ['BS', 'الباهاما', '1242'],
  ['BH', 'البحرين', '973'], ['BR', 'البرازيل', '55'], ['BB', 'بربادوس', '1246'],
  ['PT', 'البرتغال', '351'], ['BM', 'برمودا', '1441'], ['BN', 'بروناي', '673'],
  ['GB', 'بريطانيا', '44'], ['IM', 'جزيرة مان', '44'], ['JE', 'جيرزي', '44'],
  ['GG', 'غيرنزي', '44'], ['BE', 'بلجيكا', '32'], ['BG', 'بلغاريا', '359'],
  ['BZ', 'بليز', '501'], ['BD', 'بنغلاديش', '880'], ['PA', 'بنما', '507'],
  ['BJ', 'بنين', '229'], ['BT', 'بوتان', '975'], ['BW', 'بوتسوانا', '267'],
  ['PR', 'بورتوريكو', '1787'], ['BF', 'بوركينا فاسو', '226'], ['BI', 'بوروندي', '257'],
  ['BA', 'البوسنة والهرسك', '387'], ['PL', 'بولندا', '48'], ['BO', 'بوليفيا', '591'],
  ['PF', 'بولينيزيا الفرنسية', '689'], ['PE', 'بيرو', '51'], ['BY', 'بيلاروسيا', '375'],
  ['TH', 'تايلاند', '66'], ['TW', 'تايوان', '886'], ['TM', 'تركمانستان', '993'],
  ['TR', 'تركيا', '90'], ['TT', 'ترينيداد وتوباغو', '1868'], ['TD', 'تشاد', '235'],
  ['CZ', 'التشيك', '420'], ['CL', 'تشيلي', '56'], ['TZ', 'تنزانيا', '255'],
  ['TG', 'توغو', '228'], ['TV', 'توفالو', '688'], ['TK', 'توكيلاو', '690'],
  ['TN', 'تونس', '216'], ['TO', 'تونغا', '676'], ['TL', 'تيمور الشرقية', '670'],
  ['JM', 'جامايكا', '1876'], ['ME', 'الجبل الأسود', '382'], ['GI', 'جبل طارق', '350'],
  ['DZ', 'الجزائر', '213'], ['FI', 'فنلندا', '358'], ['AX', 'جزر أولاند', '358'],
  ['VI', 'جزر العذراء الأمريكية', '1340'], ['VG', 'جزر العذراء البريطانية', '1284'], ['KM', 'جزر القمر', '269'],
  ['CW', 'كوراساو', '599'], ['BQ', 'الجزر الكاريبية الهولندية', '599'], ['NZ', 'نيوزيلندا', '64'],
  ['PN', 'جزر بيتكيرن', '64'], ['TC', 'جزر توركس وكايكوس', '1649'], ['SB', 'جزر سليمان', '677'],
  ['FO', 'جزر فارو', '298'], ['FK', 'جزر فوكلاند', '500'], ['GS', 'جورجيا الجنوبية', '500'],
  ['KY', 'جزر كايمان', '1345'], ['CK', 'جزر كوك', '682'], ['MH', 'جزر مارشال', '692'],
  ['MP', 'جزر ماريانا الشمالية', '1670'], ['NO', 'النرويج', '47'], ['BV', 'جزيرة بوفيه', '47'],
  ['SJ', 'سفالبارد وجان ماين', '47'], ['CF', 'جمهورية أفريقيا الوسطى', '236'], ['DO', 'جمهورية الدومينيكان', '1809'],
  ['CG', 'جمهورية الكونغو', '242'], ['ZA', 'جنوب أفريقيا', '27'], ['SS', 'جنوب السودان', '211'],
  ['GE', 'جورجيا', '995'], ['DJ', 'جيبوتي', '253'], ['DK', 'الدنمارك', '45'],
  ['DM', 'دومينيكا', '1767'], ['CV', 'الرأس الأخضر', '238'], ['RW', 'رواندا', '250'],
  ['RU', 'روسيا', '7'], ['KZ', 'كازاخستان', '7'], ['RO', 'رومانيا', '40'],
  ['ZM', 'زامبيا', '260'], ['ZW', 'زيمبابوي', '263'], ['CI', 'ساحل العاج', '225'],
  ['WS', 'ساموا', '685'], ['AS', 'ساموا الأمريكية', '1684'], ['GP', 'غوادلوب', '590'],
  ['BL', 'سان بارتليمي', '590'], ['MF', 'سانت مارتن (فرنسا)', '590'], ['PM', 'سان بيير وميكلون', '508'],
  ['SM', 'سان مارينو', '378'], ['VC', 'سانت فينسنت والغرينادين', '1784'], ['KN', 'سانت كيتس ونيفيس', '1869'],
  ['LC', 'سانت لوسيا', '1758'], ['SH', 'سانت هيلينا', '290'], ['ST', 'ساو تومي وبرينسيبي', '239'],
  ['LK', 'سريلانكا', '94'], ['SA', 'السعودية', '966'], ['SV', 'السلفادور', '503'],
  ['SK', 'سلوفاكيا', '421'], ['SI', 'سلوفينيا', '386'], ['SG', 'سنغافورة', '65'],
  ['SN', 'السنغال', '221'], ['SD', 'السودان', '249'], ['SY', 'سوريا', '963'],
  ['SR', 'سورينام', '597'], ['SE', 'السويد', '46'], ['CH', 'سويسرا', '41'],
  ['SL', 'سيراليون', '232'], ['SC', 'سيشل', '248'], ['SX', 'سينت مارتن (هولندا)', '1721'],
  ['MA', 'المغرب', '212'], ['EH', 'الصحراء الغربية', '212'], ['RS', 'صربيا', '381'],
  ['SO', 'الصومال', '252'], ['CN', 'الصين', '86'], ['TJ', 'طاجيكستان', '992'],
  ['IQ', 'العراق', '964'], ['OM', 'عُمان', '968'], ['GA', 'الغابون', '241'],
  ['GM', 'غامبيا', '220'], ['GH', 'غانا', '233'], ['GD', 'غرينادا', '1473'],
  ['GL', 'غرينلاند', '299'], ['GT', 'غواتيمالا', '502'], ['GU', 'غوام', '1671'],
  ['GF', 'غويانا الفرنسية', '594'], ['GY', 'غيانا', '592'], ['GN', 'غينيا', '224'],
  ['GQ', 'غينيا الاستوائية', '240'], ['GW', 'غينيا بيساو', '245'], ['VA', 'الفاتيكان', '379'],
  ['VU', 'فانواتو', '678'], ['FR', 'فرنسا', '33'], ['PH', 'الفلبين', '63'],
  ['PS', 'فلسطين', '970'], ['VE', 'فنزويلا', '58'], ['VN', 'فيتنام', '84'],
  ['FJ', 'فيجي', '679'], ['CY', 'قبرص', '357'], ['QA', 'قطر', '974'],
  ['KG', 'قيرغيزستان', '996'], ['NC', 'كاليدونيا الجديدة', '687'], ['CM', 'الكاميرون', '237'],
  ['HR', 'كرواتيا', '385'], ['KH', 'كمبوديا', '855'], ['US', 'الولايات المتحدة', '1'],
  ['CA', 'كندا', '1'], ['CU', 'كوبا', '53'], ['KR', 'كوريا الجنوبية', '82'],
  ['KP', 'كوريا الشمالية', '850'], ['CR', 'كوستاريكا', '506'], ['XK', 'كوسوفو', '383'],
  ['CO', 'كولومبيا', '57'], ['CD', 'الكونغو الديمقراطية', '243'], ['KW', 'الكويت', '965'],
  ['KI', 'كيريباتي', '686'], ['KE', 'كينيا', '254'], ['LV', 'لاتفيا', '371'],
  ['LA', 'لاوس', '856'], ['LB', 'لبنان', '961'], ['LU', 'لوكسمبورغ', '352'],
  ['LY', 'ليبيا', '218'], ['LR', 'ليبيريا', '231'], ['LT', 'ليتوانيا', '370'],
  ['LI', 'ليختنشتاين', '423'], ['LS', 'ليسوتو', '266'], ['MQ', 'مارتينيك', '596'],
  ['MO', 'ماكاو', '853'], ['MW', 'مالاوي', '265'], ['MV', 'المالديف', '960'],
  ['MT', 'مالطا', '356'], ['ML', 'مالي', '223'], ['MY', 'ماليزيا', '60'],
  ['HU', 'المجر', '36'], ['MG', 'مدغشقر', '261'], ['MK', 'مقدونيا الشمالية', '389'],
  ['MX', 'المكسيك', '52'], ['MN', 'منغوليا', '976'], ['MR', 'موريتانيا', '222'],
  ['MU', 'موريشيوس', '230'], ['MZ', 'موزمبيق', '258'], ['MD', 'مولدوفا', '373'],
  ['MC', 'موناكو', '377'], ['MS', 'مونتسرات', '1664'], ['MM', 'ميانمار', '95'],
  ['FM', 'ميكرونيسيا', '691'], ['NA', 'ناميبيا', '264'], ['NR', 'ناورو', '674'],
  ['AT', 'النمسا', '43'], ['NP', 'نيبال', '977'], ['NE', 'النيجر', '227'],
  ['NG', 'نيجيريا', '234'], ['NI', 'نيكاراغوا', '505'], ['NU', 'نييوي', '683'],
  ['HT', 'هايتي', '509'], ['IN', 'الهند', '91'], ['HN', 'هندوراس', '504'],
  ['NL', 'هولندا', '31'], ['HK', 'هونغ كونغ', '852'], ['WF', 'واليس وفوتونا', '681'],
  ['JP', 'اليابان', '81'], ['YE', 'اليمن', '967'], ['GR', 'اليونان', '30']
]

const $ = id => document.getElementById(id)
const flag = iso => String.fromCodePoint(...[...iso].map(c => 0x1f1a5 + c.charCodeAt(0)))
const store = {
  get: k => { try { return localStorage.getItem(k) } catch { return null } },
  set: (k, v) => { try { localStorage.setItem(k, v) } catch {} },
  del: k => { try { localStorage.removeItem(k) } catch {} }
}

// سجل الربط الدائم: التوكن والرقم بيفضلوا محفوظين على جهاز الزائر، فالزرار «فصل الجلسة»
// مايختفيش بعد ريفريش ولا بعد قفل المتصفح ولا قفل التبويب — بيختفي بس لما المستخدم نفسه يفصل.
const LINK_KEY = 'st.link'
function readLink() {
  try {
    const raw = store.get(LINK_KEY)
    if (!raw) return null
    const v = JSON.parse(raw)
    return v && typeof v.token === 'string' && v.token ? v : null
  } catch { return null }
}
function saveLink(token, number) {
  if (!token) return
  store.set(LINK_KEY, JSON.stringify({ token, number: number || '', at: Date.now() }))
}
function clearLink() {
  store.del(LINK_KEY); store.del('st.token'); store.del('st.number')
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
  doneNote: $('doneNote'),
  replaceBtn: $('replaceBtn'), replaceConfirm: $('replaceConfirm'), replaceYes: $('replaceYes'), replaceNo: $('replaceNo'),
  live: $('live'), liveText: $('liveText')
}

const state = { country: COUNTRIES[0], token: store.get('st.token') || '', number: '', code: '', pendingNumber: '', poll: null, tick: null, statusTimer: null }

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
  if (!res.ok) {
    const err = new Error(data?.error?.message || 'حصل خطأ. حاول مرة أخرى.')
    err.code = data?.error?.code || ''
    throw err
  }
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
async function requestCode(btn, opts = {}) {
  const { national, full } = normalizedNumber()
  const number = opts.number || full
  if (!opts.number && (national.length < 6 || national.length > 12)) {
    setError('الرقم قصير أو طويل. اكتبه بدون الصفر الأول واتأكد من الدولة.')
    el.phone.focus(); return
  }
  setError(''); busy(btn, true)
  try {
    const out = await api('/api/pair', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ number, previousToken: state.token, replace: opts.replace === true })
    })
    state.token = out.token; state.number = number; state.code = out.code
    store.set('st.token', out.token); store.set('st.number', number)
    showCode(out.code, out.expiresIn || 60)
  } catch (e) {
    if (e.code === 'ALREADY_INSTALLED') { showInstalled(number); return }
    if (btn === el.retryBtn || btn === el.replaceYes) { showRetry('تعذّر طلب كود جديد', e.message) }
    else { setError(e.message); el.phone.focus() }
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
  el.retryBtn.hidden = false
  el.replaceBtn.hidden = true; el.replaceConfirm.hidden = true
  show(el.pRetry, 2)
}

// الرقم عليه جلسة شغالة على السيرفر: بنقول للمستخدم ونعرض عليه يفصل القديمة وينصّب من جديد
function showInstalled(number) {
  stopTimers()
  el.retryTitle.textContent = 'البوت منصّب بالفعل'
  el.retryBody.textContent = 'الرقم ده عليه جلسة شغالة على السيرفر. لو انت شايل البوت من واتساب أو مش عارف تنصّبه تاني، افصل الجلسة القديمة من هنا وأنصّبه من جديد.'
  el.retryBtn.hidden = true
  el.replaceConfirm.hidden = true
  el.replaceBtn.hidden = false
  state.pendingNumber = number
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
  state.number = number || state.number || ''
  const num = state.number
  el.doneNum.textContent = num ? maskNumber(num) : ''
  el.doneNum.hidden = !num
  if (num) { el.openChat.href = 'https://wa.me/' + encodeURIComponent(num); el.openChat.hidden = false }
  el.unlinkConfirm.hidden = true; el.unlinkBtn.hidden = false
  el.doneNote.hidden = true
  saveLink(state.token, num)
  show(el.pDone, 4)
  // مراقبة هادئة: لو اتفصل من الموبايل نعرف — الزرار بيفضل ظاهر برضه
  state.statusTimer = setInterval(checkLink, 20000)
}

// تأكيد حالة الربط من غير ما نمسح حاجة: الزرار بيفضل موجود لحد ما المستخدم يفصل بنفسه
async function checkLink() {
  if (!state.token) return
  let s
  try { s = await api('/api/status?token=' + encodeURIComponent(state.token)) } catch { return }
  if (s.number && s.number !== state.number) {
    state.number = s.number
    el.doneNum.textContent = maskNumber(s.number)
    el.doneNum.hidden = false
    el.openChat.href = 'https://wa.me/' + encodeURIComponent(s.number)
    el.openChat.hidden = false
    saveLink(state.token, s.number)
  }
  if (['unknown', 'removed', 'loggedOut', 'stopped'].includes(s.state)) markOffline()
  else el.doneNote.hidden = true
}

function markOffline() {
  el.doneNote.textContent = 'البوت مش متصل دلوقتي — الجلسة مش شغالة على السيرفر. تقدر تفصلها من هنا وتنصّبه من جديد.'
  el.doneNote.hidden = false
}

el.unlinkBtn.addEventListener('click', () => { el.unlinkConfirm.hidden = false; el.unlinkBtn.hidden = true; el.unlinkNo.focus() })
el.unlinkNo.addEventListener('click', () => { el.unlinkConfirm.hidden = true; el.unlinkBtn.hidden = false; el.unlinkBtn.focus() })
el.unlinkYes.addEventListener('click', async () => {
  busy(el.unlinkYes, true)
  try { await api('/api/unlink', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: state.token }) }) } catch {}
  busy(el.unlinkYes, false)
  stopTimers(); clearLink(); state.token = ''; state.number = ''
  el.phone.value = ''; el.doneNote.hidden = true
  show(el.pNumber, 1)
})

// فصل الجلسة القديمة وأنصّب من جديد (لما السيرفر يقول «منصّب بالفعل»)
el.replaceBtn.addEventListener('click', () => { el.replaceConfirm.hidden = false; el.replaceBtn.hidden = true; el.replaceYes.focus() })
el.replaceNo.addEventListener('click', () => { el.replaceConfirm.hidden = true; el.replaceBtn.hidden = false; el.replaceBtn.focus() })
el.replaceYes.addEventListener('click', () => requestCode(el.replaceYes, { replace: true, number: state.pendingNumber }))

/* ───────── عدّاد الحسابات ───────── */
function paintLive(text) { el.liveText.textContent = text; el.live.hidden = false }
let liveRefresh = 0
function loadLive(attempt = 1) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 6000)
  api('/api/stats', { signal: ctrl.signal, cache: 'no-store' }).then(s => {
    const n = Number(s && s.ready)
    if (!Number.isFinite(n)) return paintLive('غير متاح دلوقتي')
    paintLive(n > 0 ? `${n.toLocaleString('ar-EG')} حساب شغّال الآن` : '٠ حساب شغّال الآن')
  }).catch(() => {
    paintLive('غير متاح دلوقتي')
    if (attempt < 3) setTimeout(() => loadLive(attempt + 1), attempt * 8000)
  }).finally(() => {
    clearTimeout(timer)
    // تحديث دوري عشان الرقم مايفضلش واقف على قيمة لحظية قديمة
    if (attempt === 1) {
      clearTimeout(liveRefresh)
      liveRefresh = setTimeout(() => loadLive(1), 60000)
    }
  })
}

/* ───────── البداية ───────── */
async function init() {
  loadLive()

  // فيه ربط محفوظ على الجهاز: الزرار يظهر فورًا، من غير أي انتظار للسيرفر
  const link = readLink()
  if (link) {
    state.token = link.token
    state.number = link.number || store.get('st.number') || ''
    const match = [...COUNTRIES].sort((a, b) => b[2].length - a[2].length).find(c => (state.number || '').startsWith(c[2]))
    if (match) setCountry(match)
    showDone(state.number)
    checkLink()
    return
  }

  if (!state.token) return
  try {
    const s = await api('/api/status?token=' + encodeURIComponent(state.token))
    if (s.state === 'connected' || s.state === 'reconnecting' || s.state === 'stopped') {
      const saved = store.get('st.number')
      const match = [...COUNTRIES].sort((a, b) => b[2].length - a[2].length).find(c => (saved || '').startsWith(c[2]))
      if (match) setCountry(match)
      showDone(s.number || saved || '')
    } else if (s.state === 'unknown') { store.del('st.token'); state.token = '' }
  } catch {}
}
init()
