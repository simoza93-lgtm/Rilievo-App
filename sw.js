// Rilievo: funziona anche senza rete. La pagina si prende prima dalla rete (così arrivano gli aggiornamenti), se manca la rete dalla copia salvata.
const CACHE = 'rilievo-v2';
const FILES = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-192.png', './icons/maskable-512.png', './icons/apple-180.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') {
    // rete lenta o pagina d'errore: dopo 4 secondi (o subito se il sito risponde male) si apre la copia salvata; la copia buona non si sovrascrive con un errore
    const rete = fetch(r, {cache:'no-cache'}).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', cp)); } return res; }), lenta = new Promise(ok => setTimeout(ok, 4000, null));
    e.waitUntil(rete.catch(() => {}));
    e.respondWith(Promise.race([rete, lenta]).then(res => (res && res.ok) ? res : caches.match('./index.html').then(h => h || res || rete)).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; })));
});
