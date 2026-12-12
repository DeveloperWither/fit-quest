// Fit Quest offline support. Bump CACHE on every deploy.
const CACHE = "fitquest-v7";
const FILES = ["./", "index.html", "manifest.json", "icons/icon-192.png", "icons/icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
// network first (always newest version), cache when offline
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.hostname === "127.0.0.1") return;
  const html = e.request.mode === "navigate" || u.pathname.endsWith(".html") || u.pathname.endsWith("/");
  e.respondWith(fetch(e.request, html || u.pathname.endsWith(".js") ? { cache: "no-store" } : {}).then(r => {
    if (r.ok && (u.origin === location.origin || u.hostname.includes("fonts."))) {
      const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy));
    }
    return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match("index.html"))));
});
