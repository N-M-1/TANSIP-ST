// كاروسيل أفقي بمنظور 3D، بيشتغل على أي حاوية عليها data-carousel.
// كل حاوية فيها كروت .card، وبيلف في الاتجاهين.
(() => {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  function init(stage) {
    const cards = Array.from(stage.querySelectorAll('.card'));
    if (cards.length < 2) return;

    const total = cards.length;
    const dotsId = stage.getAttribute('data-dots');
    const dotsBox = dotsId ? document.getElementById(dotsId) : null;
    const dots = dotsBox ? Array.from(dotsBox.querySelectorAll('.card-dots__dot')) : [];
    const rtl = getComputedStyle(stage).direction === 'rtl';
    const side = rtl ? -1 : 1; // ناحية الكارت اللي بعده

    let index = 0; // الفهرس المستقر (ممكن يزيد أو يقل بحرية، بنلفّه على عدد الكروت)
    let pos = 0; // الموضع الحالي بالكروت (عشري أثناء السحب)
    let step = 300; // المسافة بين كرتين
    let commit = 24; // أقل مسافة سحب بالبكسل تكفي للانتقال
    let drag = null;
    let wheelAt = 0;
    let clickGuard = 0;
    let frame = 0;
    let moveTimer = 0;

    stage.classList.add('is-carousel');

    // تبديل تلقائي اختياري: data-autoplay="5000" على الحاوية (بالمللي ثانية)
    const autoMs = Number(stage.getAttribute('data-autoplay')) || 0
    const reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    let autoTimer = 0
    let autoHold = false

    // أقرب مسافة بين كرتين على الدايرة
    const wrap = (u) => u - total * Math.round(u / total);

    function measure() {
      const w = cards[0].getBoundingClientRect().width || 300;
      step = w * 0.94;
      commit = clamp(Math.round(step * 0.08), 16, 32);
      let h = 0;
      for (const card of cards) h = Math.max(h, card.scrollHeight);
      stage.style.setProperty('--stage-h', Math.ceil(h + 6) + 'px');
      stage.style.setProperty('--edge', Math.max(10, Math.round((stage.clientWidth - w) / 2)) + 'px');
    }

    function paint() {
      for (let i = 0; i < total; i++) {
        const card = cards[i];
        const u = wrap(i - pos);
        const a = Math.min(Math.abs(u), 2.2);
        const x = u * step * side;
        const z = -a * 120;
        const ry = a * 22 * (u > 0 ? -1 : 1) * side;
        const sc = 1 - 0.08 * Math.min(a, 1.6);
        // الكروت اللي جنب الكارت النشط مش بتظهر خالص وهو واقف،
        // وبتطلع بالتدريج وهي داخلة وقت السحب (عشان الإحساس بالعمق يفضل)
        const op = clamp(1 - a * 1.55, 0, 1);
        card.style.transform =
          'translate(-50%, -50%) translate3d(' + x.toFixed(2) + 'px, 0, ' + z.toFixed(2) + 'px) ' +
          'rotateY(' + ry.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
        card.style.opacity = op.toFixed(3);
        // نص الكارت بيفضل كامل لو الكارت في النص، وبيختفي بالتدريج أول ما يطلع برة
        const c = clamp(1 - (Math.abs(u) - 0.15) / 0.25, 0, 1);
        card.style.setProperty('--content', c.toFixed(3));
        card.style.zIndex = String(20 - Math.round(Math.abs(u) * 4));
        const active = Math.abs(u) < 0.5;
        card.classList.toggle('is-active', active);
        if (active) card.removeAttribute('aria-hidden');
        else card.setAttribute('aria-hidden', 'true');
        card.style.pointerEvents = active ? 'auto' : 'none';
      }
      const shown = ((Math.round(pos) % total) + total) % total;
      for (let i = 0; i < dots.length; i++) {
        const on = i === shown;
        dots[i].classList.toggle('is-active', on);
        if (on) dots[i].setAttribute('aria-current', 'true');
        else dots[i].removeAttribute('aria-current');
      }
    }

    // الانتقال لفهرس معيّن بأقصر طريق على الدايرة
    function go(target) {
      const from = Math.round(pos);
      let d = target - from;
      d -= total * Math.round(d / total);
      index = from + d;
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

    function startMove() {
      stage.classList.add('is-moving');
      clearTimeout(moveTimer);
    }

    function endMove() {
      clearTimeout(moveTimer);
      moveTimer = setTimeout(() => {
        stage.classList.remove('is-moving');
        paint();
      }, 600);
    }

    // التبديل التلقائي: بيقف مؤقتًا لو المستخدم بيسحب أو واقف بالماوس، ولو التاب مش ظاهر
    function autoStart() {
      if (!autoMs || reduce || autoTimer || total < 2) return
      autoTimer = setInterval(() => {
        if (autoHold || document.hidden) return
        startMove()
        go(Math.round(pos) + 1)
        endMove()
      }, autoMs)
    }

    stage.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      drag = { id: e.pointerId, x: e.clientX, from: pos, moved: false, lastX: e.clientX, lastT: performance.now(), v: 0 };
      autoHold = true;
      stage.classList.add('is-dragging');
      startMove();
      try {
        stage.setPointerCapture(e.pointerId);
      } catch (_) {}
    });

    stage.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      if (Math.abs(dx) > 4) drag.moved = true;
      const now = performance.now();
      const dt = now - drag.lastT;
      if (dt > 0) drag.v = (e.clientX - drag.lastX) / dt; // بكسل/مللي ثانية
      drag.lastX = e.clientX;
      drag.lastT = now;
      // واحد لواحد مع الصباع: من غير مقاومة ولا مطاطية
      pos = drag.from + (dx * (rtl ? 1 : -1)) / step;
      drag.dx = dx;
      schedule(paint);
    });

    function endDrag() {
      if (!drag) return;
      const moved = drag.moved;
      const dx = drag.dx || 0;
      const speed = Math.abs(drag.v || 0);
      const start = drag.from;
      drag = null;
      stage.classList.remove('is-dragging');
      if (moved) clickGuard = performance.now() + 320;

      const direction = dx === 0 ? 0 : (dx > 0 ? (rtl ? 1 : -1) : (rtl ? -1 : 1));
      let target = Math.round(pos);
      const flicked = Math.abs(dx) >= commit || speed >= 0.25;
      if (direction !== 0 && flicked && target === Math.round(start)) target = Math.round(start) + direction;

      index = target;
      pos = index;
      paint();
      endMove();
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
      if (Math.abs(e.deltaX) < 4) return;
      e.preventDefault();
      const now = performance.now();
      if (now < wheelAt) return;
      wheelAt = now + 260;
      startMove();
      go(Math.round(pos) + (e.deltaX * (rtl ? 1 : -1) > 0 ? 1 : -1));
      endMove();
    }, { passive: false });

    stage.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        go(Math.round(pos) + (rtl ? -1 : 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        go(Math.round(pos) + (rtl ? 1 : -1));
      } else if (e.key === 'Home') {
        e.preventDefault();
        go(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        go(total - 1);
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

    if (autoMs) {
      window.addEventListener('pointerup', () => { autoHold = false; });
      window.addEventListener('pointercancel', () => { autoHold = false; });
      stage.addEventListener('mouseenter', () => { autoHold = true; });
      stage.addEventListener('mouseleave', () => { autoHold = false; });
      document.addEventListener('visibilitychange', () => { if (!document.hidden) autoHold = false; });
      autoStart();
    }

    measure();
    paint();
  }

  document.querySelectorAll('[data-carousel]').forEach(init);
})();
