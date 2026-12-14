// مؤشر «أمر جديد»: نقطة متوهجة على جنب كارت الأمر الجديد.
// بتظهر أول ما الزائر يفتح الكارت، ويفضل ظاهر في نفس الزيارة، وبعدها بيتسجل في localStorage فيختفي عنده هو بس من الزيارة اللي بعدها.
// لو الجافاسكريبت اتأخر أو الـlocalStorage مقفول، الصفحة مش بتتكسر: المؤشر بيفضل شغال بمنطق الظهور على الكارت النشط.
(() => {
  const ID = 'rvo';
  const KEY = 'tansip.seen.' + ID;
  const card = document.querySelector('.card--rvo');
  if (!card) return;
  const marks = card.querySelectorAll('.card__newmark');

  const hide = () => {
    for (const m of marks) m.classList.add('is-gone');
    card.classList.add('is-seen');
  };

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
