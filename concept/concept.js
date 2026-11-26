// Concept "In your hand": a real phone, showing real SSociety screens, follows the visitor down the page.
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const IMG = '../images/screens-720/';
const enc = (p) => p.split('/').map(encodeURIComponent).join('/');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
// Stacked = phones and portrait tablets: the 3D phone leaves with the hero instead of walking beside text.
const mobile = () => innerWidth <= 760 || (innerWidth <= 1100 && innerHeight > innerWidth);
const G = window.gsap;

// ── Small things ───────────────────────────────────────────
$$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
const timeEl = $('#local-time');
const tick = () => { timeEl.textContent = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Beirut', hour: '2-digit', minute: '2-digit' }).format(new Date()); };
tick(); setInterval(tick, 20000);

const toast = $('.toast');
let toastT;
function say(msg) { toast.textContent = msg; toast.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('is-on'), 1800); }
async function copy(text) {
  try { await navigator.clipboard.writeText(text); say('Email copied'); }
  catch { location.href = `mailto:${text}`; }
}
$$('[data-copy]').forEach((b) => b.addEventListener('click', () => copy(b.dataset.copy)));

// Cursor: a small green light that grows over anything you can press.
// One glowing dot, exactly under the pointer (the system arrow is hidden), growing over anything you can press.
if (fine && !reduce) {
  document.documentElement.classList.add('has-cursor');
  const dot = $('.cursor');
  addEventListener('pointermove', (e) => {
    dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    dot.classList.add('is-on');
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => dot.classList.remove('is-on'));
  document.addEventListener('pointerover', (e) => {
    const typing = !!e.target.closest('input, textarea');
    dot.classList.toggle('is-hidden', typing);
    dot.classList.toggle('is-big', !typing && !!e.target.closest('a, button, .card, .tech__wall li, [data-i]'));
  });
}

// ── Tech wall: real logos ──────────────────────────────────
const TECH = [['flutter', 'Flutter'], ['dart', 'Dart'], ['android', 'Android'], ['apple', 'iOS'], ['firebase', 'Firebase'], ['supabase', 'Supabase'], ['nodedotjs', 'Node.js'], ['socketdotio', 'Socket.io'],
  ['laravel', 'Laravel'], ['php', 'PHP'], ['mysql', 'MySQL'], ['jsonwebtokens', 'JWT'], ['python', 'Python'], ['javascript', 'JavaScript'], ['html5', 'HTML'], ['css3', 'CSS'],
  ['bootstrap', 'Bootstrap'], ['git', 'Git'], ['github', 'GitHub'], ['docker', 'Docker'], ['caddy', 'Caddy'], ['ubuntu', 'Linux'], ['arduino', 'Arduino'], ['espressif', 'ESP32']];
$('#tech-wall').innerHTML = TECH.map(([s, n]) => `<li><i class="ico" style="--i:url(https://cdn.jsdelivr.net/npm/simple-icons@13.21.0/icons/${s}.svg)"></i>${n}</li>`).join('');

// ── Screen search (81 real screens) ────────────────────────
const SCREENS = window.SCREENS || [];
const ALIAS = { chat: 'chats', chats: 'chats', message: 'chats', messages: 'chats', calendar: 'calendar', calender: 'calendar', timetable: 'calendar', schedule: 'calendar',
  agenda: 'agenda', file: 'files', files: 'files', download: 'download', downloads: 'download', categories: 'categor', subjects: 'categor', profile: 'profile', avatar: 'avatar',
  timer: 'timer', study: 'timer', dark: 'dark', night: 'dark', light: 'light', manager: 'manager', admin: 'manager', student: 'student', sign: 'sign-up', signup: 'sign-up',
  register: 'sign-up', login: 'sign-up', welcome: 'welcome', password: 'password', email: 'email', class: 'class', classes: 'class', assignment: 'assignments',
  assignments: 'assignments', homework: 'assignments', users: 'users', user: 'users', versions: 'versions', update: 'versions', loading: 'start-up', skeleton: 'skeleton', search: 'search', group: 'group', home: 'home' };
const STOP = new Set(['in', 'mode', 'the', 'a', 'of', 'screen', 'screens', 'app', 'page', 'with', 'show', 'me', 'and', 'theme', 'up', 'on', 'for']);
const label = (s) => s.title || s.group;
const where = (s) => [s.role === 'Sign-up' ? 'Sign-up' : `${s.role}`, s.title ? s.group : '', s.theme].filter(Boolean).join(' · ');
function find(q) {
  const terms = [...new Set(q.toLowerCase().replace(/[^a-z\s-]/g, ' ').split(/\s+/).filter((t) => t && !STOP.has(t)).map((t) => ALIAS[t] || t))];
  if (!terms.length) return { hits: SCREENS.slice(0, 6), all: true };
  const scored = SCREENS.map((s) => ({ s, n: terms.filter((t) => `${s.role} ${s.group} ${s.title} ${s.theme}`.toLowerCase().includes(t)).length })).filter((x) => x.n);
  const best = Math.max(0, ...scored.map((x) => x.n));
  return { hits: scored.filter((x) => x.n === best).map((x) => x.s), partial: best < terms.length };
}
const input = $('#q'), grid = $('#search-results'), count = $('#search-count');
let shown = [];
function render() {
  const q = input.value.trim();
  const { hits, partial, all } = find(q);
  shown = hits;
  grid.replaceChildren(...hits.slice(0, 6).map((s, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<button type="button" data-i="${i}"><img src="../images/screens-360/${enc(s.file)}" width="360" height="800" alt="SSociety: ${label(s)}" loading="lazy"><span><strong>${label(s)}</strong>${where(s)}</span></button>`;
    return li;
  }));
  count.textContent = all ? 'Showing a few. Type to search all 81.' : !hits.length ? `Nothing matches “${q}”. Try chat, calendar, files or sign up.`
    : `${hits.length} screen${hits.length > 1 ? 's' : ''} ${partial ? 'come close' : 'match'}${hits.length > 6 ? ' · showing 6, open one to browse all' : ''}`;
  if (!reduce) G.from(grid.children, { y: 26, autoAlpha: 0, duration: 0.5, stagger: 0.05, ease: 'power3.out', overwrite: true });
}
let st;
input.addEventListener('input', () => { clearTimeout(st); st = setTimeout(render, 120); });
$('.screens__search').addEventListener('submit', (e) => { e.preventDefault(); render(); });
$$('.screens__chips button').forEach((b) => b.addEventListener('click', () => { input.value = b.dataset.q; render(); }));
render();

const viewer = $('#viewer');
let vi = 0;
function show(i) {
  vi = (i + shown.length) % shown.length;
  const s = shown[vi];
  $('.viewer__img', viewer).src = IMG + enc(s.file);
  $('.viewer__img', viewer).alt = `SSociety: ${label(s)}`;
  $('.viewer__caption', viewer).textContent = `${label(s)} · ${where(s)} · ${vi + 1}/${shown.length}`;
}
grid.addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b) { show(+b.dataset.i); viewer.showModal(); } });
viewer.addEventListener('click', (e) => { const s = e.target.closest('[data-step]'); if (s) show(vi + +s.dataset.step); else if (e.target === viewer) viewer.close(); });
viewer.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') show(vi + 1); if (e.key === 'ArrowLeft') show(vi - 1); });

// ── Command menu ───────────────────────────────────────────
const palette = $('#palette'), pIn = $('.palette__input'), pList = $('.palette__list');
const go = (sel) => () => document.querySelector(sel).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
const CMDS = [
  ['About me', 'Section', go('#about')], ['Journey', 'Section', go('.journey')], ['Work', 'Section', go('#work')],
  ['Look inside SSociety', 'Section', () => { go('#screens')(); setTimeout(() => input.focus(), 600); }], ['Contact', 'Section', go('#contact')],
  ['Copy my email', 'Action', () => copy('aboudysaad@hotmail.com')], ['Download my CV', 'Action', () => { const a = document.createElement('a'); a.href = '../files/Abedalrahman_CV.pdf'; a.download = ''; a.click(); }],
  ['GitHub', 'Link', () => open('https://github.com/Abedalrahmansd', '_blank', 'noopener')], ['LinkedIn', 'Link', () => open('https://linkedin.com/in/abedalrahmansd', '_blank', 'noopener')],
  ['SSociety case study', 'Page', () => { location.href = '../project-ssociety.html'; }], ['Notes case study', 'Page', () => { location.href = '../project-notes.html'; }],
];
let pSel = 0, pItems = CMDS;
function pRender() {
  const q = pIn.value.toLowerCase().trim();
  pItems = CMDS.filter(([n, t]) => `${n} ${t}`.toLowerCase().includes(q));
  pSel = Math.min(pSel, Math.max(0, pItems.length - 1));
  pList.innerHTML = pItems.map(([n, t], i) => `<li role="option" aria-selected="${i === pSel}" data-i="${i}">${n}<small>${t}</small></li>`).join('') || '<li>No match</li>';
}
function pRun(i) { const c = pItems[i]; if (!c) return; palette.close(); c[2](); }
function pOpen() { pIn.value = ''; pSel = 0; pRender(); palette.showModal(); pIn.focus(); }
addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); palette.open ? palette.close() : pOpen(); } });
$('[data-palette]').addEventListener('click', pOpen);
pIn.addEventListener('input', () => { pSel = 0; pRender(); });
pIn.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') { e.preventDefault(); pSel = (pSel + 1) % pItems.length; pRender(); }
  if (e.key === 'ArrowUp') { e.preventDefault(); pSel = (pSel - 1 + pItems.length) % pItems.length; pRender(); }
  if (e.key === 'Enter') pRun(pSel);
});
pList.addEventListener('click', (e) => { const li = e.target.closest('[data-i]'); if (li) pRun(+li.dataset.i); });
palette.addEventListener('click', (e) => { if (e.target === palette) palette.close(); });

// Tapping a card opens it on touch screens.
$$('.card').forEach((c) => c.addEventListener('click', () => { if (!fine) c.classList.toggle('is-open'); }));

// ── The 3D phone ───────────────────────────────────────────
const PHONE_SCREENS = {
  welcome: 'Welcome Page/welcome.jpg',
  calendar: 'Student/Calender Screen/calenderScreenDayWithAgendaDark.jpg',
  chat: 'Student/Chats Screen/groupChatDark.jpg',
  profile: 'Student/Profile Screen/profilePageDark.jpg',
  files: 'Student/FilesHub Screen/catagoriesDark.jpg',
  manager: 'Manager/Home Page/Screenshot_20260707-192850.jpg',
};
const loadBar = $('.loader__bar i'), loadN = $('#load-n');
const progress = { v: 0 };
const setProgress = (p) => G.to(progress, { v: p, duration: 0.4, ease: 'power2.out', onUpdate: () => { loadN.textContent = Math.round(progress.v * 100); G.set(loadBar, { scaleX: progress.v }); } });

const phone = { x: 0, y: 0, ry: 0, rz: 0, s: 1, lift: 0, on: true };   // driven by the scroll; off = stop drawing
let setScreen = () => {};

async function buildPhone() {
  const THREE = await import('three');
  const { RoundedBoxGeometry } = await import('three/addons/geometries/RoundedBoxGeometry.js');
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');

  const canvas = $('#phone3d');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 6.5);

  // Body: graphite with a green rim light, like the room it stands in.
  const group = new THREE.Group();
  const body = new THREE.Mesh(new RoundedBoxGeometry(1.0, 2.12, 0.1, 8, 0.13),
    new THREE.MeshPhysicalMaterial({ color: 0x141917, metalness: 0.75, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.2 }));
  group.add(body);
  const rim = new THREE.PointLight(0x5ee39a, 18, 8); rim.position.set(-2, 1.2, -1.5); scene.add(rim);
  const key = new THREE.PointLight(0xffffff, 10, 10); key.position.set(2.5, 2, 3); scene.add(key);
  scene.add(new THREE.AmbientLight(0xffffff, 0.25));

  // Screen: a rounded rectangle with the screenshot mapped edge to edge.
  const W = 0.92, H = 2.04, R = 0.1;
  const shape = new THREE.Shape();
  shape.moveTo(-W / 2 + R, -H / 2); shape.lineTo(W / 2 - R, -H / 2); shape.quadraticCurveTo(W / 2, -H / 2, W / 2, -H / 2 + R);
  shape.lineTo(W / 2, H / 2 - R); shape.quadraticCurveTo(W / 2, H / 2, W / 2 - R, H / 2); shape.lineTo(-W / 2 + R, H / 2);
  shape.quadraticCurveTo(-W / 2, H / 2, -W / 2, H / 2 - R); shape.lineTo(-W / 2, -H / 2 + R); shape.quadraticCurveTo(-W / 2, -H / 2, -W / 2 + R, -H / 2);
  const sg = new THREE.ShapeGeometry(shape, 12);
  const pos = sg.attributes.position, uv = sg.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + W / 2) / W, (pos.getY(i) + H / 2) / H);
  const screenA = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false }));
  const screenB = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, toneMapped: false }));
  screenA.position.z = 0.0505; screenB.position.z = 0.051;
  group.add(screenA, screenB);
  // A thin camera pill, so it reads as a phone at a glance.
  const pill = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.045, 0.01, 4, 0.02), new THREE.MeshBasicMaterial({ color: 0x050606 }));
  pill.position.set(0, H / 2 - 0.06, 0.052); group.add(pill);
  scene.add(group);

  // Load every screen first; the loader counts them.
  const loader = new THREE.TextureLoader();
  const keys = Object.keys(PHONE_SCREENS);
  const tex = {};
  let done = 0;
  await Promise.all(keys.map((k) => new Promise((res) => {
    loader.load(IMG + enc(PHONE_SCREENS[k]), (t) => {
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); tex[k] = t;
      setProgress(++done / keys.length * 0.95); res();
    }, undefined, () => { setProgress(++done / keys.length * 0.95); res(); });
  })));
  screenA.material.map = tex.welcome; screenA.material.needsUpdate = true;
  let current = 'welcome', front = screenA, back = screenB;
  setScreen = (k) => {
    if (k === current || !tex[k]) return;
    current = k;
    back.material.map = tex[k]; back.material.needsUpdate = true;
    G.killTweensOf([front.material, back.material]);
    G.to(back.material, { opacity: 1, duration: 0.5, ease: 'power2.out' });
    G.to(front.material, { opacity: 0, duration: 0.5, ease: 'power2.out' });
    back.position.z = 0.051; front.position.z = 0.0505;
    [front, back] = [back, front];
  };

  // Pointer: the phone turns toward the cursor, gently.
  const ptr = { x: 0, y: 0 }, look = { x: 0, y: 0 };
  addEventListener('pointermove', (e) => { ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = e.clientY / innerHeight * 2 - 1; });

  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  resize(); addEventListener('resize', resize);

  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    if (!phone.on || document.hidden) return;          // gone from view: save the battery
    const t = clock.getElapsedTime();
    look.x += (ptr.x - look.x) * 0.06; look.y += (ptr.y - look.y) * 0.06;
    const bob = reduce ? 0 : Math.sin(t * 1.1) * 0.04;
    const base = mobile() ? (innerWidth <= 760 ? 0.62 : 0.72) : Math.min(1, innerWidth / innerHeight / 1.6);
    const drop = mobile() ? -0.24 : 0;               // stacked: sit between the name and the role
    group.position.set(phone.x, phone.y + bob + phone.lift + drop, 0);
    group.rotation.set(look.y * 0.18 + (reduce ? 0 : Math.sin(t * 0.7) * 0.03), phone.ry + look.x * 0.4, phone.rz);
    group.scale.setScalar(phone.s * base);
    renderer.render(scene, camera);
  });
  return true;
}

// ── Motion: load, then scroll ──────────────────────────────
G.registerPlugin(ScrollTrigger, SplitText);
const hideLoader = () => G.to('.loader', { yPercent: -100, duration: 0.9, ease: 'expo.inOut', onComplete: () => { performance.mark('loader-gone'); $('.loader').remove(); } });

const ready = Promise.all([
  buildPhone().catch((e) => { console.warn('3D phone unavailable', e); $('#phone3d').remove(); return false; }),
  document.fonts.ready,
  new Promise((r) => setTimeout(r, 900)),
]);
const failsafe = setTimeout(() => { setProgress(1); hideLoader(); intro(); }, 7000);
let introDone = false;
ready.then(() => { performance.mark('ready'); clearTimeout(failsafe); setProgress(1); setTimeout(() => { hideLoader(); intro(); }, 350); });

function intro() {
  if (introDone) return; introDone = true;
  const name = SplitText.create('.hero__name .line > span', { type: 'chars', mask: 'chars' });
  const tl = G.timeline({ delay: 0.45, defaults: { ease: 'expo.out' } });
  if (!reduce) {
    tl.from(phone, { lift: -2.6, s: 0.6, ry: -Math.PI * 1.15, duration: 1.8, ease: 'expo.out' }, 0)
      .from(name.chars, { yPercent: 110, duration: 1.1, stagger: 0.03 }, 0.15)
      .from('[data-in], .hero__role-a', { y: 20, autoAlpha: 0, duration: 0.9, stagger: 0.08 }, 0.5)
      .from('.hero__role-b', { yPercent: 60, autoAlpha: 0, duration: 1 }, 0.55)
      .from('.nav > *, .rail', { y: -14, autoAlpha: 0, duration: 0.8, stagger: 0.06 }, 0.7);
  }
  tl.add(scrollScenes, 0.2);
}

function scrollScenes() {
  // Hero: the role word cycles; the phone tours a few screens on its own.
  if (!reduce) {
    const words = $$('.hero__role-b .swap > span');
    G.set(words.slice(1), { yPercent: 125, autoAlpha: 1 });
    const roll = G.timeline({ repeat: -1, delay: 1.6 });
    words.slice(1).forEach((w, i) => {
      roll.to(words[i], { yPercent: -125, duration: 0.7, ease: 'expo.inOut' }, '+=1.6')
        .fromTo(w, { yPercent: 125 }, { yPercent: 0, duration: 0.7, ease: 'expo.inOut' }, '<');
    });
    roll.set(words[0], { yPercent: 0 }).set(words.slice(1, -1), { yPercent: 125 });
  }
  const tour = ['welcome', 'calendar', 'chat', 'profile'];
  let ti = 0, touring = true;
  setInterval(() => { if (touring) setScreen(tour[++ti % tour.length]); }, 2600);

  // The phone's walk down the page: hero centre → beside "about" → under "what I do" → away.
  // On a phone the 3D phone leaves with the hero, so it never sits on top of text you are reading.
  const walk = mobile()
    ? G.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 30%', scrub: 0.8 } })
    : G.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', endTrigger: '.journey', end: 'top 40%', scrub: 1.2 } });
  if (mobile()) {
    walk.to(phone, { y: 2.2, s: 0.7, ry: 0.9, ease: 'power1.in', duration: 1 });
  } else {
    walk.to(phone, { x: -1.45, ry: 0.42, rz: -0.05, s: 1.04, ease: 'power1.inOut', duration: 1 })
      .to(phone, { x: -1.5, y: -0.55, ry: 0.8, rz: 0.04, s: 0.74, ease: 'power1.inOut', duration: 1 })
      .to(phone, { y: -3.4, ry: 1.6, s: 0.4, ease: 'power2.in', duration: 0.7 });
  }
  walk.to('#phone3d', { autoAlpha: 0, duration: 0.15, ease: 'none' }, '>-0.15');
  ScrollTrigger.create({ trigger: mobile() ? '.about' : '.journey', start: mobile() ? 'top 30%' : 'top 40%', onEnter: () => { phone.on = false; }, onLeaveBack: () => { phone.on = true; } });
  const nav = $('.nav');
  const solid = () => nav.classList.toggle('is-solid', scrollY > 80);
  addEventListener('scroll', solid, { passive: true }); solid();
  // The side rails step aside where the contact section shows the same links.
  ScrollTrigger.create({ trigger: '.contact', start: 'top 70%', onEnter: () => document.body.classList.add('rails-off'), onLeaveBack: () => document.body.classList.remove('rails-off') });
  ScrollTrigger.create({ trigger: '.about', start: 'top 60%', end: 'bottom 40%',
    onEnter: () => { touring = false; setScreen('calendar'); }, onEnterBack: () => { touring = false; setScreen('calendar'); }, onLeaveBack: () => { touring = true; } });
  ScrollTrigger.create({ trigger: '.do', start: 'top 55%', end: 'bottom 40%', onEnter: () => setScreen('manager'), onEnterBack: () => setScreen('manager') });

  if (reduce) return;
  const ease = 'expo.out';

  // About: the paragraph lights word by word, the facts count up.
  const words = SplitText.create('[data-words]', { type: 'words' });
  G.fromTo(words.words, { opacity: 0.16 }, { opacity: 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: '.about__text', start: 'top 80%', end: 'bottom 45%', scrub: 0.5 } });
  G.from('.about .kicker', { y: 16, autoAlpha: 0, duration: 0.8, ease, scrollTrigger: { trigger: '.about', start: 'top 70%', once: true } });
  $$('.about__facts dt').forEach((dt) => {
    const n = +dt.textContent, o = { v: 0 };
    G.to(o, { v: n, duration: 1.4, ease: 'power2.out', scrollTrigger: { trigger: dt, start: 'top 90%', once: true }, onUpdate: () => { dt.textContent = Math.round(o.v); } });
  });

  // What I do: the title slides in from both sides, the cards rise one after another.
  G.from('.do__title span:first-child', { xPercent: -30, autoAlpha: 0, duration: 1.2, ease, scrollTrigger: { trigger: '.do', start: 'top 70%', once: true } });
  G.from('.do__title span + span', { xPercent: 30, autoAlpha: 0, duration: 1.2, ease, delay: 0.1, scrollTrigger: { trigger: '.do', start: 'top 70%', once: true } });
  G.from('.card', { y: 60, autoAlpha: 0, duration: 1, stagger: 0.12, ease, scrollTrigger: { trigger: '.do__cards', start: 'top 80%', once: true } });

  // Journey: the line fills with the scroll, each step slides in from its side.
  G.from('.journey .section-title', { y: 40, autoAlpha: 0, duration: 1, ease, scrollTrigger: { trigger: '.journey', start: 'top 75%', once: true } });
  const jl = { trigger: '.journey__list', start: 'top 60%', end: 'bottom 60%', scrub: 0.6, invalidateOnRefresh: true };
  G.to('.journey__line i', { scaleY: 1, ease: 'none', scrollTrigger: jl });
  G.to('.journey__dot', { y: () => $('.journey__line').offsetHeight, ease: 'none', scrollTrigger: { ...jl } });
  $$('.step').forEach((s) => {
    G.from(s.children[0], { x: mobile() ? 0 : -50, y: mobile() ? 20 : 0, autoAlpha: 0, duration: 0.9, ease, scrollTrigger: { trigger: s, start: 'top 75%', once: true } });
    G.from(s.children[1], { scale: 0.6, autoAlpha: 0, duration: 0.9, ease, scrollTrigger: { trigger: s, start: 'top 75%', once: true } });
    G.from(s.children[2], { x: mobile() ? 0 : 50, y: mobile() ? 20 : 0, autoAlpha: 0, duration: 0.9, ease, scrollTrigger: { trigger: s, start: 'top 75%', once: true } });
  });

  // Work: the section holds still while the projects slide past sideways.
  const track = $('.work__track');
  const dist = () => track.scrollWidth - innerWidth + 40;
  // Its own progress bar: how far through the projects you are, and which one you're on.
  const bar = $('.work__bar i'), countEl = $('.work__count b'), hint = $('.work__hint');
  const projects = $$('.proj:not(.proj--more)').length;
  const showProgress = (p) => {
    G.set(bar, { scaleX: p });
    countEl.textContent = String(Math.min(projects, 1 + Math.floor(p * projects))).padStart(2, '0');
    hint.style.opacity = p > 0.97 ? 0 : 1;
  };
  G.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.work', start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1,
    onUpdate: (st) => showProgress(st.progress) } });
  G.from('.work__title', { y: 40, autoAlpha: 0, duration: 1, ease, scrollTrigger: { trigger: '.work', start: 'top 75%', once: true } });

  // Screens, tech, contact.
  G.from('.screens__head > *, .screens__search', { y: 40, autoAlpha: 0, duration: 1, stagger: 0.1, ease, scrollTrigger: { trigger: '.screens', start: 'top 75%', once: true } });
  G.from('.tech__title', { yPercent: 40, autoAlpha: 0, duration: 1.2, ease, scrollTrigger: { trigger: '.tech', start: 'top 75%', once: true } });
  G.from('.tech__wall li', { y: 80, z: -200, autoAlpha: 0, duration: 1, ease, stagger: { each: 0.025, from: 'center' }, scrollTrigger: { trigger: '.tech__wall', start: 'top 85%', once: true } });
  const wall = $('.tech__wall');
  if (fine) {
    const rx = G.quickTo(wall, 'rotationX', { duration: 0.8, ease: 'power3' });
    const ry = G.quickTo(wall, 'rotationY', { duration: 0.8, ease: 'power3' });
    $('.tech').addEventListener('pointermove', (e) => { const r = $('.tech').getBoundingClientRect(); rx(20 - ((e.clientY - r.top) / r.height - 0.5) * 14); ry(((e.clientX - r.left) / r.width - 0.5) * 18); });
    $('.tech').addEventListener('pointerleave', () => { rx(20); ry(0); });
  }
  const cname = SplitText.create('.contact__name span', { type: 'chars', mask: 'chars' });
  G.from(cname.chars, { yPercent: 110, duration: 1, stagger: 0.02, ease, scrollTrigger: { trigger: '.contact', start: 'top 70%', once: true } });
  G.from('.contact__info > *, .contact__social li', { y: 30, autoAlpha: 0, duration: 0.9, stagger: 0.07, ease, scrollTrigger: { trigger: '.contact__grid', start: 'top 85%', once: true } });

  addEventListener('load', () => ScrollTrigger.refresh());
}
