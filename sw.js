const CACHE = "security96-v5";
const ASSETS = ["app.js", "theme.css", "manifest.json", "icon.svg"];
self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (e) => {
  // Pages always come fresh from the network; cache is offline fallback only.
  e.respondWith(
    fetch(e.request).catch(() => caches.match(e.request))
  );
});
