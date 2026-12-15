// إعلانات الكاروسيل العلوي — عدّل السطور اللي تحت دي وبس.
// كل سلايد: badge (البادج اللي فوق) + title (السطر) + href (اللينك) + cta (نص اللينك).
// عدد الشرائح = عدد النقط، بيتظبط لوحده. لو ضفت شريحة رابعة، النقط هتزيد لوحدها.
const ADS = [
  { badge: 'جديد', title: 'ثيم pic: صورة الجروب بأمر', href: 'https://t.me/tansip_official', cta: 'اعرف أكتر' },
  { badge: 'جديد', title: 'منشن: رسالة لناس معيّنة', href: 'https://t.me/tansip_official', cta: 'اعرف أكتر' },
  { badge: 'جديد', title: 'rvo على الصور والصوت', href: 'https://t.me/tansip_official', cta: 'اعرف أكتر' },
];

(() => {
  const stage = document.getElementById('adCards');
  if (!stage) return;

  const esc = (s) =>
    String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  stage.innerHTML = ADS.map((a) => (
    '<article class="card card--ad">' +
      '<div class="chan__row">' +
        '<div class="chan__copy">' +
          '<p class="ad__badge">' + esc(a.badge || 'جديد') + '</p>' +
          '<h2 class="chan__title">' + esc(a.title) + '</h2>' +
        '</div>' +
        '<a class="ad__cta" href="' + esc(a.href || '#') + '" target="_blank" rel="noopener">' +
          esc(a.cta || 'اعرف أكتر') +
          '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '</a>' +
      '</div>' +
    '</article>'
  )).join('');

  const dots = document.getElementById('adDots');
  if (dots) {
    dots.innerHTML = ADS.map((_, i) =>
      '<button class="card-dots__dot' + (i === 0 ? ' is-active' : '') + '" type="button"' +
      (i === 0 ? ' aria-current="true"' : '') +
      ' aria-label="الإعلان ' + (i + 1) + '"></button>'
    ).join('');
  }

  // بديل مؤقت لمكان القنوات: ?ch=row يخليها صف رفيع تحت الهيدر بدل الكاروسيل
  if (/[?&]ch=row/.test(location.search)) document.body.classList.add('ch-row');
})();
