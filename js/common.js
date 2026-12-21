// Shared by every page: theme switch, background, cursor, copy, command menu, small motions.
(() => {
  // Offline support: saves pages as you visit them and shows /offline.html when there's no connection.
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const html = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const EMAIL = 'hello@abedalrahman.dev';
  const G = window.gsap;
  const site = window.site = { $, $$, reduce, fine, EMAIL, themeFns: [] };
  site.onTheme = (fn) => site.themeFns.push(fn);
  site.theme = () => html.dataset.theme || 'dark';

  // Safety net: if the page's own script fails, never leave the visitor on the loader.
  setTimeout(() => { if (!html.classList.contains('is-ready')) $('.loader')?.remove(); }, 9000);

  // Links to other sites open in a new tab, so the portfolio stays open behind them.
  $$('a[href^="http"]').forEach((a) => { if (a.host !== location.host) { a.target = '_blank'; a.rel = 'noopener'; } });

  // ── Small things ──
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
  const times = $$('[data-time]');
  const tick = () => { const t = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Beirut', hour: '2-digit', minute: '2-digit' }).format(new Date()); times.forEach((el) => { el.textContent = t; }); };
  if (times.length) { tick(); setInterval(tick, 20000); }

  const toast = $('.toast');
  let toastT;
  site.say = (msg) => { if (!toast) return; toast.textContent = msg; toast.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('is-on'), 1800); };
  site.copy = async (text) => {
    try { await navigator.clipboard.writeText(text); site.say('Email copied'); }
    catch { location.href = `mailto:${text}`; }
  };
  $$('[data-copy]').forEach((b) => b.addEventListener('click', () => site.copy(b.dataset.copy)));

  const nav = $('.nav');
  if (nav) { const solid = () => nav.classList.toggle('is-solid', scrollY > 80); addEventListener('scroll', solid, { passive: true }); solid(); }

  // ── Theme: a circle of the new theme grows out of the switch ──
  const meta = $('meta[name="theme-color"]');
  const toggles = $$('[data-theme-toggle]');
  function label() {
    const t = site.theme();
    toggles.forEach((b) => { b.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'); });
    if (meta) meta.content = t === 'dark' ? '#07090a' : '#f3f6f2';
  }
  label();
  function setTheme(t, x = innerWidth - 40, y = 40) {
    const apply = () => {
      html.dataset.theme = t;
      try { localStorage.setItem('theme', t); } catch {}
      label();
      site.themeFns.forEach((fn) => fn(t));
    };
    if (reduce || !document.startViewTransition) { apply(); return; }
    html.classList.add('is-theming');
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const vt = document.startViewTransition(apply);
    vt.ready.then(() => html.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 760, easing: 'cubic-bezier(0.76, 0, 0.24, 1)', pseudoElement: '::view-transition-new(root)' },
    ));
    vt.finished.finally(() => html.classList.remove('is-theming'));
  }
  site.toggleTheme = (x, y) => setTheme(site.theme() === 'dark' ? 'light' : 'dark', x, y);
  toggles.forEach((b) => b.addEventListener('click', (e) => {
    const r = b.getBoundingClientRect();
    site.toggleTheme(e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2);
  }));
  // Follow the system until the visitor picks a side.
  matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
    let saved; try { saved = localStorage.getItem('theme'); } catch {}
    if (!saved) { html.dataset.theme = e.matches ? 'light' : 'dark'; label(); site.themeFns.forEach((fn) => fn(site.theme())); }
  });

  // ── Cursor: one glowing dot, growing over anything you can press ──
  const dot = $('.cursor');
  if (dot && fine && !reduce) {
    html.classList.add('has-cursor');
    addEventListener('pointermove', (e) => { dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`; dot.classList.add('is-on'); }, { passive: true });
    html.addEventListener('pointerleave', () => dot.classList.remove('is-on'));
    document.addEventListener('pointerover', (e) => {
      const typing = !!e.target.closest('input, textarea');
      dot.classList.toggle('is-hidden', typing);
      dot.classList.toggle('is-big', !typing && !!e.target.closest('a, button, .card, .tech__wall li, [data-i], [data-zoom]'));
    });
  }

  // ── Magnetic buttons: they lean a little toward the pointer ──
  if (G && fine && !reduce) {
    $$('.btn, .theme, [data-magnetic]').forEach((el) => {
      const mx = G.quickTo(el, 'x', { duration: 0.5, ease: 'power3' }), my = G.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
      el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * 0.3); my((e.clientY - r.top - r.height / 2) * 0.35); });
      el.addEventListener('pointerleave', () => { mx(0); my(0); });
    });
  }

  // ── Background: a field of green sparks that parts around the cursor and streams with the scroll ──
  const sky = $('.sky');
  if (sky) {
    const ctx = sky.getContext('2d');
    const coarse = !fine;
    let W = 0, H = 0, dpr = 1, dots = [], rgb = '94 227 154', alphaK = 1;
    const ptr = { x: -9999, y: -9999, on: false };
    let lastY = scrollY, vel = 0, raf = 0, last = 0;
    function colours() {
      const cs = getComputedStyle(html);
      rgb = cs.getPropertyValue('--glow').trim() || rgb;
      alphaK = site.theme() === 'light' ? 0.75 : 1;
    }
    function build() {
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      W = innerWidth; H = innerHeight;
      sky.width = W * dpr; sky.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(coarse ? 55 : 150, Math.max(36, W * H / (coarse ? 14000 : 9500))));
      dots = Array.from({ length: n }, () => ({ bx: Math.random(), by: Math.random(), z: 0.25 + Math.random() * 0.75, p: Math.random() * 6.28, ox: 0, oy: 0 }));
    }
    function frame(now) {
      raf = requestAnimationFrame(frame);
      if (document.hidden) return;
      if (coarse && now - last < 33) return;               // 30 fps is plenty on a phone
      last = now;
      const t = now / 1000;
      const dy = scrollY - lastY; lastY = scrollY;
      vel += (dy - vel) * 0.18;
      draw(t);
    }
    function draw(t) {
      ctx.clearRect(0, 0, W, H);
      const near = [];
      const R = 170;
      for (const d of dots) {
        let x = d.bx * W + Math.sin(t * 0.12 + d.p) * 18 * d.z;
        let y = ((d.by * (H + 80) - scrollY * d.z * 0.25 + Math.cos(t * 0.1 + d.p) * 12) % (H + 80) + H + 80) % (H + 80) - 40;
        if (ptr.on) {
          const dx = x - ptr.x, dy2 = y - ptr.y, dist = Math.hypot(dx, dy2);
          if (dist < R) {
            const f = (1 - dist / R) ** 2 * 46 * d.z;
            d.ox += ((dx / (dist || 1)) * f - d.ox) * 0.12; d.oy += ((dy2 / (dist || 1)) * f - d.oy) * 0.12;
            near.push([x + d.ox, y + d.oy, 1 - dist / R]);
          } else { d.ox *= 0.92; d.oy *= 0.92; }
        } else { d.ox *= 0.92; d.oy *= 0.92; }
        x += d.ox; y += d.oy;
        const a = (0.18 + d.z * 0.5) * alphaK;
        const streak = Math.max(-60, Math.min(60, -vel * d.z * 1.4));
        if (Math.abs(streak) > 2) {
          ctx.strokeStyle = `rgb(${rgb} / ${a * 0.8})`; ctx.lineWidth = 0.6 + d.z * 1.2;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + streak); ctx.stroke();
        } else {
          ctx.fillStyle = `rgb(${rgb} / ${a})`;
          ctx.beginPath(); ctx.arc(x, y, 0.5 + d.z * 1.4, 0, 6.283); ctx.fill();
        }
      }
      // Near the cursor, the sparks join up like a constellation.
      ctx.lineWidth = 0.7;
      for (let i = 0; i < near.length; i++) {
        const [x, y, k] = near[i];
        ctx.strokeStyle = `rgb(${rgb} / ${k * 0.35 * alphaK})`;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ptr.x, ptr.y); ctx.stroke();
        for (let j = i + 1; j < near.length; j++) {
          const [x2, y2, k2] = near[j];
          if (Math.hypot(x - x2, y - y2) < 90) { ctx.strokeStyle = `rgb(${rgb} / ${Math.min(k, k2) * 0.4 * alphaK})`; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke(); }
        }
      }
    }
    colours(); build();
    site.onTheme(() => { colours(); if (reduce) draw(0); });
    addEventListener('resize', () => { build(); if (reduce) draw(0); });
    if (reduce) draw(0);
    else {
      if (fine) {
        addEventListener('pointermove', (e) => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = true; }, { passive: true });
        html.addEventListener('pointerleave', () => { ptr.on = false; });
      }
      raf = requestAnimationFrame(frame);
    }
  }

  // ── Command menu ──
  const palette = $('#palette');
  if (palette) {
    const pIn = $('.palette__input', palette), pList = $('.palette__list', palette);
    const home = document.body.classList.contains('home');
    const to = (hash) => () => {
      const el = home && document.querySelector(hash);
      if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); else location.href = `/${hash}`;
    };
    const page = (url) => () => { location.href = url; };
    const CMDS = [
      ['About me', 'Section', to('#about')], ['Work', 'Section', to('#work')], ['Look inside SSociety', 'Section', to('#screens')], ['Contact', 'Section', to('#contact')],
      ['SSociety case study', 'Page', page('/projects/ssociety')], ['SSociety Campus case study', 'Page', page('/projects/ssociety-campus')],
      ['Onhand case study', 'Page', page('/projects/onhand')],
      ['NotesApp case study', 'Page', page('/projects/notes')], ['Sharara case study', 'Page', page('/projects/sharara')],
      ['Download the apps', 'Page', page('/download')], ['Writing', 'Page', page('/writing')],
      ['MegaCraft server guide', 'Page', page('/minecraft/megacraft')],
      ['Switch light / dark', 'Action', () => site.toggleTheme()],
      ['Copy my email', 'Action', () => site.copy(EMAIL)],
      ['Download my CV', 'Action', () => { const a = document.createElement('a'); a.href = '/files/Abedalrahman_CV.pdf'; a.download = ''; a.click(); }],
      ['GitHub', 'Link', () => open('https://github.com/Abedalrahmansd', '_blank', 'noopener')], ['LinkedIn', 'Link', () => open('https://linkedin.com/in/abedalrahmansd', '_blank', 'noopener')],
    ];
    let pSel = 0, pItems = CMDS;
    const pRender = () => {
      const q = pIn.value.toLowerCase().trim();
      pItems = CMDS.filter(([n, t]) => `${n} ${t}`.toLowerCase().includes(q));
      pSel = Math.min(pSel, Math.max(0, pItems.length - 1));
      pList.innerHTML = pItems.map(([n, t], i) => `<li role="option" aria-selected="${i === pSel}" data-i="${i}">${n}<small>${t}</small></li>`).join('') || '<li>No match</li>';
    };
    const pRun = (i) => { const c = pItems[i]; if (!c) return; palette.close(); c[2](); };
    const pOpen = () => { pIn.value = ''; pSel = 0; pRender(); palette.showModal(); pIn.focus(); };
    addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); palette.open ? palette.close() : pOpen(); } });
    $$('[data-palette]').forEach((b) => b.addEventListener('click', pOpen));
    pIn.addEventListener('input', () => { pSel = 0; pRender(); });
    pIn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); pSel = (pSel + 1) % pItems.length; pRender(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); pSel = (pSel - 1 + pItems.length) % pItems.length; pRender(); }
      if (e.key === 'Enter') pRun(pSel);
    });
    pList.addEventListener('click', (e) => { const li = e.target.closest('[data-i]'); if (li) pRun(+li.dataset.i); });
    palette.addEventListener('click', (e) => { if (e.target === palette) palette.close(); });
  }

  // ── Inner pages: titles rise letter by letter, blocks slide up as they arrive ──
  if (G && !document.body.classList.contains('home')) {
    G.registerPlugin(ScrollTrigger, SplitText);
    html.classList.add('is-ready');
    if (!reduce) {
      document.fonts.ready.then(() => {
        $$('[data-split]').forEach((el) => {
          // Arabic letters join, so split those titles by word, never by letter.
          const rtl = el.closest('[dir="rtl"]');
          const s = SplitText.create(el, rtl ? { type: 'words', mask: 'words' } : { type: 'chars, words', mask: 'chars' });
          G.from(rtl ? s.words : s.chars, { yPercent: 110, duration: 1, stagger: rtl ? 0.06 : 0.02, ease: 'expo.out', delay: 0.1 });
        });
        $$('[data-reveal]').forEach((el) => G.from(el, { y: 40, autoAlpha: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));
        $$('[data-stagger]').forEach((el) => G.from(el.children, { y: 40, autoAlpha: 0, duration: 0.9, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true } }));
        $$('.shot img').forEach((img) => G.from(img, { clipPath: 'inset(100% 0 0 0 round 18px)', duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: img, start: 'top 90%', once: true } }));
      });
    }
  }
})();
