/* =========================================================
   Portfolio interactions. No dependencies.
   Everything here only enhances the page. With JS off,
   content stays visible and links still jump to chapters.
   ========================================================= */
(() => {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hasIO = 'IntersectionObserver' in window;

  /* ---------- 1. Year stamps ---------- */
  const year = String(new Date().getFullYear());
  document.querySelectorAll('.js-year').forEach(el => (el.textContent = year));

  /* ---------- 2. Hero entrance ---------- */
  requestAnimationFrame(() => document.body.classList.add('is-loaded'));

  /* ---------- 3. Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll('.reveal, .project');
  if (!hasIO || reduceMotion.matches) {
    revealEls.forEach(el => el.classList.add('is-in'));
  } else {
    const revealIO = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); revealIO.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach(el => revealIO.observe(el));
  }

  /* ---------- 4. Chapter tracking (index + header label) ---------- */
  const chapters = [...document.querySelectorAll('.chapter')];
  const indexLinks = [...document.querySelectorAll('.chapters a')];
  const numEl = document.querySelector('.js-current-num');
  const labelEl = document.querySelector('.js-current-label');

  const setActive = id => {
    const i = chapters.findIndex(c => c.id === id);
    if (i < 0) return;
    indexLinks.forEach(a => {
      if (a.dataset.chapter === id) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    numEl.textContent = String(i + 1).padStart(2, '0');
    labelEl.textContent = chapters[i].dataset.label;
  };

  /* ---------- 5. Scroll-driven bits (one rAF loop) ---------- */
  const steps = document.querySelector('.steps');
  const stepItems = steps ? [...steps.children] : [];
  let ticking = false;

  const onScroll = () => {
    const y = window.scrollY;
    const vh = window.innerHeight;
    const max = root.scrollHeight - vh;
    root.style.setProperty('--progress', max > 0 ? (y / max).toFixed(4) : 0);

    // Active chapter: the last one whose top has passed 45% of the viewport
    let current = chapters[0].id;
    for (const c of chapters) if (c.getBoundingClientRect().top <= vh * 0.45) current = c.id;
    if (y >= max - 2) current = chapters[chapters.length - 1].id;
    setActive(current);

    // Process line fills as the steps cross the viewport
    if (steps && !reduceMotion.matches) {
      const r = steps.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.6)));
      steps.style.setProperty('--p', p.toFixed(3));
      stepItems.forEach((s, i) => s.classList.toggle('is-reached', p >= i / stepItems.length + 0.02));
    }
    ticking = false;
  };
  if (steps && reduceMotion.matches) stepItems.forEach(s => s.classList.add('is-reached'));

  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });

  /* ---------- 6. Hero dimension label (measures the name) ---------- */
  const name = document.querySelector('.hero__name');
  const dimLabel = document.querySelector('.js-dim');
  const measure = () => {
    if (name && dimLabel) {
      const w = Math.round(name.scrollWidth);
      dimLabel.textContent = w.toLocaleString('en-US').replace(/,/g, ' ');
    }
  };
  window.addEventListener('resize', () => { measure(); onScroll(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  measure();
  onScroll();

  /* ---------- 7. Toolkit: filter + hover highlight ---------- */
  const eco = document.querySelector('.eco');
  if (eco) {
    const buttons = [...eco.querySelectorAll('.filter__btn')];
    const groups = [...eco.querySelectorAll('.group')];
    let pinned = 'all';

    const show = key => { eco.dataset.active = key; };
    const pin = key => {
      pinned = key;
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === key)));
      show(key);
    };

    buttons.forEach(b => b.addEventListener('click', () => pin(b.dataset.filter)));

    // Hover/focus previews a group only when nothing is pinned
    groups.forEach(g => {
      const enter = () => { if (pinned === 'all') show(g.dataset.group); };
      const leave = () => show(pinned);
      g.addEventListener('mouseenter', enter);
      g.addEventListener('mouseleave', leave);
      g.addEventListener('focus', enter);
      g.addEventListener('blur', leave);
    });
    show('all');
  }

  /* ---------- 8. Back to top ---------- */
  const toTop = document.querySelector('.js-to-top');
  if (toTop) {
    toTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      // Move keyboard focus to the start so screen-reader and keyboard users aren't stranded
      document.getElementById('hero-title').focus({ preventScroll: true });
    });
  }
})();
