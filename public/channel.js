// لوحة متابعة القناة: بتفتح لما حد يدوس «تابع القناة» على أي كارت قناة،
// وبتنزل من فوق بسلاسة وفوق الخلفية المضببة.
(() => {
  const sheet = document.getElementById('chSheet');
  if (!sheet) return;
  const box = sheet.querySelector('.sheet__box');
  const pp = document.getElementById('chSheetPP');
  const name = document.getElementById('chSheetName');
  const btn = document.getElementById('chSheetBtn');
  const closeBtn = sheet.querySelector('.sheet__close');
  let lastTrigger = null;
  let lastKeyboard = false;
  let hideTimer = 0;

  function open(trigger, viaKeyboard) {
    const card = trigger.closest('[data-name]');
    if (!card) return;
    const nm = card.getAttribute('data-name') || '';
    const pic = card.getAttribute('data-pp') || '';
    const url = card.getAttribute('data-url') || trigger.getAttribute('href') || '#';

    if (name) name.textContent = nm;
    if (pp) {
      pp.src = pic;
      pp.alt = nm;
    }
    if (btn) btn.href = url;

    lastTrigger = trigger;
    lastKeyboard = !!viaKeyboard;
    clearTimeout(hideTimer);
    sheet.hidden = false;
    document.body.classList.add('is-locked');

    // فريمين عشان المتصفح يلقط الحالة الأولى قبل ما نشغّل الانتقال
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        sheet.classList.add('is-open');
        // التركيز على المربع نفسه عشان قارئ الشاشة يقرأ المحتوى،
        // من غير حلقة تركيز خضراء على الزرار أول ما يفتح
        if (box) box.focus({ preventScroll: true });
      });
    });
  }

  function close() {
    if (sheet.hidden) return;
    sheet.classList.remove('is-open');
    document.body.classList.remove('is-locked');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      sheet.hidden = true;
    }, 340);
    // نرجّع التركيز للزرار بس لو الفتح كان من الكيبورد،
    // عشان مايظهرش إطار تركيز أخضر بعد ما تقفل باللمس
    if (lastKeyboard && lastTrigger && lastTrigger.focus) lastTrigger.focus({ preventScroll: true });
    lastTrigger = null;
    lastKeyboard = false;
  }

  // الكاروسيل بيمسك المؤشر (pointer capture) فحدث الضغط ممكن يوصل للحاوية
  // بدل الزرار، عشان كده بنتذكّر فين بدأ الضغط وبنفتح من هناك.
  let downTarget = null;
  let downX = 0;
  let downY = 0;
  let dragged = false;

  document.addEventListener('pointerdown', (e) => {
    const t = e.target.closest ? e.target.closest('[data-follow]') : null;
    downTarget = t || null;
    downX = e.clientX;
    downY = e.clientY;
    dragged = false;
  }, true);

  document.addEventListener('pointermove', (e) => {
    if (!downTarget) return;
    if (Math.abs(e.clientX - downX) > 8 || Math.abs(e.clientY - downY) > 8) dragged = true;
  }, true);

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) {
      e.preventDefault();
      close();
      downTarget = null;
      return;
    }
    const direct = e.target.closest('[data-follow]');
    const trigger = direct || (downTarget && !dragged ? downTarget : null);
    downTarget = null;
    if (trigger) {
      e.preventDefault();
      open(trigger, e.detail === 0);
    }
  }, true);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !sheet.hidden) close();
  });

  // التركيز يفضل جوه المربع
  sheet.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const ring = [closeBtn, btn].filter(Boolean);
    if (!ring.length) return;
    const first = ring[0];
    const last = ring[ring.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });
})();
