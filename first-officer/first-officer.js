(() => {
  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const hero = document.getElementById('foHero');
  const path = document.getElementById('foPath');
  const trail = document.getElementById('foTrail');
  const plane = document.getElementById('foPlane');
  let replay = null;

  const length = path ? path.getTotalLength() : 0;

  // park the plane at the end of the route: this is also the static state
  function place(t) {
    if (!path || !plane || !trail) return;
    const p = path.getPointAtLength(length * t);
    const q = path.getPointAtLength(Math.min(length, length * t + 1));
    const back = path.getPointAtLength(Math.max(0, length * t - 1));
    const angle = (Math.atan2(q.y - back.y, q.x - back.x) * 180) / Math.PI;
    plane.setAttribute('transform', `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) rotate(${angle.toFixed(2)})`);
    trail.style.strokeDasharray = String(length);
    trail.style.strokeDashoffset = String(length * (1 - t));
  }

  place(1);

  if (reduced) return;

  root.classList.add('fo-anim');

  // split the title into letters so they can rise one by one
  const title = document.getElementById('foTitle');
  if (title) {
    const text = title.textContent;
    title.setAttribute('aria-label', text);
    const wrap = document.createElement('span');
    wrap.setAttribute('aria-hidden', 'true');
    [...text].forEach((ch, i) => {
      const s = document.createElement('span');
      s.className = 'fo-letter';
      s.style.setProperty('--i', String(i));
      s.textContent = ch === ' ' ? '\u00a0' : ch;
      wrap.appendChild(s);
    });
    title.textContent = '';
    title.appendChild(wrap);
  }

  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  let frame = 0;

  function fly() {
    if (!hero) return;
    cancelAnimationFrame(frame);
    hero.classList.remove('is-landed', 'is-flying');
    void hero.offsetWidth;
    hero.classList.add('is-flying');
    place(0);
    const duration = 3600;
    const delay = 250;
    const start = performance.now() + delay;
    const step = (now) => {
      const raw = Math.min(1, Math.max(0, (now - start) / duration));
      place(ease(raw));
      if (raw < 1) {
        frame = requestAnimationFrame(step);
      } else {
        hero.classList.add('is-landed');
      }
    };
    frame = requestAnimationFrame(step);
  }

  const top = hero && hero.querySelector('.fo-hero-text');
  if (top) {
    replay = document.createElement('button');
    replay.type = 'button';
    replay.className = 'fo-replay';
    replay.textContent = 'fly it again';
    replay.setAttribute('aria-label', 'replay the flight animation');
    top.appendChild(replay);
    replay.addEventListener('click', fly);
  }

  fly();

  // plane that rides the reading-progress bar
  const fly2 = document.getElementById('foFly');
  if (fly2) {
    const sync = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      const x = ratio * (window.innerWidth - 22);
      fly2.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
    };
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    sync();
  }

  // scroll reveal and dial animations
  const targets = document.querySelectorAll('.fo-reveal');
  const counters = document.querySelectorAll('[data-count]');

  function count(el) {
    const end = Number(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const t0 = performance.now();
    const tick = (now) => {
      const k = Math.min(1, (now - t0) / 1300);
      const eased = 1 - Math.pow(1 - k, 3);
      el.textContent = `${Math.round(end * eased)}${suffix}`;
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  if (!('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('in'));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        entry.target.querySelectorAll('[data-count]').forEach(count);
        io.unobserve(entry.target);
      });
    },
    { threshold: 0.18, rootMargin: '0px 0px -6% 0px' }
  );

  counters.forEach((el) => {
    el.textContent = `0${el.dataset.suffix || ''}`;
  });
  targets.forEach((el) => io.observe(el));
})();
