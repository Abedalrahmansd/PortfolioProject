// Home page: a real phone showing real app screens follows the visitor down the page.
const { $, $$, reduce, fine } = window.site;
const site = window.site;
const IMG = '/images/apps/';
// Stacked = phones and portrait tablets: the 3D phone leaves with the hero instead of walking beside text.
const mobile = () => innerWidth <= 760 || (innerWidth <= 1100 && innerHeight > innerWidth);
const G = window.gsap;

// Shots that exist in both themes: "app/name" or "app/dark-name|light-name".
const variant = (shot, theme, w) => {
  const [d, l] = shot.split('|');
  return `${IMG}${theme === 'light' ? `${l || d}-light` : `${d}-dark`}-${w}.webp`;
};
function swapShots(theme) { $$('img[data-shot]').forEach((img) => { img.src = variant(img.dataset.shot, theme, 360); }); }
swapShots(site.theme());
site.onTheme(swapShots);


// ── Tech wall: real logos (simple-icons) ──
const TECH = [['flutter', 'Flutter'], ['dart', 'Dart'], ['android', 'Android'], ['firebase', 'Firebase'], ['nodedotjs', 'Node.js'], ['express', 'Express'], ['laravel', 'Laravel'], ['socketdotio', 'Socket.io'],
  ['mysql', 'MySQL'], ['mongodb', 'MongoDB'], ['sqlite', 'SQLite'], ['jsonwebtokens', 'JWT'], ['docker', 'Docker'], ['caddy', 'Caddy'], ['cloudflare', 'Cloudflare'], ['linux', 'Linux'],
  ['git', 'Git'], ['github', 'GitHub'], ['claude', 'Claude'], ['googlegemini', 'Gemini'], ['php', 'PHP', 1], ['python', 'Python', 1], ['arduino', 'Arduino', 1], ['resend', 'Resend']];
$('#tech-wall').innerHTML = TECH.map(([s, n, small]) => `<li${small ? ' class="is-small"' : ''}><i class="ico" style="--i:url(https://cdn.jsdelivr.net/npm/simple-icons@13.21.0/icons/${s}.svg)"></i>${n}</li>`).join('');

// ── Look inside SSociety: search the real screens ──
const PHONE = [['01-timetable', 'Timetable', 'week schedule lessons class student'], ['02-chat-room', 'Class chat', 'chat message messages anonymous question poll study student'],
  ['03-pilot', 'Pilot, the AI helper', 'ai helper pilot study quiz gemini student'], ['04-calendar', 'Home with calendar', 'calendar month homework assignments student'],
  ['05-chats', 'All chats', 'chats chat messages list groups student'], ['06-files', 'Files', 'files pdf documents subjects student'],
  ['07-home', 'Today', 'home today homework assignments coming up student'], ['08-manager', 'School home', 'manager admin school phone'],
  ['09-manager-users', 'Users', 'manager admin users students phone'], ['10-you', 'Profile', 'you profile settings account student']];
const WIDE = [['20-panel-dashboard', 'Manager panel: dashboard', 'manager admin panel dashboard school'], ['21-panel-users', 'Manager panel: users', 'manager admin panel users students'],
  ['22-panel-classes', 'Manager panel: classes', 'manager admin panel classes'], ['23-panel-grades', 'Manager panel: grades', 'manager admin panel grades'],
  ['24-panel-import', 'Manager panel: CSV import', 'manager admin panel import csv sign-in codes'], ['25-student-home', 'Home on a computer', 'home today student calendar'],
  ['26-student-chats', 'Chats on a computer', 'chat chats messages student'], ['28-student-timetable', 'Timetable on a computer', 'timetable week schedule student']];
const SCREENS = [
  ...PHONE.flatMap(([f, t, k]) => ['dark', 'light'].map((th) => ({ f: `${f}-${th}`, t, k, th }))),
  { f: '11-welcome-light', t: 'Welcome', k: 'welcome sign up start join', th: 'light' },
  { f: '12-home-arabic-dark', t: 'Home in Arabic', k: 'arabic rtl home today', th: 'dark', both: 1 },
  { f: '13-chats-arabic-dark', t: 'Chats in Arabic', k: 'arabic rtl chats chat', th: 'dark', both: 1 },
  ...WIDE.flatMap(([f, t, k]) => ['dark', 'light'].map((th) => ({ f: `${f}-${th}`, t, k, th, wide: 1 }))),
  { f: '27-welcome-light', t: 'Welcome on a computer', k: 'welcome sign up start join', th: 'light', wide: 1 },
];
const STOP = new Set(['in', 'mode', 'the', 'a', 'of', 'screen', 'screens', 'app', 'page', 'with', 'show', 'me', 'and', 'theme', 'on', 'for', 'view']);
const ALIAS = { schedule: 'timetable', calender: 'calendar', message: 'chat', messages: 'chat', admin: 'manager', ai: 'ai', bot: 'ai', profile: 'profile', settings: 'profile', computer: 'desktop', laptop: 'desktop', web: 'desktop', mobile: 'phone', night: 'dark', day: 'light', homework: 'homework', signup: 'sign' };
const text = (s) => `${s.t} ${s.k} ${s.th} ${s.wide ? 'desktop panel' : 'phone'}`.toLowerCase();
function find(q) {
  const terms = [...new Set(q.toLowerCase().replace(/[^a-z\s-]/g, ' ').split(/\s+/).filter((t) => t && !STOP.has(t)).map((t) => ALIAS[t] || t))];
  const wantsTheme = terms.some((t) => t === 'dark' || t === 'light');
  // Unless asked for a theme, show each screen once, in the theme the visitor is using.
  const pool = wantsTheme ? SCREENS : SCREENS.filter((s) => s.both || s.th === site.theme() || !SCREENS.some((o) => o !== s && o.t === s.t));
  if (!terms.length) return { hits: pool.slice(0, 6), all: true };
  const scored = pool.map((s) => ({ s, n: terms.filter((t) => text(s).includes(t)).length })).filter((x) => x.n);
  const best = Math.max(0, ...scored.map((x) => x.n));
  return { hits: scored.filter((x) => x.n === best).map((x) => x.s), partial: best < terms.length };
}
const input = $('#q'), grid = $('#search-results'), count = $('#search-count');
const MAX = 8;
let shown = [];
function render() {
  const q = input.value.trim();
  const { hits, partial, all } = find(q);
  shown = hits;
  grid.replaceChildren(...hits.slice(0, MAX).map((s, i) => {
    const li = document.createElement('li');
    if (s.wide) li.className = 'is-wide';
    li.innerHTML = `<button type="button" data-i="${i}"><img src="${IMG}ssociety/${s.f}-${s.wide ? 720 : 360}.webp" width="${s.wide ? 720 : 360}" height="${s.wide ? 450 : 800}" alt="SSociety: ${s.t}" loading="lazy"><span><strong>${s.t}</strong>${s.wide ? 'Computer' : 'Phone'} · ${s.th}</span></button>`;
    return li;
  }));
  count.textContent = all ? 'Showing a few. Type to search them all.' : !hits.length ? `Nothing matches “${q}”. Try chat, timetable, files or manager.`
    : `${hits.length} screen${hits.length > 1 ? 's' : ''} ${partial ? 'come close' : 'match'}${hits.length > MAX ? ` · showing ${MAX}, open one to browse all` : ''}`;
  if (!reduce) G.from(grid.children, { y: 26, autoAlpha: 0, duration: 0.5, stagger: 0.05, ease: 'power3.out', overwrite: true });
}
let st;
input.addEventListener('input', () => { clearTimeout(st); st = setTimeout(render, 120); });
$('.screens__search').addEventListener('submit', (e) => { e.preventDefault(); render(); });
$$('.screens__chips button').forEach((b) => b.addEventListener('click', () => { input.value = b.dataset.q; render(); }));
render();
site.onTheme(render);

const viewer = $('#viewer');
let vi = 0;
function show(i) {
  vi = (i + shown.length) % shown.length;
  const s = shown[vi];
  viewer.classList.toggle('viewer--wide', !!s.wide);
  $('.viewer__img', viewer).src = `${IMG}ssociety/${s.f}-${s.wide ? 1440 : 720}.webp`;
  $('.viewer__img', viewer).alt = `SSociety: ${s.t}`;
  $('.viewer__caption', viewer).textContent = `${s.t} · ${vi + 1}/${shown.length}`;
}
grid.addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b) { show(+b.dataset.i); viewer.showModal(); } });
viewer.addEventListener('click', (e) => { const s = e.target.closest('[data-step]'); if (s) show(vi + +s.dataset.step); else if (e.target === viewer) viewer.close(); });
viewer.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') show(vi + 1); if (e.key === 'ArrowLeft') show(vi - 1); });

// ── The 3D phone ──
// Each key: the dark shot and the light shot (apps with one theme use the same for both).
const PHONE_SCREENS = {
  timetable: ['ssociety/01-timetable-dark', 'ssociety/01-timetable-light'],
  onhand: ['onhand/01-home', 'onhand/01-home'],
  notes: ['notes/03-notes-list-dark', 'notes/09-notes-list-light'],
  sharara: ['sharara/02-home-feed-dark', 'sharara/02-home-feed-dark'],
  chat: ['ssociety/02-chat-room-dark', 'ssociety/02-chat-room-light'],
  pilot: ['ssociety/03-pilot-dark', 'ssociety/03-pilot-light'],
};
const loadBar = $('.loader__bar i'), loadN = $('#load-n');
const progress = { v: 0 };
const setProgress = (p) => G.to(progress, { v: p, duration: 0.4, ease: 'power2.out', onUpdate: () => { loadN.textContent = Math.round(progress.v * 100); G.set(loadBar, { scaleX: progress.v }); } });

const phone = { x: 0, y: 0, ry: 0, rz: 0, s: 1, lift: 0, on: true };   // driven by the scroll; off = stop drawing
site.phone = phone;                                                       // handy for checking it from the console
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

  // A modern Android phone, sized around the screenshots (1080 × 2400, so 9:20):
  // screen 0.92 × 2.044, an even black bezel, corners that follow the body, a punch-hole camera.
  const SW = 0.92, SH = 2.044, BZ = 0.034;              // screen size, bezel
  const BW = SW + BZ * 2, BH = SH + BZ * 2, BR = 0.135;   // body outline and corner radius
  const SR = 0.075;                                       // tighter than the body: the shots are square-cornered
  const rounded = (w, h, r) => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.absarc(w / 2 - r, -h / 2 + r, r, -Math.PI / 2, 0);
    s.lineTo(w / 2, h / 2 - r); s.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2); s.lineTo(-w / 2 + r, h / 2);
    s.absarc(-w / 2 + r, h / 2 - r, r, Math.PI / 2, Math.PI); s.lineTo(-w / 2, -h / 2 + r); s.absarc(-w / 2 + r, -h / 2 + r, r, Math.PI, Math.PI * 1.5);
    return s;
  };
  const group = new THREE.Group();

  // Body: a metal band around the sides, a frosted glass back; the front is black glass.
  const BEV = 0.016, DEPTH = 0.058, T = DEPTH + BEV * 2;    // total thickness ≈ 0.09
  const bodyGeo = new THREE.ExtrudeGeometry(rounded(BW - BEV * 2, BH - BEV * 2, BR - BEV), { depth: DEPTH, bevelEnabled: true, bevelThickness: BEV, bevelSize: BEV, bevelSegments: 8, curveSegments: 24 });
  bodyGeo.translate(0, 0, -DEPTH / 2);
  const backMat = new THREE.MeshPhysicalMaterial({ color: 0x0f2a1c, metalness: 0.1, roughness: 0.55, clearcoat: 0.6, clearcoatRoughness: 0.5 });
  const frameMat = new THREE.MeshPhysicalMaterial({ color: 0x2b302e, metalness: 1, roughness: 0.32 });
  group.add(new THREE.Mesh(bodyGeo, [backMat, frameMat]));
  const FRONT = T / 2 + 0.0005;
  const glass = new THREE.Mesh(new THREE.ShapeGeometry(rounded(BW - 0.012, BH - 0.012, BR - 0.006), 24),
    new THREE.MeshPhysicalMaterial({ color: 0x030405, roughness: 0.08, metalness: 0, clearcoat: 1 }));
  glass.position.z = FRONT; group.add(glass);

  // Side buttons on the right: power, then the volume rocker above it.
  const btnMat = frameMat;
  const power = new THREE.Mesh(new RoundedBoxGeometry(0.02, 0.15, 0.034, 3, 0.009), btnMat); power.position.set(BW / 2 + 0.004, 0.42, 0); group.add(power);
  const volume = new THREE.Mesh(new RoundedBoxGeometry(0.02, 0.3, 0.034, 3, 0.009), btnMat); volume.position.set(BW / 2 + 0.004, 0.0, 0); group.add(volume);
  // The back: a camera bar across the top, so it still reads as a phone when it turns.
  const visorMat = new THREE.MeshPhysicalMaterial({ color: 0x1b201e, metalness: 1, roughness: 0.25 });
  const visor = new THREE.Mesh(new RoundedBoxGeometry(BW - 0.06, 0.2, 0.04, 4, 0.018), visorMat);
  visor.position.set(0, BH / 2 - 0.28, -T / 2 - 0.01); group.add(visor);
  const lensMat = new THREE.MeshPhysicalMaterial({ color: 0x020303, roughness: 0.05, clearcoat: 1 });
  [-0.2, -0.04].forEach((x) => {
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.052, 32), lensMat);
    lens.position.set(x, BH / 2 - 0.28, -T / 2 - 0.031); lens.rotation.y = Math.PI; group.add(lens);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.052, 0.064, 32), frameMat);
    ring.position.set(x, BH / 2 - 0.28, -T / 2 - 0.0312); ring.rotation.y = Math.PI; group.add(ring);
  });

  const rim = new THREE.PointLight(0x5ee39a, 18, 8); rim.position.set(-2, 1.2, -1.5); scene.add(rim);
  const key = new THREE.PointLight(0xffffff, 10, 10); key.position.set(2.5, 2, 3); scene.add(key);
  const fill = new THREE.PointLight(0xffffff, 6, 8); fill.position.set(1.5, 0.5, -3); scene.add(fill);
  scene.add(new THREE.AmbientLight(0xffffff, 0.25));

  // Screen: rounded like the glass around it, the screenshot mapped edge to edge.
  const sg = new THREE.ShapeGeometry(rounded(SW, SH, SR), 24);
  const pos = sg.attributes.position, uv = sg.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + SW / 2) / SW, (pos.getY(i) + SH / 2) / SH);
  const screenA = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false }));
  const screenB = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, toneMapped: false }));
  screenA.position.z = FRONT + 0.0005; screenB.position.z = FRONT + 0.001;
  group.add(screenA, screenB);
  // Punch-hole camera, centred in the status bar where Android leaves room for it.
  // Drawn after the (transparent) screens; it faces forward only, so it never shows through the back.
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.019, 32), new THREE.MeshBasicMaterial({ color: 0x010101, transparent: true, depthTest: false, toneMapped: false }));
  hole.renderOrder = 5;
  hole.position.set(0, SH / 2 - 0.04, FRONT + 0.002); group.add(hole);
  // A faint sheen on the glass that slides as the phone turns.
  const sheenCanvas = document.createElement('canvas'); sheenCanvas.width = 64; sheenCanvas.height = 256;
  const sc = sheenCanvas.getContext('2d');
  const grad = sc.createLinearGradient(0, 0, 64, 256);
  grad.addColorStop(0, 'rgba(255,255,255,0)'); grad.addColorStop(0.42, 'rgba(255,255,255,0)'); grad.addColorStop(0.5, 'rgba(255,255,255,1)'); grad.addColorStop(0.62, 'rgba(255,255,255,0)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
  sc.fillStyle = grad; sc.fillRect(0, 0, 64, 256);
  const sheenTex = new THREE.CanvasTexture(sheenCanvas);
  sheenTex.wrapS = THREE.RepeatWrapping;
  const sheen = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ map: sheenTex, transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  sheen.position.z = FRONT + 0.003; sheen.renderOrder = 6; group.add(sheen);
  scene.add(group);

  // Textures per theme; the current theme's load first (the loader counts them), the other on demand.
  const loader = new THREE.TextureLoader();
  const cache = {};
  const load = (file) => cache[file] || (cache[file] = new Promise((res) => {
    loader.load(`${IMG}${file}-720.webp`, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); res(t); }, undefined, () => res(null));
  }));
  const keys = Object.keys(PHONE_SCREENS);
  const tex = { dark: {}, light: {} };
  const loadTheme = (th) => Promise.all(keys.map(async (k) => { tex[th][k] = await load(PHONE_SCREENS[k][th === 'light' ? 1 : 0]); }));
  let done = 0;
  const first = site.theme();
  await Promise.all(keys.map(async (k) => { tex[first][k] = await load(PHONE_SCREENS[k][first === 'light' ? 1 : 0]); setProgress(++done / keys.length * 0.95); }));
  let current = 'timetable', front = screenA, back = screenB;
  screenA.material.map = tex[first][current]; screenA.material.needsUpdate = true;
  const fadeTo = (t) => {
    if (!t) return;
    back.material.map = t; back.material.needsUpdate = true;
    G.killTweensOf([front.material, back.material]);
    G.to(back.material, { opacity: 1, duration: 0.5, ease: 'power2.out' });
    G.to(front.material, { opacity: 0, duration: 0.5, ease: 'power2.out' });
    back.position.z = 0.051; front.position.z = 0.0505;
    [front, back] = [back, front];
  };
  setScreen = (k) => { if (k === current) return; current = k; fadeTo(tex[site.theme()][k]); };
  // Light/dark: the screen follows the site; the phone goes from graphite and cedar green
  // to silver aluminium and a pale sage back. The front stays black glass, like a real phone.
  const look3d = (th) => {
    const light = th === 'light';
    frameMat.color.set(light ? 0xc4cbc7 : 0x2b302e);
    backMat.color.set(light ? 0xb9cbbf : 0x0f2a1c);
    visorMat.color.set(light ? 0xa9b2ad : 0x1b201e);
    rim.color.set(light ? 0x8fe0b4 : 0x5ee39a);
  };
  look3d(first);
  site.onTheme(async (th) => { look3d(th); await loadTheme(th); fadeTo(tex[th][current]); });

  // Pointer: the phone turns toward the cursor, gently.
  const ptr = { x: 0, y: 0 }, look = { x: 0, y: 0 };
  addEventListener('pointermove', (e) => { ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = e.clientY / innerHeight * 2 - 1; });

  function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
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
    sheenTex.offset.x = -(group.rotation.y * 0.35 + group.rotation.x * 0.2);
    renderer.render(scene, camera);
  });
  return true;
}

// ── Motion: load, then scroll ──
G.registerPlugin(ScrollTrigger, SplitText);
const hideLoader = () => G.to('.loader', { yPercent: -100, duration: 0.9, ease: 'expo.inOut', onComplete: () => { $('.loader')?.remove(); } });

const ready = Promise.all([
  buildPhone().catch((e) => { console.warn('3D phone unavailable', e); $('#phone3d').remove(); return false; }),
  document.fonts.ready,
  new Promise((r) => setTimeout(r, 900)),
]);
const failsafe = setTimeout(() => { setProgress(1); hideLoader(); intro(); }, 7000);
let introDone = false;
ready.then(() => { clearTimeout(failsafe); setProgress(1); setTimeout(() => { hideLoader(); intro(); }, 350); });

function intro() {
  if (introDone) return; introDone = true;
  document.documentElement.classList.add('is-ready');
  const name = SplitText.create('.hero__name .line > span', { type: 'chars', mask: 'chars' });
  const tl = G.timeline({ delay: 0.45, defaults: { ease: 'expo.out' } });
  if (!reduce) {
    tl.from(phone, { lift: -2.6, s: 0.6, ry: -Math.PI * 1.15, duration: 1.8, ease: 'expo.out' }, 0)
      .from(name.chars, { yPercent: 110, duration: 1.1, stagger: 0.03 }, 0.15)
      .from('[data-in], .hero__role-a', { y: 20, autoAlpha: 0, duration: 0.9, stagger: 0.08 }, 0.5)
      .from('.hero__role-b', { yPercent: 60, autoAlpha: 0, duration: 1 }, 0.55)
      .from('.nav > *, .rail', { y: -14, autoAlpha: 0, duration: 0.8, stagger: 0.06 }, 0.7)
      .from('.sky', { autoAlpha: 0, duration: 2, ease: 'power2.out' }, 0);
  }
  tl.add(scrollScenes, 0.2);
}

function scrollScenes() {
  // Hero: the role word cycles; the phone tours the four apps on its own.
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
  const tour = ['timetable', 'onhand', 'notes', 'sharara'];
  let ti = 0, touring = true;
  setInterval(() => { if (touring) setScreen(tour[++ti % tour.length]); }, 2600);

  // The phone's walk down the page: hero centre → beside "about" → under "what I do" → away.
  // On a phone the 3D phone leaves with the hero, so it never sits on top of text you are reading.
  const walk = mobile()
    ? G.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 30%', scrub: 0.8 } })
    : G.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', endTrigger: '.build', end: 'top 40%', scrub: 1.2 } });
  if (mobile()) {
    walk.to(phone, { y: 2.2, s: 0.7, ry: 0.9, ease: 'power1.in', duration: 1 });
  } else {
    walk.to(phone, { x: -1.45, ry: 0.42, rz: -0.05, s: 1.04, ease: 'power1.inOut', duration: 1 })
      .to(phone, { x: -1.5, y: -0.55, ry: 0.8, rz: 0.04, s: 0.74, ease: 'power1.inOut', duration: 1 })
      .to(phone, { y: -3.4, ry: 1.6, s: 0.4, ease: 'power2.in', duration: 0.7 });
  }
  walk.to('#phone3d', { autoAlpha: 0, duration: 0.15, ease: 'none' }, '>-0.15');
  ScrollTrigger.create({ trigger: mobile() ? '.about' : '.build', start: mobile() ? 'top 30%' : 'top 40%', onEnter: () => { phone.on = false; }, onLeaveBack: () => { phone.on = true; } });
  // The side rails step aside where the contact section shows the same links.
  ScrollTrigger.create({ trigger: '.contact', start: 'top 70%', onEnter: () => document.body.classList.add('rails-off'), onLeaveBack: () => document.body.classList.remove('rails-off') });
  ScrollTrigger.create({ trigger: '.about', start: 'top 60%', end: 'bottom 40%',
    onEnter: () => { touring = false; setScreen('chat'); }, onEnterBack: () => { touring = false; setScreen('chat'); }, onLeaveBack: () => { touring = true; } });
  ScrollTrigger.create({ trigger: '.do', start: 'top 55%', end: 'bottom 40%', onEnter: () => setScreen('pilot'), onEnterBack: () => setScreen('pilot') });

  if (reduce) return;
  const ease = 'expo.out';

  // About: the paragraphs light word by word, the facts count up, the photo frame opens.
  $$('[data-words]').forEach((p) => {
    const words = SplitText.create(p, { type: 'words' });
    G.fromTo(words.words, { opacity: 0.16 }, { opacity: 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: p, start: 'top 80%', end: 'bottom 45%', scrub: 0.5 } });
  });
  G.from('.about__top > *', { y: 16, autoAlpha: 0, scale: 0.9, duration: 0.8, stagger: 0.1, ease, scrollTrigger: { trigger: '.about', start: 'top 70%', once: true } });
  $$('.about__facts dt').forEach((dt) => {
    const n = +dt.textContent, o = { v: 0 };
    G.to(o, { v: n, duration: 1.6, ease: 'power2.out', scrollTrigger: { trigger: dt, start: 'top 90%', once: true }, onUpdate: () => { dt.textContent = Math.round(o.v); } });
  });

  // What I do: the title slides in from both sides, the cards rise one after another.
  G.from('.do__title span:first-child', { xPercent: -30, autoAlpha: 0, duration: 1.2, ease, scrollTrigger: { trigger: '.do', start: 'top 70%', once: true } });
  G.from('.do__title span + span', { xPercent: 30, autoAlpha: 0, duration: 1.2, ease, delay: 0.1, scrollTrigger: { trigger: '.do', start: 'top 70%', once: true } });
  G.from('.card', { y: 60, autoAlpha: 0, duration: 1, stagger: 0.12, ease, scrollTrigger: { trigger: '.do__cards', start: 'top 80%', once: true } });

  // How I build: the four steps arrive in order while a line draws under them.
  const bt = G.timeline({ scrollTrigger: { trigger: '.build', start: 'top 65%', once: true } });
  bt.from('.build .section-title', { y: 40, autoAlpha: 0, duration: 1, ease })
    .from('.build__steps li', { y: 50, autoAlpha: 0, duration: 0.9, stagger: 0.14, ease }, 0.2)
    .from('.build__steps b', { scale: 0.4, duration: 0.8, stagger: 0.14, ease: 'back.out(2)' }, 0.3);
  G.to('.build__line i', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.build__steps', start: 'top 75%', end: 'bottom 45%', scrub: 0.6 } });

  // Journey: the line fills with the scroll, each step slides in from its side.
  G.from('.journey .section-title', { y: 40, autoAlpha: 0, duration: 1, ease, scrollTrigger: { trigger: '.journey', start: 'top 75%', once: true } });
  const jl = { trigger: '.journey__list', start: 'top 60%', end: 'bottom 60%', scrub: 0.6, invalidateOnRefresh: true };
  G.to('.journey__line i', { scaleY: 1, ease: 'none', scrollTrigger: jl });
  G.to('.journey__dot', { y: () => $('.journey__line').offsetHeight, ease: 'none', scrollTrigger: { ...jl } });
  $$('.step').forEach((s) => {
    const m = mobile();
    G.from(s.children[0], { x: m ? 0 : -50, y: m ? 20 : 0, autoAlpha: 0, duration: 0.9, ease, scrollTrigger: { trigger: s, start: 'top 75%', once: true } });
    G.from(s.children[1], { scale: 0.6, autoAlpha: 0, duration: 0.9, ease, scrollTrigger: { trigger: s, start: 'top 75%', once: true } });
    G.from(s.children[2], { x: m ? 0 : 50, y: m ? 20 : 0, autoAlpha: 0, duration: 0.9, ease, scrollTrigger: { trigger: s, start: 'top 75%', once: true } });
  });

  // Work: the section holds still while the projects slide past sideways; the screens fan out as each card arrives.
  const track = $('.work__track');
  const dist = () => track.scrollWidth - innerWidth + 40;
  const bar = $('.work__bar i'), countEl = $('.work__count b'), hint = $('.work__hint');
  const cards = $$('.proj:not(.proj--more)');
  const showProgress = (p) => {
    G.set(bar, { scaleX: p });
    hint.style.opacity = p > 0.97 ? 0 : 1;
  };
  // The card nearest the middle of the screen is the one you're on (checked as the track actually moves).
  const showCard = () => {
    let on = 0, best = Infinity;
    cards.forEach((c, i) => { const r = c.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - innerWidth / 2); if (d < best) { best = d; on = i; } });
    countEl.textContent = String(on + 1).padStart(2, '0');
  };
  const slide = G.to(track, { x: () => -dist(), ease: 'none', onUpdate: showCard, scrollTrigger: { trigger: '.work', start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1,
    onUpdate: (s) => showProgress(s.progress) } });
  $$('.proj__visual').forEach((v) => {
    G.from(v, { clipPath: 'inset(100% 0% 0% 0% round 14px)', duration: 1.1, ease, scrollTrigger: { trigger: v, containerAnimation: slide, start: 'left 90%', once: true } });
  });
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
  G.from('.contact__lead, .contact__info > *, .contact__social li', { y: 30, autoAlpha: 0, duration: 0.9, stagger: 0.07, ease, scrollTrigger: { trigger: '.contact__lead', start: 'top 90%', once: true } });

  addEventListener('load', () => ScrollTrigger.refresh());
}
