// Recetario de Teresa: funciona sin conexión. Sube VERSION al cambiar archivos.
const VERSION = "recetario-v13";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./recetas.json", "./rellenos.json", "./icon-192.png", "./icon-512.png", "./icon-180.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return; // GitHub y fuentes: siempre red
  const isPage = e.request.mode === "navigate" || u.pathname.endsWith(".html") || u.pathname.endsWith(".json");
  if (isPage) {
    // red primero (para recibir actualizaciones), caché si no hay conexión
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match("./index.html"))));
  } else {
    // fotos e iconos: caché primero
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const c = res.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); return res; })));
  }
});
