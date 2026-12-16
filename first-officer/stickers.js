(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SVGNS = 'http://www.w3.org/2000/svg';

  /* ---------- 5x7 dot-matrix lettering (flip-dot boards) ---------- */
  const F = {
    A: '01110100011000110001111111000110001', B: '11110100011000111110100011000111110',
    C: '01110100011000010000100001000101110', D: '11110100011000110001100011000111110',
    E: '11111100001000011110100001000011111', F: '11111100001000011110100001000010000',
    G: '01110100011000010111100011000101111', H: '10001100011000111111100011000110001',
    I: '01110001000010000100001000010001110', K: '10001100101010011000101001001010001',
    L: '10000100001000010000100001000011111', M: '10001110111010110101100011000110001',
    N: '10001110011010110011100011000110001', O: '01110100011000110001100011000101110',
    P: '11110100011000111110100001000010000', R: '11110100011000111110101001001010001',
    S: '01111100001000001110000010000111110', T: '11111001000010000100001000010000100',
    U: '10001100011000110001100011000101110', V: '10001100011000110001100011010100100',
    W: '10001100011000110101101011101110001', Y: '10001100010101000100001000010000100',
    '-': '00000000000000011111000000000000000', '0': '01110100011001110101110011000101110',
    '1': '00100011000010000100001000010001110', '2': '01110100010000100010001000100011111',
  };

  function circlesPath(points, r) {
    return points.map(([x, y]) => `M${(x - r).toFixed(2)} ${y.toFixed(2)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`).join('');
  }

  document.querySelectorAll('[data-dots]').forEach((g) => {
    const text = g.dataset.dots.toUpperCase();
    const x0 = parseFloat(g.dataset.x);
    const y0 = parseFloat(g.dataset.y);
    const pitch = parseFloat(g.dataset.pitch);
    const r = parseFloat(g.dataset.r);
    const lit = [];
    const dim = [];
    let col = 0;
    for (const ch of text) {
      const glyph = F[ch];
      for (let c = 0; c < 5; c++) {
        for (let row = 0; row < 7; row++) {
          const p = [x0 + (col + c) * pitch + r, y0 + row * pitch + r];
          if (glyph && glyph[row * 5 + c] === '1') lit.push(p); else dim.push(p);
        }
      }
      col += 6;
    }
    g.textContent = '';
    const off = document.createElementNS(SVGNS, 'path');
    off.setAttribute('d', circlesPath(dim, r * 0.8));
    off.setAttribute('opacity', '0.07');
    const on = document.createElementNS(SVGNS, 'path');
    on.setAttribute('d', circlesPath(lit, r));
    g.append(off, on);
  });

  /* ---------- decorative barcodes ---------- */
  document.querySelectorAll('[data-barcode]').forEach((g) => {
    const [x, y, w, h, seed] = g.dataset.barcode.split(' ').map(Number);
    let s = seed * 9301 + 49297;
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    g.textContent = '';
    let cx = x;
    while (cx < x + w - 1) {
      const bw = 1 + Math.floor(rnd() * 3);
      const gap = 1 + Math.floor(rnd() * 2);
      const rect = document.createElementNS(SVGNS, 'rect');
      rect.setAttribute('x', cx);
      rect.setAttribute('y', y);
      rect.setAttribute('width', Math.min(bw, x + w - cx));
      rect.setAttribute('height', h);
      g.appendChild(rect);
      cx += bw + gap;
    }
  });

  /* ---------- sticker physics ---------- */
  const els = [...document.querySelectorAll('.stk')];
  const state = new WeakMap();
  let z = 30;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  function apply(el) {
    const s = state.get(el);
    el.style.translate = `${s.x.toFixed(1)}px ${s.y.toFixed(1)}px`;
    el.style.rotate = `${(s.r + s.tilt).toFixed(2)}deg`;
  }

  els.forEach((el) => {
    const r0 = parseFloat(el.dataset.rot || '0');
    state.set(el, { x: 0, y: 0, r: r0, r0, tilt: 0 });
    apply(el);
  });

  let drag = null;
  let raf = 0;

  function settle(el) {
    if (reduced) return;
    el.classList.add('is-settling');
    window.setTimeout(() => el.classList.remove('is-settling'), 360);
  }

  function loop() {
    if (!drag) return;
    const { el, s } = drag;
    if (drag.peeling) {
      const dx = drag.cx - drag.sx;
      const dy = drag.cy - drag.sy;
      const dist = Math.hypot(dx, dy);
      const p = clamp(dist / PEEL, 0, 1);
      peelTo(drag, p);
      if (p >= 1) {
        drag.peeling = false;
        el.classList.remove('is-peeling');
        el.classList.add('is-lifted');
        el.style.setProperty('--peel', '0');
        el.firstElementChild.style.transform = '';
        drag.sx = drag.cx; drag.sy = drag.cy; drag.ox = s.x; drag.oy = s.y;
        drag.lx = drag.cx; drag.scroll0 = window.scrollY;
        if (navigator.vibrate) { try { navigator.vibrate(8); } catch (_) {} }
      } else {
        s.x = drag.ox + dx * 0.12;
        s.y = drag.oy + dy * 0.12;
        apply(el);
        raf = requestAnimationFrame(loop);
        return;
      }
    }
    const edge = 64;
    let sc = 0;
    if (drag.cy > window.innerHeight - edge) sc = Math.ceil((drag.cy - (window.innerHeight - edge)) / 4);
    else if (drag.cy < edge) sc = -Math.ceil((edge - drag.cy) / 4);
    if (sc) window.scrollBy(0, clamp(sc, -24, 24));
    s.x = drag.ox + (drag.cx - drag.sx);
    s.y = drag.oy + (drag.cy - drag.sy) + (window.scrollY - drag.scroll0);
    const vx = drag.cx - drag.lx;
    drag.lx = drag.cx;
    const target = reduced ? 0 : clamp(vx * 1.1, -14, 14);
    s.tilt += (target - s.tilt) * 0.25;
    apply(el);
    raf = requestAnimationFrame(loop);
  }

  const PEEL = 64;

  function peelTo(d, p) {
    const el = d.el;
    el.style.setProperty('--peel', p.toFixed(3));
    if (el.hasAttribute('data-curl')) el.style.setProperty('--curl', (p * 46).toFixed(1) + 'px');
    const vx = d.gx - d.ax;
    const vy = d.gy - d.ay;
    let axx = vy, axy = -vx;
    const len = Math.hypot(axx, axy) || 1;
    axx /= len; axy /= len;
    let ang = p * 42;
    const probe = new DOMMatrix().rotateAxisAngle(axx, axy, 0, ang).transformPoint({ x: vx, y: vy, z: 0 });
    if (probe.z < 0) ang = -ang;
    el.firstElementChild.style.transform = `perspective(620px) rotate3d(${axx.toFixed(3)}, ${axy.toFixed(3)}, 0, ${ang.toFixed(1)}deg)`;
  }

  function onDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const el = e.currentTarget;
    const s = state.get(el);
    el.setPointerCapture(e.pointerId);
    drag = {
      el, s, id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: s.x, oy: s.y,
      lx: e.clientX, cx: e.clientX, cy: e.clientY, scroll0: window.scrollY,
    };
    el.classList.remove('is-returning', 'is-settling', 'is-unpeeling');
    const rect = el.getBoundingClientRect();
    const nx = clamp((e.clientX - rect.left) / rect.width, 0, 1);
    const ny = clamp((e.clientY - rect.top) / rect.height, 0, 1);
    /* grab point pushed toward the nearest corner, anchor on the far side */
    const gx = nx < 0.5 ? 0 : 1;
    const gy = ny < 0.5 ? 0 : 1;
    drag.peeling = true;
    drag.gx = gx * rect.width; drag.gy = gy * rect.height;
    drag.ax = (1 - gx) * rect.width; drag.ay = (1 - gy) * rect.height;
    el.firstElementChild.style.transformOrigin = `${drag.ax}px ${drag.ay}px`;
    el.classList.add('is-peeling');
    el.style.zIndex = String(++z);
    e.preventDefault();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(loop);
  }

  function onMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    drag.cx = clamp(e.clientX, 6, window.innerWidth - 6);
    drag.cy = clamp(e.clientY, 0, window.innerHeight);
  }

  function onUp(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const { el, s } = drag;
    const d0 = drag;
    drag = null;
    cancelAnimationFrame(raf);
    s.tilt = 0;
    if (d0.peeling) {
      el.classList.add('is-unpeeling');
      el.classList.remove('is-peeling');
      el.style.setProperty('--peel', '0');
      el.style.removeProperty('--curl');
      el.firstElementChild.style.transform = '';
      window.setTimeout(() => el.classList.remove('is-unpeeling'), 420);
      s.x = d0.ox; s.y = d0.oy;
      apply(el);
      return;
    }
    settle(el);
    el.classList.remove('is-lifted');
    el.style.removeProperty('--curl');
    apply(el);
  }

  els.forEach((el) => {
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    el.addEventListener('dragstart', (e) => e.preventDefault());

    el.addEventListener('keydown', (e) => {
      const s = state.get(el);
      const step = e.shiftKey ? 40 : 10;
      let handled = true;
      switch (e.key) {
        case 'ArrowLeft': s.x -= step; break;
        case 'ArrowRight': s.x += step; break;
        case 'ArrowUp': s.y -= step; break;
        case 'ArrowDown': s.y += step; break;
        case '[': s.r -= 8; break;
        case ']': s.r += 8; break;
        case 'Escape': s.x = 0; s.y = 0; s.r = s.r0; el.classList.add('is-returning'); break;
        case 'Enter':
        case ' ': el.classList.toggle('is-lifted'); break;
        default: handled = false;
      }
      if (handled) {
        e.preventDefault();
        el.style.zIndex = String(++z);
        settle(el);
        apply(el);
      }
    });
    el.addEventListener('blur', () => el.classList.remove('is-lifted'));
  });

  // wheel turns the sticker that is in the hand
  window.addEventListener('wheel', (e) => {
    if (!drag) return;
    e.preventDefault();
    drag.s.r += e.deltaY * 0.08;
  }, { passive: false });

  const reset = document.getElementById('stkReset');
  if (reset) {
    reset.addEventListener('click', () => {
      els.forEach((el, i) => {
        const s = state.get(el);
        s.x = 0; s.y = 0; s.r = s.r0; s.tilt = 0;
        if (!reduced) el.style.transitionDelay = `${i * 40}ms`;
        el.classList.add('is-returning');
        apply(el);
        window.setTimeout(() => {
          el.classList.remove('is-returning');
          el.style.transitionDelay = '';
        }, 900 + i * 40);
      });
    });
  }

  /* ---------- slap-on entrance ---------- */
  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      io.unobserve(entry.target);
    });
  }, { threshold: 0.3 });
  els.forEach((el) => io.observe(el));
})();
