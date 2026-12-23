// إعلانات الكاروسيل العلوي — عدّل السطور اللي تحت دي وبس.
// كل إعلان: badge (البادج) + title (العنوان) + text (السطر) + href (اللينك) + cta (نص الزر) + img (صورة اختيارية).
// أول إعلان في المصفوفة هو اللي بيظهر في الوجهة. إعلان واحد = كارت ثابت من غير كاروسيل.
// إعلانين أو أكتر = كاروسيل بيتبدّل لوحده (المدة في data-autoplay على #adCards في index.html).
const ADS = [
  {
    badge: 'جديد',
    title: 'تحميل انستجرام في أمر الستيكر',
    text: 'ريل أو صورة أو كاروسيل — ابعت اللينك لوحده أو مع قص',
    cta: 'نصّب وجرّبه',
    href: '#install',
    img: '/img/ad-instagram.png',
  },
  {
    badge: 'جديد',
    title: 'تحميل يوتيوب في أمر الستيكر',
    text: 'ابعت لينك الفيديو أو شورتس — لوحده أو مع قص',
    cta: 'نصّب وجرّبه',
    href: '#install',
    img: '/img/ad-youtube.png',
  },
  {
    badge: 'جديد',
    title: 'تحميل بينترست في أمر الستيكر',
    text: 'ابعت لينك فيديو البين — لوحده أو مع قص',
    cta: 'نصّب وجرّبه',
    href: '#install',
    img: '/img/ad-pinterest.png',
  },
  {
    badge: 'جديد',
    title: 'تحميل إكس في أمر الستيكر',
    text: 'ابعت لينك التغريدة أو الفيديو — لوحده أو مع قص',
    cta: 'نصّب وجرّبه',
    href: '#install',
    img: '/img/ad-x.png',
  },
  {
    badge: 'جديد',
    title: 'خاص ولا عام: إنت اللي تقرر',
    text: 'اكتب عام يستخدمه أي حد، أو خاص يشتغل معاك لوحدك. الأمر منك إنت بس.',
    cta: 'نصّب وجرّبه',
    href: '#install',
    img: '/img/ad-privacy.png',
  },
  {
    badge: 'جديد',
    title: 'راديو: شغّل أغنيتك في مكالمة واتساب',
    text: 'اكتب .راديو واسم الأغنية أو اللينك — المكالمة بتطلع من جلستك وبتترن عليك إنت.',
    cta: 'نصّب وجرّبه',
    href: '#install',
    img: '/img/ad-radio.png',
  },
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

  stage.innerHTML = ADS.map((a) => {
    const href = a.href || '#';
    const inPage = href.charAt(0) === '#';
    return (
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
          '<a class="ad__cta' + (ADS.length === 1 ? ' ad__cta--wide' : '') + '" href="' + esc(href) + '"' +
            (inPage ? '' : ' target="_blank" rel="noopener"') + '>' +
            esc(a.cta || 'اعرف أكتر') + arrow +
          '</a>' +
        '</div>' +
      '</article>'
    );
  }).join('');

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
