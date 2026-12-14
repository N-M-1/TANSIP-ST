// تاج NEW على كارت الأمر الجديد.
// يفضل ظاهر للزائر لحد أول مرة يشوف الكارت، وبعدها بيتسجل في localStorage فيختفي عنده هو بس من الزيارة اللي بعدها.
// لو الجافاسكريبت اتأخر أو الـlocalStorage مقفول، التاج بيفضل ظاهر زي ما هو في HTML والصفحة مش بتتكسر.
(() => {
  const NEW_ID = 'rvo';
  const KEY = 'tansip.seen.' + NEW_ID;
  const badge = document.querySelector('.card__new[data-new-id="' + NEW_ID + '"]');
  const hint = document.getElementById('newHint');
  const card = badge ? badge.closest('.card') : null;
  if (!badge && !hint) return;

  const hide = () => {
    if (badge) badge.classList.add('is-gone');
    if (hint) hint.classList.add('is-gone');
  };

  let seen = false;
  try { seen = window.localStorage.getItem(KEY) === '1'; } catch (e) { seen = false; }
  if (seen) { hide(); return; }
  if (!card) return;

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
