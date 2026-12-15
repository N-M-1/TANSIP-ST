// إعلانات الكاروسيل العلوي — عدّل السطور اللي تحت دي وبس.
// كل إعلان: badge (البادج اللي فوق) + title (العنوان) + text (السطر) + href (اللينك) + cta (نص الزر) + img (صورة اختيارية).
// إعلان واحد = كارت ثابت من غير كاروسيل ونقط. زوّد إعلان تاني والكاروسيل والنقط بيشتغلوا لوحدهم.
const ADS = [
  {
    badge: 'جديد',
    title: 'جروب تنصيب اتفتح',
    text: 'عندك مشكلة أو اقتراح؟ اكتب في الجروب والمطور هيرد عليك',
    cta: 'انضم للجروب',
    href: 'https://t.me/tansip_official',
    img: '/img/tg-group.jpg',
  },
];

(() => {
  const stage = document.getElementById('adCards');
  if (!stage) return;

  const esc = (s) =>
    String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const arrow = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  stage.innerHTML = ADS.map((a) => (
    '<article class="card card--ad">' +
      '<div class="ad__wrap">' +
        '<div class="ad__head">' +
          (a.img ? '<img class="ad__pp" src="' + esc(a.img) + '" alt="" width="64" height="64" loading="lazy" decoding="async">' : '') +
          '<div class="ad__copy">' +
            '<p class="ad__badge">' + esc(a.badge || 'جديد') + '</p>' +
            '<h2 class="chan__title">' + esc(a.title) + '</h2>' +
            (a.text ? '<p class="ad__text">' + esc(a.text) + '</p>' : '') +
          '</div>' +
        '</div>' +
        '<a class="ad__cta' + (ADS.length === 1 ? ' ad__cta--wide' : '') + '" href="' + esc(a.href || '#') + '" target="_blank" rel="noopener">' +
          esc(a.cta || 'اعرف أكتر') + arrow +
        '</a>' +
      '</div>' +
    '</article>'
  )).join('');

  const dots = document.getElementById('adDots');
  if (dots) {
    if (ADS.length < 2) {
      dots.hidden = true;
    } else {
      dots.innerHTML = ADS.map((_, i) =>
        '<button class="card-dots__dot' + (i === 0 ? ' is-active' : '') + '" type="button"' +
        (i === 0 ? ' aria-current="true"' : '') +
        ' aria-label="الإعلان ' + (i + 1) + '"></button>'
      ).join('');
    }
  }
})();
