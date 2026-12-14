// مؤشر «أمر جديد» على جنبي الكارت.
// بيظهر على الكارت النشط اللي فيه الأمر الجديد، ويفضل ظاهر لحد أول ما الزائر يفتحه، وبعدها يتسجل في localStorage فيختفي عنده هو بس.
// ?nb=chev = نسخة الأسهم، من غير پاراميتر = نسخة الشرطة. أي پاراميتر nb= بيعرض المؤشر دايمًا (وضع معاينة) ومش بيسجل «شافه».
// لو الجافاسكريبت اتأخر أو الـlocalStorage مقفول، الصفحة مش بتتكسر: المؤشر بيفضل شغال بمنطق الظهور على الكارت النشط.
(() => {
  const ID = 'rvo';
  const KEY = 'tansip.seen.' + ID;
  const card = document.querySelector('.card--rvo');
  if (!card) return;
  const marks = card.querySelectorAll('.card__newmark');
  const params = new URLSearchParams(window.location.search);
  const mode = params.get('nb');
  const preview = mode !== null;
  const MODES = { chev: 'nb-chev', dots: 'nb-dots', edge: 'nb-edge' };
  if (preview && MODES[mode]) document.documentElement.classList.add(MODES[mode]);

  const hide = () => {
    for (const m of marks) m.classList.add('is-gone');
    card.classList.add('is-seen');
  };

  if (preview) {
    const dots = document.querySelectorAll('#cardDots .card-dots__dot');
    if (dots[3]) setTimeout(() => dots[3].click(), 500);
    return;
  }

  let seen = false;
  try { seen = window.localStorage.getItem(KEY) === '1'; } catch (e) { seen = false; }
  if (seen) { hide(); return; }

  let saved = false;
  const markSeen = () => {
    if (saved) return;
    saved = true;
    try { window.localStorage.setItem(KEY, '1'); } catch (e) {}
  };
  const check = () => {
    if (card.classList.contains('is-active')) { markSeen(); return true; }
    return false;
  };
  if (check()) return;
  if (typeof MutationObserver === 'function') {
    const obs = new MutationObserver(() => { if (check()) obs.disconnect(); });
    obs.observe(card, { attributes: true, attributeFilter: ['class'] });
  } else {
    const timer = setInterval(() => { if (check()) clearInterval(timer); }, 600);
    setTimeout(() => clearInterval(timer), 180000);
  }
})();
