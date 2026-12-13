// كاروسيل أفقي بمنظور 3D لكروت الميزات.
// بيعتمد على وجود #cards وبكروت .card جواه، وبيسيب الصفحة زي ما هي لو مش موجودين.
(() => {
  const stage = document.getElementById('cards');
  if (!stage) return;

  const cards = Array.from(stage.querySelectorAll('.card'));
  if (cards.length < 2) return;

  const dotsBox = document.getElementById('cardDots');
  const dots = dotsBox ? Array.from(dotsBox.querySelectorAll('.card-dots__dot')) : [];
  const rtl = getComputedStyle(stage).direction === 'rtl';
  const side = rtl ? -1 : 1; // ناحية الكارت اللي بعده
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  let index = 0; // الفهرس المستقر
  let pos = 0; // الموضع الحالي بالكروت (عشري أثناء السحب)
  let step = 300; // المسافة بين كرتين
  let drag = null;
  let wheelAt = 0;
  let clickGuard = 0;
  let frame = 0;

  stage.classList.add('is-carousel');

  function measure() {
    const w = cards[0].getBoundingClientRect().width || 300;
    step = w * 0.94;
    let h = 0;
    for (const card of cards) h = Math.max(h, card.scrollHeight);
    stage.style.setProperty('--stage-h', Math.ceil(h + 6) + 'px');
    const box = stage.clientWidth;
    stage.style.setProperty('--edge', Math.max(10, Math.round((box - w) / 2)) + 'px');
  }

  function paint() {
    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      const u = i - pos;
      const a = Math.min(Math.abs(u), 2.2);
      const x = u * step * side;
      const z = -a * 120;
      const ry = a * 22 * (u > 0 ? -1 : 1) * side;
      const sc = 1 - 0.08 * Math.min(a, 1.6);
      const op = Math.max(0.14, 1 - 0.55 * Math.min(a, 1.8));
      card.style.transform =
        'translate(-50%, 0) translate3d(' + x.toFixed(2) + 'px, 0, ' + z.toFixed(2) + 'px) ' +
        'rotateY(' + ry.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
      card.style.opacity = op.toFixed(3);
      card.style.zIndex = String(20 - Math.round(Math.abs(u) * 4));
      const active = Math.abs(u) < 0.5;
      card.classList.toggle('is-active', active);
      if (active) card.removeAttribute('aria-hidden');
      else card.setAttribute('aria-hidden', 'true');
      card.style.pointerEvents = active ? 'auto' : 'none';
    }
    for (let i = 0; i < dots.length; i++) {
      const on = i === Math.round(pos);
      dots[i].classList.toggle('is-active', on);
      if (on) dots[i].setAttribute('aria-current', 'true');
      else dots[i].removeAttribute('aria-current');
    }
  }

  function go(next) {
    index = clamp(Math.round(next), 0, cards.length - 1);
    pos = index;
    paint();
  }

  function schedule(fn) {
    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      frame = 0;
      fn();
    });
  }

  stage.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX, from: pos, moved: false };
    stage.classList.add('is-dragging');
    try {
      stage.setPointerCapture(e.pointerId);
    } catch (_) {}
  });

  stage.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 5) drag.moved = true;
    const raw = drag.from + (dx * (rtl ? 1 : -1)) / step;
    const last = cards.length - 1;
    let v = raw;
    if (raw < 0) v = raw * 0.34;
    else if (raw > last) v = last + (raw - last) * 0.34;
    pos = clamp(v, -0.22, last + 0.22);
    schedule(paint);
  });

  function endDrag() {
    if (!drag) return;
    const moved = drag.moved;
    drag = null;
    stage.classList.remove('is-dragging');
    if (moved) clickGuard = performance.now() + 320;
    index = clamp(Math.round(pos), 0, cards.length - 1);
    pos = index;
    paint();
  }

  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('pointerleave', (e) => {
    if (drag && e.pointerType === 'mouse' && !stage.hasPointerCapture(drag.id)) endDrag();
  });

  stage.addEventListener('click', (e) => {
    if (performance.now() < clickGuard) {
      e.stopPropagation();
      e.preventDefault();
    }
  }, true);

  stage.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.2) return;
    if (Math.abs(e.deltaX) < 6) return;
    e.preventDefault();
    const now = performance.now();
    if (now < wheelAt) return;
    wheelAt = now + 280;
    go(index + (e.deltaX * (rtl ? 1 : -1) > 0 ? 1 : -1));
  }, { passive: false });

  stage.addEventListener('keydown', (e) => {
    const last = cards.length - 1;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(index + (rtl ? -1 : 1));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(index + (rtl ? 1 : -1));
    } else if (e.key === 'Home') {
      e.preventDefault();
      go(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      go(last);
    }
  });

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => go(i));
  });

  let resizeFrame = 0;
  window.addEventListener('resize', () => {
    if (resizeFrame) cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = 0;
      measure();
      paint();
    });
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      measure();
      paint();
    });
  }
  reduced.addEventListener('change', paint);

  measure();
  paint();
})();
