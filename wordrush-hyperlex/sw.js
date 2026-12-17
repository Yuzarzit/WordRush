/* Service worker: guarda el juego en el dispositivo para que funcione sin conexión.
   Estrategia: responde con lo guardado y actualiza en segundo plano (la siguiente visita ya tiene la versión nueva). */
const CACHE = "wordrush-1.0.0";
const FILES = ["./", "index.html", "manifest.webmanifest", "css/style.css", "icons/icon-192.png", "icons/icon-512.png",
  "js/config.js", "js/words.js", "js/audio.js", "js/store.js", "js/game.js", "js/ui.js", "js/main.js", "data/dict-en.js", "data/dict-es.js"];

self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request);
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
