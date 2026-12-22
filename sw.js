// Guarda o app no celular para abrir sem internet. Os registros ficam com o Firebase, não aqui.
const VERSAO = 'manutencao-1f3a9346cb';
const ARQUIVOS = ["./","firebase-config.js","manifest.webmanifest","icon-192.png","assets/index-CycMX-hS.js","assets/browser-BkkkfK2h.js","assets/exceljs.min-CFBEPRBV.js","assets/html2canvas-0ekTaWYf.js","assets/index.es-Kys_8dng.js","assets/jspdf.es.min-CT6vZaaE.js","assets/jspdf.plugin.autotable-BtKSFWL8.js","assets/purify.es-BKhw-OoW.js","assets/index-CYJ5E4gI.css"];
self.addEventListener('install', (e) => e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('manutencao-') && k !== VERSAO).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.includes('/assets/')) { e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request))); return; }
  // página e configuração: internet primeiro (4 s), cópia guardada depois
  e.respondWith((async () => {
    const c = await caches.open(VERSAO);
    const guardado = () => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true });
    try {
      const r = await Promise.race([fetch(e.request), new Promise((_, n) => setTimeout(n, 4000))]);
      if (r.ok) c.put(e.request.mode === 'navigate' ? './' : e.request, r.clone());
      return r;
    } catch { return (await guardado()) || Response.error(); }
  })());
});
