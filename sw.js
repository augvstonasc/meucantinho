/* Service worker do Meu cantinho.
   Ao publicar uma versão nova, troque o número em V para todo mundo receber a atualização. */
const V = 'cantinho-v10';
const FONTES = 'cantinho-fontes';
const FOTOS = 'cantinho-fotos'; // fotos do moodboard, guardadas pela própria página
const SHELL = [
  './', './index.html', './config.js', './vendor/supabase.js', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => ![V, FONTES, FOTOS].includes(k)).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const timeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);

async function staleWhileRevalidate(req, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(req, { ignoreSearch: cacheName === V });
  const net = fetch(req).then(res => {
    if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
    return res;
  }).catch(() => hit || Response.error());
  return hit || net;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Abrir o app: tenta a versão nova na rede; sem internet, usa a guardada.
  if (req.mode === 'navigate' && url.origin === location.origin) {
    e.respondWith((async () => {
      try {
        const res = await timeout(fetch(req), 4000);
        if (res.ok) (await caches.open(V)).put('./index.html', res.clone());
        return res;
      } catch (err) {
        return (await caches.match('./index.html')) || (await caches.match('./')) || Response.error();
      }
    })());
    return;
  }

  // Arquivos do próprio app (ícones, scripts)
  if (url.origin === location.origin) {
    e.respondWith(staleWhileRevalidate(req, V));
    return;
  }

  // Fontes do Google
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(staleWhileRevalidate(req, FONTES));
    return;
  }

  // Supabase e o resto: sempre direto na rede (os dados ficam no localStorage da página).
});
