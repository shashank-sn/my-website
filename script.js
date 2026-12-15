// Scroll progress bar
const progressBar = document.getElementById('scrollProgress');
const updateProgress = () => {
  if (!progressBar) return;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
  progressBar.style.transform = `scaleX(${ratio})`;
};
window.addEventListener('scroll', updateProgress, { passive: true });
updateProgress();

// Reactive reduced-motion query helper
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const isReducedMotion = () => reducedMotionQuery.matches;

const restartAnimationClass = (el, cls) => {
  if (!el) return;
  el.classList.remove(cls);
  requestAnimationFrame(() => {
    requestAnimationFrame(() => el.classList.add(cls));
  });
};

// Smooth custom anchor & skip-link scrolling with keyboard focus transfer
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    const id = anchor.getAttribute('href');
    if (!id || id === '#') return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    target.focus({ preventScroll: true });

    if (isReducedMotion()) {
      target.scrollIntoView();
      return;
    }

    const startY = window.scrollY;
    const endY = target.getBoundingClientRect().top + startY - 28;
    const duration = 620;
    let startTime = null;
    const step = (ts) => {
      if (!startTime) startTime = ts;
      const t = Math.min(1, (ts - startTime) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      window.scrollTo(0, startY + (endY - startY) * ease);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
});

// Player-specific inline micro-animations on hover, focus, or tap
const playerSvgs = {
  curry:
    '<svg class="fx-arc" width="22" height="22" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" fill="#ea580c" stroke="#fed7aa" stroke-width="1.6"/><path d="M3.5 12h17M12 3v18" stroke="#431407" stroke-width="1.4"/></svg>',
  warriors:
    '<svg class="fx-ring" width="26" height="26" viewBox="0 0 28 28" fill="none"><circle cx="14" cy="14" r="10" stroke="#facc15" stroke-width="2"/><circle cx="14" cy="14" r="5" stroke="#38bdf8" stroke-width="1.8"/></svg>',
  sachin:
    '<svg class="fx-drive" width="28" height="28" viewBox="0 0 36 36" fill="none"><path d="M22 6L28 12L15.5 24.5L9.5 18.5L22 6Z" fill="#f5d0a9" stroke="#fb923c" stroke-width="1.5" stroke-linejoin="round"/><path d="M11.5 22.5L7 27" stroke="#f5f5f5" stroke-width="2.4" stroke-linecap="round"/><circle cx="25" cy="24" r="5" fill="#dc2626" stroke="#fecaca" stroke-width="1.4"/></svg>',
  rohit:
    '<svg class="fx-swing" width="28" height="28" viewBox="0 0 36 36" fill="none"><path d="M22 6L28 12L15.5 24.5L9.5 18.5L22 6Z" fill="#f5d0a9" stroke="#34d399" stroke-width="1.6" stroke-linejoin="round"/><path d="M11.5 22.5L7 27" stroke="#f5f5f5" stroke-width="2.4" stroke-linecap="round"/><circle cx="26" cy="10" r="4.5" fill="#dc2626" stroke="#fecaca" stroke-width="1.3"/></svg>',
  biriyani:
    '<svg class="fx-arc" width="26" height="26" viewBox="0 0 36 36" fill="none"><path d="M13 10C13 8 15 7.5 14.5 5.5M19 9.5C19 7.5 21 7 20.5 5M24 10C24 8 26 7.5 25.5 5.5" stroke="#fde68a" stroke-width="1.6" stroke-linecap="round"/><path d="M7 16H29C29 24 25 29.5 18 29.5C11 29.5 7 24 7 16Z" fill="#c2571a" stroke="#fdba74" stroke-width="1.7"/><path d="M9 16C11.5 12.5 24.5 12.5 27 16" fill="#facc15"/><path d="M5.5 16H30.5" stroke="#fed7aa" stroke-width="2" stroke-linecap="round"/></svg>',
  chicken:
    '<svg class="fx-swing" width="26" height="26" viewBox="0 0 36 36" fill="none"><path d="M13 22L8 27" stroke="#fef3c7" stroke-width="3" stroke-linecap="round"/><circle cx="7" cy="25.5" r="2.1" fill="#fef3c7"/><circle cx="9.5" cy="28" r="2.1" fill="#fef3c7"/><path d="M12 23C9.5 20.5 11.5 14 17 10C21.5 6.8 27 7 29.5 10.5C32 14 29 20.5 24.5 23C20.5 25.2 14.5 25.5 12 23Z" fill="#ea580c" stroke="#fed7aa" stroke-width="1.7"/></svg>',
};

const triggerPlayerFx = (el) => {
  if (isReducedMotion()) return;
  const kind = el.dataset.player;
  const markup = playerSvgs[kind];
  if (!markup) return;
  const existing = el.querySelector('.player-fx');
  if (existing) existing.remove();
  const holder = document.createElement('span');
  holder.className = 'player-fx';
  holder.setAttribute('aria-hidden', 'true');
  holder.innerHTML = markup;
  el.appendChild(holder);
  setTimeout(() => holder.remove(), 780);
};

document.querySelectorAll('.player-mark').forEach((el) => {
  el.addEventListener('mouseenter', () => triggerPlayerFx(el));
  el.addEventListener('focusin', () => triggerPlayerFx(el));
  el.addEventListener('click', () => triggerPlayerFx(el));
});

// Expandable notes in "from the stupid corner"
document.querySelectorAll('.note-trigger').forEach((btn) => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.note-item');
    const open = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!open));
    item.dataset.open = String(!open);
  });
});

// Top-left interactive wax monogram & staggered letter wave
const brandToy = document.getElementById('brandToy');
const brandLetters = document.querySelectorAll('#brandLetters span');
const brandWhisper = document.getElementById('brandWhisper');
const burstLayer = document.getElementById('burstLayer');
const brandSvgs = document.querySelectorAll('.brand-svg');

brandLetters.forEach((ch, idx) => {
  ch.style.transitionDelay = `${idx * 18}ms`;
  ch.style.animationDelay = `${idx * 28}ms`;
});

const brandModes = [
  { cls: 'state-stamp', whisper: 'oh, hi there', color: '#fb923c' },
  { cls: 'state-letter', whisper: 'sealed with care', color: '#38bdf8' },
  { cls: 'state-hoop', whisper: 'splash! #30', color: '#fb923c' },
  { cls: 'state-cricket', whisper: 'sweet timing #45', color: '#ff6b5b' },
  { cls: 'state-biriyani', whisper: 'dindigul biriyani', color: '#facc15' },
  { cls: 'state-chicken', whisper: 'extra crispy', color: '#fb923c' },
];
const burstColors = ['#ff6b5b', '#34d399', '#38bdf8', '#fb923c', '#facc15'];
let brandModeIdx = 0;
let whisperTimer = null;
let burstTimer = null;
let letterColorTimer = null;

const spawnBurst = () => {
  if (!burstLayer || isReducedMotion()) return;
  clearTimeout(burstTimer);
  burstLayer.innerHTML = '';
  for (let i = 0; i < 10; i++) {
    const dot = document.createElement('span');
    dot.className = 'burst-dot';
    const angle = (Math.PI * 2 * i) / 10 + (Math.random() * 0.35 - 0.17);
    const dist = 24 + Math.random() * 22;
    const size = 4 + Math.random() * 4;
    dot.style.width = `${size}px`;
    dot.style.height = `${size}px`;
    dot.style.background = burstColors[i % burstColors.length];
    dot.style.setProperty('--dx', `${Math.round(Math.cos(angle) * dist)}px`);
    dot.style.setProperty('--dy', `${Math.round(Math.sin(angle) * dist)}px`);
    burstLayer.appendChild(dot);
  }
  burstTimer = setTimeout(() => {
    if (burstLayer) burstLayer.innerHTML = '';
  }, 680);
};

brandLetters[brandLetters.length - 1]?.addEventListener('animationend', () => {
  brandToy?.classList.remove('bouncing');
});

brandToy?.addEventListener('click', () => {
  brandModeIdx = (brandModeIdx + 1) % brandModes.length;
  const mode = brandModes[brandModeIdx];

  brandSvgs.forEach((svg) => {
    svg.classList.toggle('active', svg.classList.contains(mode.cls));
  });

  if (!isReducedMotion()) {
    restartAnimationClass(brandToy, 'bouncing');
    clearTimeout(letterColorTimer);
    brandLetters.forEach((ch, idx) => {
      ch.style.color = idx % 2 === 0 ? mode.color : '';
    });
    letterColorTimer = setTimeout(() => {
      brandLetters.forEach((ch) => {
        ch.style.color = '';
      });
    }, 520);
  }

  if (brandWhisper) {
    brandWhisper.textContent = mode.whisper;
    brandWhisper.style.color = mode.color;
    brandWhisper.classList.add('visible');
    clearTimeout(whisperTimer);
    whisperTimer = setTimeout(() => {
      brandWhisper.classList.remove('visible');
    }, 1700);
  }

  spawnBurst();
});

// Keep inline peek popovers strictly inside viewport bounds on every screen size
const clampPeekOffset = (el) => {
  el.style.setProperty('--peek-shift', '0px');
  const r = el.getBoundingClientRect();
  const maxHalf = Math.min(130, (window.innerWidth - 32) / 2);
  const center = r.left + r.width / 2;
  const minCenter = 16 + maxHalf;
  const maxCenter = window.innerWidth - 16 - maxHalf;
  let shift = 0;
  if (center < minCenter) shift = minCenter - center;
  else if (center > maxCenter) shift = maxCenter - center;
  el.style.setProperty('--peek-shift', `${Math.round(shift)}px`);
};

document.querySelectorAll('.has-peek').forEach((el) => {
  el.addEventListener('pointerenter', () => clampPeekOffset(el));
  el.addEventListener('focusin', () => clampPeekOffset(el));
});

// Tap/click support for non-link peek buttons
const closeAllPeekButtons = () => {
  document.querySelectorAll('button.has-peek').forEach((el) => {
    el.removeAttribute('data-open');
    el.setAttribute('aria-expanded', 'false');
  });
};

document.querySelectorAll('button.has-peek').forEach((el) => {
  el.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = el.getAttribute('data-open') === 'true';
    closeAllPeekButtons();
    if (!isOpen) {
      clampPeekOffset(el);
      el.setAttribute('data-open', 'true');
      el.setAttribute('aria-expanded', 'true');
    }
  });
});

// Staggered section and item reveals
const revealSelectors = [
  '.salutation',
  '.prose-block h2',
  '.prose-block > p',
  '.note-item',
  '.closing-line',
  '.signature-wrap',
  '.postscript',
];

const revealEls = document.querySelectorAll(revealSelectors.join(','));

if ('IntersectionObserver' in window && !isReducedMotion()) {
  const observer = new IntersectionObserver(
    (entries) => {
      let delay = 0;
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.transitionDelay = `${Math.min(delay, 240)}ms`;
          entry.target.classList.add('in');
          delay += 55;
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.02, rootMargin: '0px 0px 90px 0px' }
  );

  revealEls.forEach((el) => {
    el.classList.add('reveal-item');
    observer.observe(el);
  });
}

// Hero squircle portrait toggle, playful "well" wave, & waving hand greeting
const heroSalutation = document.getElementById('heroSalutation');
const heroPortrait = document.getElementById('heroPortrait');
const heroGreeting = document.querySelector('#heroSalutation .greeting');
const wellLetters = document.querySelectorAll('#greetingWellLine span.well-ch, #greetingWellLine span.well-extra');
const waveBadge = document.getElementById('waveBadge');
const waveBubble = document.getElementById('waveBubble');
let wellColorTimer = null;

wellLetters.forEach((ch, idx) => {
  ch.style.transitionDelay = `${idx * 16}ms`;
  ch.style.animationDelay = `${idx * 24}ms`;
});

const triggerWellWave = () => {
  if (!heroGreeting || isReducedMotion()) return;
  restartAnimationClass(heroGreeting, 'well-bouncing');

  wellLetters.forEach((ch, idx) => {
    ch.style.color = burstColors[idx % burstColors.length];
  });
  clearTimeout(wellColorTimer);
  wellColorTimer = setTimeout(() => {
    wellLetters.forEach((ch) => {
      ch.style.color = '';
    });
    heroGreeting.classList.remove('well-bouncing');
  }, 620);
};

heroPortrait?.addEventListener('mouseenter', triggerWellWave);

heroPortrait?.addEventListener('click', (e) => {
  e.stopPropagation();
  const opened = heroSalutation?.classList.toggle('is-parted') ?? false;
  heroPortrait.setAttribute('aria-expanded', String(opened));
  if (opened) triggerWellWave();
});

const triggerWave = (toggleOpen = false) => {
  if (!waveBadge) return;
  if (!isReducedMotion()) {
    restartAnimationClass(waveBadge, 'waving');
  }
  if (waveBubble) waveBubble.textContent = 'hi there';
  if (toggleOpen) {
    const opened = waveBadge.classList.toggle('is-open');
    waveBadge.setAttribute('aria-expanded', String(opened));
  }
};

waveBadge?.querySelector('.wave-hand')?.addEventListener('animationend', () => {
  waveBadge.classList.remove('waving');
});

waveBadge?.addEventListener('mouseenter', () => {
  triggerWave(false);
});

waveBadge?.addEventListener('click', (e) => {
  e.stopPropagation();
  triggerWave(true);
});

const closeFloatingStates = () => {
  closeAllPeekButtons();
  heroSalutation?.classList.remove('is-parted');
  heroPortrait?.setAttribute('aria-expanded', 'false');
  waveBadge?.classList.remove('is-open');
  waveBadge?.setAttribute('aria-expanded', 'false');
};

document.addEventListener('click', (e) => {
  closeAllPeekButtons();
  if (heroSalutation && !heroSalutation.contains(e.target)) {
    heroSalutation.classList.remove('is-parted');
    heroPortrait?.setAttribute('aria-expanded', 'false');
    waveBadge?.classList.remove('is-open');
    waveBadge?.setAttribute('aria-expanded', 'false');
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeFloatingStates();
  }
});

if (!isReducedMotion()) {
  setTimeout(() => triggerWave(false), 550);
}

// Handwritten signature stroke-by-stroke write animation with fountain pen follower
const signatureWrap = document.getElementById('signatureWrap');
const signatureBtn = document.getElementById('signatureBtn');
const sigMaskPath = document.getElementById('sigMaskPath');
const signaturePen = document.getElementById('signaturePen');

if (sigMaskPath && signatureWrap) {
  const totalLen = sigMaskPath.getTotalLength();
  let sigAnimId = null;

  const setComplete = () => {
    if (sigAnimId) {
      cancelAnimationFrame(sigAnimId);
      sigAnimId = null;
    }
    sigMaskPath.style.strokeDasharray = `${totalLen}`;
    sigMaskPath.style.strokeDashoffset = '0';
    if (signaturePen) signaturePen.classList.remove('writing');
  };

  const playSignatureWrite = () => {
    if (isReducedMotion()) {
      setComplete();
      return;
    }
    if (sigAnimId) cancelAnimationFrame(sigAnimId);

    sigMaskPath.style.strokeDasharray = `${totalLen}`;
    sigMaskPath.style.strokeDashoffset = `${totalLen}`;

    const duration = 1950;
    const start = performance.now();
    if (signaturePen) signaturePen.classList.add('writing');

    const step = (now) => {
      const elapsed = now - start;
      const rawT = Math.min(1, elapsed / duration);
      const t = rawT < 0.85
        ? (rawT / 0.85) * 0.85
        : 0.85 + 0.15 * (1 - Math.pow(1 - (rawT - 0.85) / 0.15, 2));

      const drawnLen = Math.min(totalLen, t * totalLen);
      sigMaskPath.style.strokeDashoffset = `${Math.max(0, totalLen - drawnLen)}`;

      if (signaturePen && signatureBtn) {
        const pt = sigMaskPath.getPointAtLength(drawnLen);
        const svgEl = signatureBtn.querySelector('.signature-svg');
        const rect = svgEl ? svgEl.getBoundingClientRect() : { width: 220, height: 68 };
        const px = (pt.x / 520) * rect.width;
        const py = (pt.y / 161) * rect.height;
        const tilt = Math.sin(rawT * Math.PI * 10) * 6;
        signaturePen.style.transform = `translate(${(px - 3).toFixed(1)}px, ${(py - 25).toFixed(1)}px) rotate(${tilt.toFixed(1)}deg)`;
      }

      if (rawT < 1) {
        sigAnimId = requestAnimationFrame(step);
      } else {
        setComplete();
      }
    };

    sigAnimId = requestAnimationFrame(step);
  };

  if (isReducedMotion()) {
    setComplete();
  } else if ('IntersectionObserver' in window) {
    sigMaskPath.style.strokeDasharray = `${totalLen}`;
    sigMaskPath.style.strokeDashoffset = `${totalLen}`;
    const sigObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          sigObserver.disconnect();
          setTimeout(playSignatureWrite, 180);
        }
      },
      { threshold: 0.25 }
    );
    sigObserver.observe(signatureWrap);
  } else {
    setComplete();
  }

  reducedMotionQuery.addEventListener?.('change', () => {
    if (isReducedMotion()) setComplete();
  });

  signatureBtn?.addEventListener('click', playSignatureWrite);
}
