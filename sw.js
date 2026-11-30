// Offline support for abedalrahman.dev.
// Pages: network first; with no connection, the saved copy of that page, else /offline.html.
// CSS, JS, images and fonts: served from the saved copy at once and refreshed in the background
// (the site versions its CSS/JS with ?v=, so a new version is a new address).
// Big downloads (PDFs, APKs) are never saved.
const PAGES = 'pages-v1';
const ASSETS = 'assets-v1';
const OFFLINE = '/offline.html';
const CDNS = ['cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(PAGES).then((c) => c.add(new Request(OFFLINE, { cache: 'reload' }))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== PAGES && k !== ASSETS).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const isAsset = (url) => (url.origin === location.origin && /^\/(css|js|images)\//.test(url.pathname)) || CDNS.includes(url.hostname);

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (req.mode === 'navigate' && url.origin === location.origin) {
    e.respondWith(fetch(req).then((res) => {
      if (res.ok && res.type === 'basic' && url.pathname !== '/404' && url.pathname !== '/404.html') { const copy = res.clone(); caches.open(PAGES).then((c) => c.put(url.pathname, copy)); }
      return res;
    }).catch(() => caches.match(url.pathname, { cacheName: PAGES }).then((hit) => hit || caches.match(OFFLINE, { cacheName: PAGES }))));
    return;
  }

  if (isAsset(url)) {
    e.respondWith(caches.open(ASSETS).then((c) => c.match(req).then((hit) => {
      const fresh = fetch(req).then((res) => {
        if (res.ok || res.type === 'opaque') {
          c.put(req, res.clone());
          // A new ?v= of the same file replaces the old one instead of piling up.
          if (url.origin === location.origin && url.search) c.keys().then((ks) => ks.forEach((k) => { const u = new URL(k.url); if (u.pathname === url.pathname && u.search !== url.search) c.delete(k); }));
        }
        return res;
      });
      if (hit) { e.waitUntil(fresh.catch(() => {})); return hit; }
      return fresh;
    })));
  }
});
