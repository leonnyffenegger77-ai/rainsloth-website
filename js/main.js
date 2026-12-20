/* Rainsloth website: scroll-driven scenes in plain JavaScript. No trackers, no cookies, no libraries.
   With prefers-reduced-motion everything stays in its final, calm layout. */
(() => {
  document.querySelectorAll('[data-store]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));

  // Free / Plus tabs
  const tabs = [...document.querySelectorAll('.tabbar [role=tab]')];
  tabs.forEach((t) => t.addEventListener('click', () => {
    tabs.forEach((o) => { const on = o === t; o.setAttribute('aria-selected', on); o.tabIndex = on ? 0 : -1; document.getElementById(o.getAttribute('aria-controls')).hidden = !on; });
  }));
  document.querySelector('.tabbar')?.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const i = tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true');
    const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; n.click(); n.focus();
  });

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  // word-by-word text
  const rt = document.querySelector('[data-reveal]');
  const words = [];
  if (rt) {
    [...rt.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((w) => { if (!w) return; if (/^\s+$/.test(w)) frag.append(w); else { const s = document.createElement('span'); s.className = 'w'; s.textContent = w; frag.append(s); words.push(s); } });
        n.replaceWith(frag);
      } else if (n.nodeName === 'IMG') { n.classList.add('w', 'inl'); words.push(n); }
    });
  }

  // cloud tiles: seeded start positions, ring-shaped end positions
  const cloud = document.querySelector('.cloud .sticky');
  const tiles = cloud ? [...cloud.querySelectorAll('.tile')] : [];
  let layout = [];
  const seed = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  function layoutTiles() {
    if (!cloud) return;
    const w = cloud.clientWidth, h = cloud.clientHeight, small = w < 640;
    const n = small ? 12 : tiles.length, perRow = Math.ceil(n / 2);
    const size = Math.min(small ? 56 : 116, w / (perRow + 0.6));
    layout = tiles.map((t, i) => {
      if (i >= n) { t.style.display = 'none'; return null; }
      t.style.display = ''; t.style.width = t.style.height = size + 'px';
      const row = i % 2, col = Math.floor(i / 2);
      const ex = (w - size) * (col + 0.5 + (row ? 0.25 : -0.1)) / perRow - size * 0 + (seed(i) - .5) * size * .3;
      const ey = (row ? h * (small ? 0.78 : 0.76) : h * (small ? 0.1 : 0.12)) + (seed(i + 9) - .5) * size * (small ? .6 : 1.1);
      const ang = seed(i + 3) * Math.PI * 2, rad = Math.max(w, h) * (0.7 + seed(i + 5) * 0.5);
      return { ex: clamp(ex, 4, w - size - 4), ey, sx: w / 2 + Math.cos(ang) * rad - size / 2, sy: h / 2 + Math.sin(ang) * rad - size / 2, r0: (seed(i + 7) - .5) * 120, r1: (seed(i + 1) - .5) * 14 };
    });
  }

  const hero = document.querySelector('.hero'), cards = [...document.querySelectorAll('.stack .card')];
  const fan = document.querySelector('.fan'), mcards = [...document.querySelectorAll('.mcard')];
  const hs = document.querySelector('.hscroll'), track = hs && hs.querySelector('.track');
  const panel = document.querySelector('.panel');
  let heroFan = reduce ? 1 : 0, heroTarget = 1;

  const pinProgress = (sec) => { const r = sec.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };

  function applyHero(f) {
    cards.forEach((c, i) => {
      const k = i - (cards.length - 1) / 2;
      c.style.transform = `translate(${k * f * (innerWidth < 640 ? 62 : 150)}px, ${Math.abs(k) * f * (innerWidth < 640 ? 8 : 20)}px) rotate(${k * f * 6}deg)`;
      c.style.zIndex = 10 - Math.round(Math.abs(k) * 2);
    });
  }
  function applyFan(p) {
    const small = innerWidth < 640;
    mcards.forEach((c, i) => {
      const k = i - (mcards.length - 1) / 2, e = ease(clamp(p * 1.5));
      const dx = small ? (i % 2 ? 1 : -1) * 0.5 * (innerWidth * 0.46) : k * 270;
      const dy = small ? (i < 2 ? -0.5 : 0.5) * 230 : k * 36;
      c.style.transform = `translate(${dx * e}px, ${dy * e}px) rotate(${(small ? (i % 2 ? 1 : -1) * 4 : k * 5) * e}deg)`;
      c.classList.toggle('show', e > 0.8);
    });
  }
  function applyCloud(p) {
    const e = ease(clamp(p * 1.4));
    tiles.forEach((t, i) => { const L = layout[i]; if (!L) return; t.style.transform = `translate(${lerp(L.sx, L.ex, e)}px, ${lerp(L.sy, L.ey, e)}px) rotate(${lerp(L.r0, L.r1, e)}deg)`; t.style.opacity = clamp(e * 3); });
  }

  let ticking = false;
  function update() {
    ticking = false;
    const vh = innerHeight;
    if (rt) { const r = rt.getBoundingClientRect(); const p = reduce ? 1 : clamp((vh * 0.85 - r.top) / (vh * 0.35 + r.height * 0.8)); const n = Math.round(p * words.length); words.forEach((w, i) => w.classList.toggle('on', i < n)); }
    if (hero) heroTarget = reduce ? 1 : 0.6 + 0.4 * clamp(scrollY / (vh * 0.7));
    if (fan) applyFan(reduce ? 1 : pinProgress(fan.closest('.pin')));
    if (cloud) applyCloud(reduce ? 1 : pinProgress(cloud.closest('.pin')));
    if (track) { const p = reduce ? 0 : pinProgress(hs); const max = Math.max(0, track.scrollWidth - track.parentElement.clientWidth + 40); track.style.transform = `translateX(${-p * max}px)`; }
    if (panel) { const r = panel.getBoundingClientRect(); const p = reduce ? 1 : clamp((vh - r.top) / (vh * 0.8)); panel.style.setProperty('--s', (0.9 + 0.1 * p).toFixed(3)); }
  }
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };

  if (reduce) { root.classList.add('still'); }
  layoutTiles();
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', () => { layoutTiles(); req(); applyHero(heroFan); });
  // hero fan eases open on load and follows scroll
  const loop = () => {
    heroFan += (heroTarget - heroFan) * 0.06;
    applyHero(heroFan);
    if (Math.abs(heroTarget - heroFan) > 0.002) requestAnimationFrame(loop); else requestAnimationFrame(() => setTimeout(loop, 60));
  };
  if (reduce) applyHero(1); else { applyHero(0); requestAnimationFrame(loop); }
  update();
})();
