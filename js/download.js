// Download page: reads /dl/releases.json (on the server, next to the APKs) and fills each app's card.
// Publishing a release = upload the APK and update that JSON (see infra tools/publish-apk.sh). No site deploy needed.
(() => {
  const { $, $$ } = window.site;
  const mb = (bytes) => `${(bytes / 1048576).toFixed(1)} MB`;
  const day = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function qr(url) {
    if (!window.qrcode) return '';
    const q = window.qrcode(0, 'M'); q.addData(url); q.make();
    return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
  }

  fetch('/dl/releases.json', { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (!data) return;
      $$('[data-app]').forEach((card) => {
        const rel = data.apps?.[card.dataset.app];
        if (!rel?.file) return;
        const url = new URL(`/dl/${rel.file}`, location.origin).href;
        card.classList.remove('app--soon');
        $('[data-meta]', card).innerHTML = [`Version ${esc(rel.version)}`, rel.size && mb(rel.size), rel.date && day(rel.date), rel.minAndroid && `Android ${esc(rel.minAndroid)}+`]
          .filter(Boolean).map((t) => `<span>${t}</span>`).join('');
        const get = $('[data-get]', card);
        get.href = url; get.setAttribute('download', '');
        get.innerHTML = 'Download APK <span aria-hidden="true">↓</span>';
        const code = qr(url);
        if (code) get.insertAdjacentHTML('afterend', `<div class="app__qr" role="img" aria-label="QR code for the ${esc(card.querySelector('h2').textContent)} download">${code}</div><p class="app__qr-note">Scan with your phone</p>`);
        const history = [{ version: rel.version, date: rel.date, notes: rel.notes }, ...(rel.history || [])].filter((h) => h.notes?.length);
        if (history.length) {
          card.insertAdjacentHTML('beforeend', `<details><summary>What’s new in ${esc(rel.version)}</summary><div class="app__notes">${history.map((h) => `<div><h3>${esc(h.version)}${h.date ? ` · ${day(h.date)}` : ''}</h3><ul>${h.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul></div>`).join('')}</div></details>`);
        }
        if (rel.sha256) $('[data-meta]', card).insertAdjacentHTML('beforeend', `<span title="SHA-256 of the APK">SHA-256 ${esc(rel.sha256.slice(0, 12))}…</span>`);
      });
    })
    .catch(() => {});
})();
