/* first officer: reveal, count-up and free-moving stickers (drag, toss, turn). */
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced) document.documentElement.classList.add('fo-anim');

  /* reveal + count-up */
  const counters = [...document.querySelectorAll('[data-count]')];
  const fmt = (el, v) => { el.textContent = Math.round(v) + (el.dataset.suffix || ''); };
  function countUp(el) {
    const end = parseFloat(el.dataset.count);
    if (reduced) { fmt(el, end); return; }
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / 1300);
      fmt(el, end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  if (!reduced) counters.forEach((c) => fmt(c, 0));
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      el.classList.add('in', 'is-in');
      el.querySelectorAll('[data-count]').forEach(countUp);
      io.unobserve(el);
    });
  }, { threshold: 0.15 }) : null;
  const watch = [...document.querySelectorAll('.fo-reveal, .fo-stk')];
  if (io) watch.forEach((el) => io.observe(el));
  else { watch.forEach((el) => el.classList.add('in', 'is-in')); counters.forEach(countUp); }

  /* stickers: drag, toss with momentum, turn */
  const stickers = [...document.querySelectorAll('.fo-stk')];
  const S = new WeakMap();
  let z = 40;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const set = (el, s) => {
    el.style.translate = `${s.x.toFixed(1)}px ${s.y.toFixed(1)}px`;
    el.style.rotate = `${(s.r0 + s.r).toFixed(2)}deg`;
  };
  stickers.forEach((el) => {
    const r0 = parseFloat(getComputedStyle(el).getPropertyValue('--r')) || 0;
    S.set(el, { x: 0, y: 0, r: 0, r0, vx: 0, vy: 0, vr: 0, raf: 0 });
  });

  function glide(el) {
    const s = S.get(el);
    cancelAnimationFrame(s.raf);
    if (reduced) return;
    const tick = () => {
      s.vx *= 0.92; s.vy *= 0.92; s.vr *= 0.9;
      s.x += s.vx; s.y += s.vy; s.r += s.vr;
      // keep at least part of it on the page horizontally
      const rect = el.getBoundingClientRect();
      const vw = document.documentElement.clientWidth;
      if (rect.right < 60) { s.x += 60 - rect.right; s.vx = Math.abs(s.vx) * 0.5; }
      if (rect.left > vw - 60) { s.x -= rect.left - (vw - 60); s.vx = -Math.abs(s.vx) * 0.5; }
      set(el, s);
      if (Math.abs(s.vx) + Math.abs(s.vy) + Math.abs(s.vr) > 0.08) s.raf = requestAnimationFrame(tick);
    };
    s.raf = requestAnimationFrame(tick);
  }

  let drag = null;
  function down(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const el = e.currentTarget;
    const s = S.get(el);
    cancelAnimationFrame(s.raf);
    el.classList.remove('is-home');
    el.setPointerCapture(e.pointerId);
    el.classList.add('is-held');
    el.style.zIndex = String(++z);
    drag = { el, s, id: e.pointerId, px: e.clientX, py: e.clientY, sy: window.scrollY, t: performance.now(), hist: [] };
    e.preventDefault();
  }
  function move(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const { el, s } = drag;
    const dx = e.clientX - drag.px;
    const dy = e.clientY - drag.py + (window.scrollY - drag.sy);
    drag.px = e.clientX; drag.py = e.clientY; drag.sy = window.scrollY;
    s.x += dx; s.y += dy;
    if (!reduced) s.r = clamp(s.r + dx * 0.06, -40, 40);
    const now = performance.now();
    drag.hist.push({ dx, dy, t: now });
    drag.hist = drag.hist.filter((h) => now - h.t < 90);
    set(el, s);
  }
  function up(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const { el, s, hist } = drag;
    drag = null;
    el.classList.remove('is-held');
    if (hist.length) {
      const span = Math.max(16, performance.now() - hist[0].t);
      const sx = hist.reduce((a, h) => a + h.dx, 0), sy = hist.reduce((a, h) => a + h.dy, 0);
      s.vx = clamp((sx / span) * 16, -40, 40);
      s.vy = clamp((sy / span) * 16, -40, 40);
      s.vr = s.vx * 0.15;
    }
    glide(el);
  }
  function home(el) {
    const s = S.get(el);
    cancelAnimationFrame(s.raf);
    s.x = s.y = s.r = s.vx = s.vy = s.vr = 0;
    if (!reduced) el.classList.add('is-home');
    set(el, s);
  }

  stickers.forEach((el) => {
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('dblclick', () => home(el));
    el.addEventListener('wheel', (e) => {
      if (document.activeElement !== el && !el.matches(':hover')) return;
      if (!e.shiftKey) return;
      e.preventDefault();
      const s = S.get(el); s.r += e.deltaY > 0 ? 6 : -6; set(el, s);
    }, { passive: false });
    el.addEventListener('keydown', (e) => {
      const s = S.get(el);
      const step = e.shiftKey ? 40 : 10;
      let used = true;
      switch (e.key) {
        case 'ArrowLeft': s.x -= step; break;
        case 'ArrowRight': s.x += step; break;
        case 'ArrowUp': s.y -= step; break;
        case 'ArrowDown': s.y += step; break;
        case '[': s.r -= 8; break;
        case ']': s.r += 8; break;
        case 'Escape': home(el); return;
        default: used = false;
      }
      if (used) { e.preventDefault(); el.classList.remove('is-home'); el.style.zIndex = String(++z); set(el, s); }
    });
  });
})();
