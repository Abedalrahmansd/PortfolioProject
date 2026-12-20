// MegaCraft guide: copy a server address with one tap.
(() => {
  const { $$, say } = window.site;
  $$('[data-copy-addr]').forEach((b) => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copyAddr); say('تم نسخ العنوان'); }
    catch { say(b.dataset.copyAddr); }
  }));
})();
