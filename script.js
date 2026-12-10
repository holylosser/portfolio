/* =========================================================
   Haroon Shahid — interactions. Zero dependencies.

   These are plain-JavaScript versions of effects from
   React Bits (reactbits.dev):
   Loader · SplitText · DecryptedText · RotatingText ·
   TextPressure · DotGrid · ScrollVelocity · SpotlightCard ·
   CircularText · CountUp · FlowingMenu · ScrollReveal ·
   ShinyText (CSS) · Magnet · TargetCursor · ClickSpark · Noise (CSS)

   Everything only enhances the page: with JS off or reduced
   motion on, all content is visible and usable.
   ========================================================= */
(() => {
  const root = document.documentElement;
  const body = document.body;
  const REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasIO = 'IntersectionObserver' in window;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------------------------------------------------------
     0. Shared pointer state (one listener feeds every effect)
     --------------------------------------------------------- */
  const pointer = { x: -9999, y: -9999, active: false };
  window.addEventListener('pointermove', e => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true; }, { passive: true });
  window.addEventListener('touchmove', e => { const t = e.touches[0]; if (t) { pointer.x = t.clientX; pointer.y = t.clientY; pointer.active = true; } }, { passive: true });
  document.addEventListener('pointerleave', () => { pointer.active = false; pointer.x = pointer.y = -9999; });

  /* ---------------------------------------------------------
     1. Year stamps
     --------------------------------------------------------- */
  const year = String(new Date().getFullYear());
  $$('.js-year').forEach(el => (el.textContent = year));

  /* ---------------------------------------------------------
     2. DecryptedText: scrambles to the final string
     --------------------------------------------------------- */
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/#%&*+=';
  function decrypt(el, dur = 750) {
    const final = el.dataset.final || (el.dataset.final = el.textContent);
    if (REDUCE) { el.textContent = final; return; }
    const start = performance.now();
    const step = now => {
      const p = clamp((now - start) / dur);
      const shown = Math.floor(p * final.length);
      let s = final.slice(0, shown);
      for (let i = shown; i < final.length; i++) s += final[i] === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      el.textContent = s;
      if (p < 1) requestAnimationFrame(step); else el.textContent = final;
    };
    requestAnimationFrame(step);
  }

  /* ---------------------------------------------------------
     3. Loader: terminal-style intro, ~1.6s, then wipes up
     --------------------------------------------------------- */
  const startHero = () => body.classList.add('is-loaded');
  if (REDUCE) {
    startHero();
  } else {
    const loader = document.createElement('div');
    loader.className = 'loader';
    loader.setAttribute('aria-hidden', 'true');
    loader.innerHTML = `
      <div class="loader__inner">
        <p class="loader__cmd mono"><b>haroon@portfolio</b>:~$ npm run build</p>
        <p class="loader__name">Haroon Shahid</p>
        <div class="loader__bar"><span class="loader__fill"></span></div>
        <div class="loader__foot mono"><span class="loader__status">compiling toolkit…</span><span class="loader__count">000</span></div>
      </div>`;
    body.appendChild(loader);
    root.style.overflow = 'hidden';
    const nameEl = $('.loader__name', loader);
    const countEl = $('.loader__count', loader);
    const statusEl = $('.loader__status', loader);
    const states = ['compiling toolkit…', 'linking skills…', 'optimizing motion…', 'ready.'];
    decrypt(nameEl, 1100);
    const t0 = performance.now(), DUR = 1600;
    let finished = false;
    const finish = () => {
      if (finished) return; finished = true;
      loader.classList.add('is-done');
      root.style.overflow = '';
      startHero();
      setTimeout(() => loader.remove(), 1100);
    };
    const tick = now => {
      const p = clamp((now - t0) / DUR);
      const e = 1 - Math.pow(1 - p, 3);
      countEl.textContent = String(Math.round(e * 100)).padStart(3, '0');
      loader.style.setProperty('--lp', e.toFixed(3));
      statusEl.textContent = states[Math.min(states.length - 1, Math.floor(p * states.length))];
      if (p < 1) requestAnimationFrame(tick); else setTimeout(finish, 220);
    };
    requestAnimationFrame(tick);
    loader.addEventListener('click', finish);
    window.addEventListener('keydown', finish, { once: true });
    setTimeout(finish, 3500); // safety net
  }

  /* ---------------------------------------------------------
     4. SplitText: headings → words → chars (screen readers get the plain text)
     --------------------------------------------------------- */
  $$('.split').forEach(h => {
    const plain = h.textContent.replace(/\s+/g, ' ').trim();
    let i = 0;
    const build = (node, out) => {
      node.childNodes.forEach(n => {
        if (n.nodeType === 3) {
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { out.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'w';
            [...part].forEach(ch => {
              const c = document.createElement('span'); c.className = 'c';
              c.textContent = ch; c.style.setProperty('--i', i++);
              w.appendChild(c);
            });
            out.appendChild(w);
          });
        } else if (n.nodeName === 'BR') {
          out.appendChild(document.createElement('br'));
        } else if (n.classList && n.classList.contains('no-split')) {
          out.appendChild(n.cloneNode(true));
        } else {
          const clone = n.cloneNode(false); build(n, clone); out.appendChild(clone);
        }
      });
    };
    const visual = document.createElement('span');
    visual.setAttribute('aria-hidden', 'true');
    build(h, visual);
    const sr = document.createElement('span'); sr.className = 'sr-only'; sr.textContent = plain;
    h.replaceChildren(sr, visual);
  });

  /* ---------------------------------------------------------
     5. Hero name: split into chars for TextPressure
     --------------------------------------------------------- */
  let ci = 0;
  $$('.hero .pt').forEach(pt => {
    const text = pt.textContent; pt.textContent = '';
    [...text].forEach(ch => {
      const s = document.createElement('span'); s.className = 'pt-ch';
      s.textContent = ch; s.style.setProperty('--i', ci++);
      pt.appendChild(s);
    });
  });
  const heroChars = $$('.pt-ch');
  const heroName = $('.hero__name');
  const heroInners = $$('.hero__inner');

  // Fit the name to the container width
  const fitHero = () => {
    if (!heroName) return;
    const avail = heroName.clientWidth - 8;
    heroName.style.fontSize = '100px';
    const widest = Math.max(...heroInners.map(n => n.scrollWidth));
    const size = clamp((100 * avail * 0.9) / widest, 40, 340);
    heroName.style.fontSize = size + 'px';
    const dim = $('.js-dim');
    if (dim) dim.textContent = Math.round(Math.max(...heroInners.map(n => n.scrollWidth))).toLocaleString('en-US').replace(/,/g, ' ');
  };

  /* ---------------------------------------------------------
     6. RotatingText
     --------------------------------------------------------- */
  const rot = $('.rot');
  if (rot) {
    const words = rot.dataset.words.split('|');
    const make = word => {
      const w = document.createElement('span'); w.className = 'rot__word';
      [...word].forEach((c, k) => {
        const s = document.createElement('span'); s.className = 'rot__ch';
        s.textContent = c === ' ' ? ' ' : c; s.style.setProperty('--k', k);
        w.appendChild(s);
      });
      return w;
    };
    let idx = 0, current = make(words[0]);
    rot.replaceChildren(current);
    const sizeTo = el => { rot.style.width = el.offsetWidth + 'px'; };
    requestAnimationFrame(() => sizeTo(current));
    if (!REDUCE) {
      setInterval(() => {
        if (document.hidden) return;
        idx = (idx + 1) % words.length;
        const next = make(words[idx]);
        next.classList.add('is-enter');
        rot.appendChild(next);
        sizeTo(next);
        current.classList.add('is-out');
        const old = current; current = next;
        requestAnimationFrame(() => requestAnimationFrame(() => next.classList.remove('is-enter')));
        setTimeout(() => old.remove(), 900);
      }, 2400);
    }
    window.addEventListener('resize', () => sizeTo(current));
  }

  /* ---------------------------------------------------------
     7. DotGrid: canvas dots that push away from the cursor; click sends a shockwave
     --------------------------------------------------------- */
  const hero = $('.hero');
  const canvas = $('.dotgrid');
  const grid = (() => {
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    const GAP = 26, R = 160;
    let dots = [], w = 0, h = 0, waves = [], visible = true;
    const build = () => {
      const r = hero.getBoundingClientRect();
      w = r.width; h = r.height;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = [];
      const ox = (w % GAP) / 2 + GAP / 2, oy = (h % GAP) / 2 + GAP / 2;
      for (let y = oy; y < h; y += GAP) for (let x = ox; x < w; x += GAP) dots.push({ x, y, dx: 0, dy: 0, vx: 0, vy: 0 });
      if (REDUCE) draw();
    };
    const draw = () => {
      const r = hero.getBoundingClientRect();
      const px = pointer.x - r.left, py = pointer.y - r.top;
      const now = performance.now();
      waves = waves.filter(v => now - v.t < 1400);
      ctx.clearRect(0, 0, w, h);
      const hot = [];
      ctx.fillStyle = 'rgba(247,245,240,0.12)';
      ctx.beginPath();
      for (const d of dots) {
        let tx = 0, ty = 0, near = 0;
        if (!REDUCE) {
          const ddx = d.x - px, ddy = d.y - py, dist = Math.hypot(ddx, ddy);
          if (dist < R) { near = 1 - dist / R; const f = near * near * 16; tx = (ddx / (dist || 1)) * f; ty = (ddy / (dist || 1)) * f; }
          for (const v of waves) {
            const age = (now - v.t) / 1400, rad = age * 900;
            const dw = Math.hypot(d.x - v.x, d.y - v.y), band = Math.abs(dw - rad);
            if (band < 50) { const k = (1 - band / 50) * (1 - age); tx += ((d.x - v.x) / (dw || 1)) * k * 26; ty += ((d.y - v.y) / (dw || 1)) * k * 26; near = Math.max(near, k); }
          }
          d.vx += (tx - d.dx) * 0.12; d.vy += (ty - d.dy) * 0.12;
          d.vx *= 0.8; d.vy *= 0.8;
          d.dx += d.vx; d.dy += d.vy;
        }
        if (near > 0.04) hot.push([d.x + d.dx, d.y + d.dy, near]);
        else ctx.rect(d.x + d.dx - 1, d.y + d.dy - 1, 2, 2);
      }
      ctx.fill();
      for (const [x, y, n] of hot) {
        const s = 2 + n * 2.6;
        ctx.fillStyle = `rgba(157,198,216,${0.25 + n * 0.75})`;
        ctx.fillRect(x - s / 2, y - s / 2, s, s);
      }
    };
    const loop = () => { if (visible) draw(); requestAnimationFrame(loop); };
    build();
    if (!REDUCE) {
      requestAnimationFrame(loop);
      hero.addEventListener('pointerdown', e => {
        const r = hero.getBoundingClientRect();
        waves.push({ x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() });
      });
      if (hasIO) new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(hero);
    }
    return { build };
  })();

  /* ---------------------------------------------------------
     8. TextPressure: letters near the cursor go light and wide
     --------------------------------------------------------- */
  if (!REDUCE && heroChars.length) {
    const state = heroChars.map(() => ({ wg: 900, wd: 100 }));
    let heroVisible = true;
    if (hasIO) new IntersectionObserver(([e]) => (heroVisible = e.isIntersecting)).observe(hero);
    const press = () => {
      if (heroVisible) {
        const size = parseFloat(heroName.style.fontSize) || 160;
        const R = size * 1.9;
        const rects = heroChars.map(c => c.getBoundingClientRect()); // read all, then write
        heroChars.forEach((c, i) => {
          const r = rects[i];
          const d = Math.hypot(pointer.x - (r.left + r.width / 2), pointer.y - (r.top + r.height / 2));
          const t = pointer.active ? Math.pow(clamp(1 - d / R), 1.6) : 0;
          const s = state[i];
          s.wg = lerp(s.wg, 900 - 760 * t, 0.14);
          s.wd = lerp(s.wd, 100 + 25 * t, 0.14);
          c.style.fontVariationSettings = `"wght" ${s.wg.toFixed(0)}, "wdth" ${s.wd.toFixed(1)}`;
        });
      }
      requestAnimationFrame(press);
    };
    requestAnimationFrame(press);
  }

  /* ---------------------------------------------------------
     9. ScrollVelocity: marquee speed follows scroll speed
     --------------------------------------------------------- */
  const vRows = $$('.velocity__row').map(row => {
    const track = $('.velocity__track', row);
    const chunk = $('.vchunk', track);
    const fill = () => {
      $$('.vchunk', track).slice(1).forEach(n => n.remove());
      const need = Math.ceil((row.clientWidth * 2) / Math.max(1, chunk.offsetWidth)) + 1;
      for (let k = 0; k < need; k++) track.appendChild(chunk.cloneNode(true));
    };
    fill();
    return { row, track, chunk, fill, x: 0, dir: Number(row.dataset.dir) || 1 };
  });
  let lastY = window.scrollY, vel = 0;
  if (!REDUCE && vRows.length) {
    const vLoop = () => {
      const y = window.scrollY;
      vel = lerp(vel, y - lastY, 0.1); lastY = y;
      const boost = clamp(Math.abs(vel) * 0.35, 0, 18);
      const sign = vel < -0.5 ? -1 : 1;
      vRows.forEach(r => {
        const cw = r.chunk.offsetWidth || 1;
        r.x -= (0.6 + boost) * r.dir * sign;
        r.x = ((r.x % cw) + cw) % cw - cw;
        r.track.style.transform = `translate3d(${r.x}px,0,0) skewX(${clamp(-vel * 0.25, -10, 10)}deg)`;
      });
      requestAnimationFrame(vLoop);
    };
    requestAnimationFrame(vLoop);
  }

  /* ---------------------------------------------------------
     10. Toolkit: periodic-table numbering, SpotlightCard, filter
     --------------------------------------------------------- */
  const kit = $('.kit');
  const ptable = $('.ptable');
  const ABBR = { frontend: 'FE', backend: 'BE', data: 'DB', ops: 'OP' };
  if (ptable) {
    const tiles = $$('.tile', ptable);
    tiles.forEach((t, i) => {
      t.style.setProperty('--i', i);
      const meta = document.createElement('span');
      meta.className = 'tile__meta'; meta.setAttribute('aria-hidden', 'true');
      meta.innerHTML = `<span>${String(i + 1).padStart(2, '0')}</span><span>${ABBR[t.dataset.group] || ''}</span>`;
      t.prepend(meta);
      t.setAttribute('aria-label', `${$('.tile__name', t).textContent}, ${t.dataset.group}`);
    });
    // Counts come from the DOM, so they always match what's listed
    const counts = { all: tiles.length };
    tiles.forEach(t => (counts[t.dataset.group] = (counts[t.dataset.group] || 0) + 1));
    $$('[data-group-count]').forEach(el => (el.dataset.to = counts[el.dataset.groupCount] || 0));
    $$('.js-tool-count').forEach(el => (el.dataset.to = tiles.length));

    // Spotlight: one handler updates the light position on every tile
    ptable.addEventListener('pointermove', e => {
      ptable.classList.add('is-lit');
      tiles.forEach(t => {
        const r = t.getBoundingClientRect();
        t.style.setProperty('--mx', `${e.clientX - r.left}px`);
        t.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });
    ptable.addEventListener('pointerleave', () => ptable.classList.remove('is-lit'));

    // Filter: highlights tiles and diagram nodes together
    const buttons = $$('.filter__btn', kit);
    const nodes = $$('.eco__node', kit);
    const apply = key => {
      kit.dataset.active = key;
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === key)));
      tiles.forEach(t => t.classList.toggle('is-match', key !== 'all' && t.dataset.group === key));
      nodes.forEach(n => n.classList.toggle('is-match', key !== 'all' && n.dataset.group === key));
    };
    buttons.forEach(b => b.addEventListener('click', () => apply(b.dataset.filter)));
  }

  /* ---------------------------------------------------------
     11. CountUp
     --------------------------------------------------------- */
  function countUp(el) {
    const to = Number(el.dataset.to || el.textContent) || 0;
    const pad = el.tagName === 'SUP' ? 2 : 1;
    if (REDUCE) { el.textContent = String(to).padStart(pad, '0'); return; }
    const t0 = performance.now(), dur = 1300;
    const f = now => {
      const p = clamp((now - t0) / dur), e = 1 - Math.pow(1 - p, 4);
      el.textContent = String(Math.round(e * to)).padStart(pad, '0');
      if (p < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }

  /* ---------------------------------------------------------
     12. FlowingMenu: the band slides in from the edge the cursor entered
     --------------------------------------------------------- */
  if (FINE && !REDUCE) {
    $$('.flow__item').forEach(item => {
      const band = $('.flow__marquee', item);
      const edge = e => {
        const r = item.getBoundingClientRect();
        return e.clientY - r.top < r.height / 2 ? '-101%' : '101%';
      };
      item.addEventListener('mouseenter', e => {
        band.style.transition = 'none';
        band.style.transform = `translateY(${edge(e)})`;
        band.offsetHeight; // commit start position
        band.style.transition = 'transform 0.6s cubic-bezier(0.16,1,0.3,1)';
        band.style.transform = 'translateY(0)';
        item.classList.add('is-hover');
      });
      item.addEventListener('mouseleave', e => {
        band.style.transform = `translateY(${edge(e)})`;
        item.classList.remove('is-hover');
      });
    });
  }

  /* ---------------------------------------------------------
     13. ScrollReveal: quote words brighten as you scroll
     --------------------------------------------------------- */
  const quote = $('.scroll-words');
  let words = [];
  if (quote && !REDUCE) {
    const text = quote.textContent.trim();
    const sr = document.createElement('span'); sr.className = 'sr-only'; sr.textContent = text;
    const vis = document.createElement('span'); vis.setAttribute('aria-hidden', 'true');
    text.split(/\s+/).forEach((w, i, a) => {
      const s = document.createElement('span'); s.className = 'sw'; s.textContent = w;
      vis.appendChild(s); if (i < a.length - 1) vis.appendChild(document.createTextNode(' '));
    });
    quote.replaceChildren(sr, vis);
    words = $$('.sw', quote);
  }

  /* ---------------------------------------------------------
     14. Reveal on scroll (+ decrypt, countup, ptable)
     --------------------------------------------------------- */
  const revealTargets = $$('.reveal, .split, .ptable');
  const onReveal = el => {
    el.classList.add('is-in');
    $$('[data-decrypt]', el).forEach(d => decrypt(d));
    if (el.matches('[data-decrypt]')) decrypt(el);
    $$('.countup', el).forEach(countUp);
    if (el.classList.contains('ptable')) setTimeout(() => el.classList.add('is-settled'), 1400);
  };
  // CountUps outside reveal blocks (filter buttons) start with the table
  const filterEl = $('.filter');
  if (!hasIO || REDUCE) {
    revealTargets.forEach(onReveal);
    $$('[data-decrypt]').forEach(d => decrypt(d));
    $$('.countup').forEach(countUp);
  } else {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        onReveal(e.target);
        if (e.target === ptable && filterEl) $$('.countup', filterEl).forEach(countUp);
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
    revealTargets.forEach(el => io.observe(el));
    // Titleblock values sit inside a .reveal and decrypt with it
  }

  /* ---------------------------------------------------------
     15. Chapter tracking + all scroll-driven visuals (one rAF)
     --------------------------------------------------------- */
  const chapters = $$('.chapter');
  const indexLinks = $$('.chapters a');
  const numEl = $('.js-current-num');
  const labelEl = $('.js-current-label');
  const toolkit = $('.toolkit');
  const steps = $('.steps');
  const stepItems = steps ? [...steps.children] : [];
  const heroWrap = $('.hero__wrap');
  let activeId = 'identity', ticking = false;

  const setActive = id => {
    if (id === activeId) return;
    activeId = id;
    const i = chapters.findIndex(c => c.id === id);
    indexLinks.forEach(a => (a.dataset.chapter === id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    numEl.textContent = String(i + 1).padStart(2, '0');
    labelEl.dataset.final = chapters[i].dataset.label;
    decrypt(labelEl, 500);
  };

  const onScroll = () => {
    const y = window.scrollY, vh = window.innerHeight;
    const max = root.scrollHeight - vh;
    root.style.setProperty('--progress', max > 0 ? (y / max).toFixed(4) : 0);

    let current = chapters[0].id;
    for (const c of chapters) if (c.getBoundingClientRect().top <= vh * 0.45) current = c.id;
    if (y >= max - 2) current = chapters[chapters.length - 1].id;
    setActive(current);

    if (!REDUCE) {
      // Hero parallax: content drifts and fades as you leave
      if (heroWrap && y < vh * 1.2) {
        const p = clamp(y / vh);
        heroWrap.style.transform = `translate3d(0, ${y * 0.18}px, 0)`;
        heroWrap.style.opacity = String(1 - p * 0.7);
      }
      // Toolkit opens like a sheet being unrolled
      if (toolkit) {
        const t = toolkit.getBoundingClientRect().top;
        const p = clamp((vh - t) / (vh * 0.7));
        toolkit.style.setProperty('--ci', `calc(var(--gutter) * ${((1 - p) * 0.8).toFixed(3)})`); // never deeper than the margin
        toolkit.style.setProperty('--cr', `${(1 - p) * 28}px`);
      }
      // Process line
      if (steps) {
        const r = steps.getBoundingClientRect();
        const p = clamp((vh * 0.85 - r.top) / (vh * 0.6));
        steps.style.setProperty('--p', p.toFixed(3));
        stepItems.forEach((s, i) => s.classList.toggle('is-reached', p >= i / stepItems.length + 0.02));
      }
      // ScrollReveal words
      if (words.length) {
        const r = quote.getBoundingClientRect();
        const p = clamp((vh * 0.9 - r.top) / (vh * 0.55 + r.height));
        const n = words.length;
        words.forEach((w, i) => {
          const k = clamp(p * (n + 3) - i);
          w.style.opacity = (0.14 + 0.86 * k).toFixed(3);
          w.style.filter = k < 1 ? `blur(${((1 - k) * 4).toFixed(1)}px)` : '';
        });
      }
    }
    ticking = false;
  };
  if (REDUCE) stepItems.forEach(s => s.classList.add('is-reached'));
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  /* ---------------------------------------------------------
     16. Magnet: buttons lean toward the cursor
     --------------------------------------------------------- */
  if (FINE && !REDUCE) {
    const mags = $$('.magnet').map(el => ({ el, x: 0, y: 0 }));
    const magLoop = () => {
      const rects = mags.map(m => m.el.getBoundingClientRect()); // read all, then write
      mags.forEach((m, i) => {
        const r = rects[i];
        const cx = r.left + r.width / 2 - m.x, cy = r.top + r.height / 2 - m.y;
        const dx = pointer.x - cx, dy = pointer.y - cy;
        const inside = Math.abs(dx) < r.width / 2 + 50 && Math.abs(dy) < r.height / 2 + 40;
        m.x = lerp(m.x, inside ? dx * 0.22 : 0, 0.18);
        m.y = lerp(m.y, inside ? dy * 0.32 : 0, 0.18);
        m.el.style.transform = Math.abs(m.x) + Math.abs(m.y) > 0.05 ? `translate3d(${m.x.toFixed(2)}px, ${m.y.toFixed(2)}px, 0)` : '';
      });
      requestAnimationFrame(magLoop);
    };
    requestAnimationFrame(magLoop);
  }

  /* ---------------------------------------------------------
     17. TargetCursor: drafting brackets that lock onto controls
     --------------------------------------------------------- */
  if (FINE && !REDUCE) {
    const cur = document.createElement('div');
    cur.className = 'tcursor'; cur.setAttribute('aria-hidden', 'true');
    cur.innerHTML = '<span class="tcursor__dot"></span><span class="tcursor__c tcursor__c--tl"></span><span class="tcursor__c tcursor__c--tr"></span><span class="tcursor__c tcursor__c--br"></span><span class="tcursor__c tcursor__c--bl"></span>';
    body.appendChild(cur);
    root.classList.add('has-tcursor');
    const corners = $$('.tcursor__c', cur);
    const C = 11;
    const pos = corners.map(() => ({ x: 0, y: 0 }));
    let cx = pointer.x, cy = pointer.y, angle = 0, target = null;
    const SEL = 'a, button, .tile, .flow__item';
    document.addEventListener('pointerover', e => { target = e.target.closest(SEL); });
    document.addEventListener('pointerout', e => { if (!e.relatedTarget) target = null; });
    const curLoop = () => {
      cur.classList.toggle('is-on', pointer.active);
      cx = lerp(cx, pointer.x, 0.35); cy = lerp(cy, pointer.y, 0.35);
      cur.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      let goals;
      if (target && document.contains(target)) {
        const r = target.getBoundingClientRect(), pad = 6;
        goals = [[r.left - pad, r.top - pad], [r.right + pad - C, r.top - pad], [r.right + pad - C, r.bottom + pad - C], [r.left - pad, r.bottom + pad - C]]
          .map(([x, y]) => [x - cx, y - cy]);
        angle = lerp(angle, Math.round(angle / 90) * 90, 0.2);
        cur.classList.add('is-locked');
      } else {
        angle += 1.2;
        const o = 14;
        goals = [[-o, -o], [o - C, -o], [o - C, o - C], [-o, o - C]].map(([x, y]) => {
          const a = (angle * Math.PI) / 180, px = x + C / 2, py = y + C / 2;
          return [px * Math.cos(a) - py * Math.sin(a) - C / 2, px * Math.sin(a) + py * Math.cos(a) - C / 2];
        });
        cur.classList.remove('is-locked');
      }
      corners.forEach((c, i) => {
        pos[i].x = lerp(pos[i].x, goals[i][0], 0.22);
        pos[i].y = lerp(pos[i].y, goals[i][1], 0.22);
        c.style.transform = `translate3d(${pos[i].x}px, ${pos[i].y}px, 0)`;
      });
      requestAnimationFrame(curLoop);
    };
    requestAnimationFrame(curLoop);
  }

  /* ---------------------------------------------------------
     18. ClickSpark
     --------------------------------------------------------- */
  if (!REDUCE) {
    const sc = document.createElement('canvas');
    sc.className = 'sparks'; sc.setAttribute('aria-hidden', 'true');
    body.appendChild(sc);
    const sx = sc.getContext('2d');
    let sparks = [], running = false;
    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      sc.width = innerWidth * dpr; sc.height = innerHeight * dpr;
      sc.style.width = innerWidth + 'px'; sc.style.height = innerHeight + 'px';
      sx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size(); window.addEventListener('resize', size);
    const sLoop = now => {
      sx.clearRect(0, 0, innerWidth, innerHeight);
      sparks = sparks.filter(s => now - s.t < 450);
      sparks.forEach(s => {
        const p = (now - s.t) / 450, e = 1 - Math.pow(1 - p, 3);
        const d = e * 34, len = 12 * (1 - e);
        sx.strokeStyle = '#9dc6d8'; sx.lineWidth = 2;
        sx.beginPath();
        sx.moveTo(s.x + Math.cos(s.a) * d, s.y + Math.sin(s.a) * d);
        sx.lineTo(s.x + Math.cos(s.a) * (d + len), s.y + Math.sin(s.a) * (d + len));
        sx.stroke();
      });
      if (sparks.length) requestAnimationFrame(sLoop); else running = false;
    };
    window.addEventListener('pointerdown', e => {
      const t = performance.now();
      for (let i = 0; i < 8; i++) sparks.push({ x: e.clientX, y: e.clientY, a: (i / 8) * Math.PI * 2, t });
      if (!running) { running = true; requestAnimationFrame(sLoop); }
    });
  }

  /* ---------------------------------------------------------
     19. Back to top
     --------------------------------------------------------- */
  const toTop = $('.js-to-top');
  if (toTop) toTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: REDUCE ? 'auto' : 'smooth' });
    $('#hero-title').focus({ preventScroll: true });
  });

  /* ---------------------------------------------------------
     20. Layout: fit, resize, fonts
     --------------------------------------------------------- */
  const relayout = () => { fitHero(); grid && grid.build(); vRows.forEach(r => r.fill()); onScroll(); };
  let rT; window.addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(relayout, 120); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
  relayout();
})();
