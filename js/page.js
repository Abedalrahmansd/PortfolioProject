// Case studies: screenshots follow the theme, and open full size in a viewer.
(() => {
  const { $, $$, onTheme, theme } = window.site;
  const variant = (shot, th, w) => {
    const [d, l] = shot.split('|');
    return `/images/apps/${th === 'light' ? `${l || d}-light` : `${d}-dark`}-${w}.webp`;
  };
  const swap = (th) => {
    $$('img[data-shot]').forEach((img) => { img.src = variant(img.dataset.shot, th, img.dataset.w || 360); });
  };
  swap(theme());
  onTheme(swap);

  const viewer = $('#viewer');
  const items = $$('[data-zoom]');
  if (!viewer || !items.length) return;
  let vi = 0;
  const full = (b) => (b.dataset.fullShot ? variant(b.dataset.fullShot, theme(), b.dataset.fw) : b.dataset.full);
  function show(i) {
    vi = (i + items.length) % items.length;
    const b = items[vi];
    viewer.classList.toggle('viewer--wide', b.hasAttribute('data-wide'));
    const img = $('.viewer__img', viewer);
    img.src = full(b);
    img.alt = $('img', b).alt;
    $('.viewer__caption', viewer).textContent = `${$('img', b).alt} · ${vi + 1}/${items.length}`;
  }
  items.forEach((b, i) => b.addEventListener('click', () => { show(i); viewer.showModal(); }));
  viewer.addEventListener('click', (e) => { const s = e.target.closest('[data-step]'); if (s) show(vi + +s.dataset.step); else if (e.target === viewer) viewer.close(); });
  viewer.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') show(vi + 1); if (e.key === 'ArrowLeft') show(vi - 1); });
})();
