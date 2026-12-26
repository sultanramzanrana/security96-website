const CACHE = "security96-v16";
const ASSETS = ["./", "index.html", "features.html", "privacy.html",
  "terms.html", "support.html", "app.js?v=20261226d", "theme.css?v=20261226d",
  "manifest.json", "icon.svg", "dashboard.html",
  "admin.html", "dashboard.js?v=20261226d"];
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
  // Only same-origin GET requests use the offline fallback. API posts
  // and other methods go straight to the network, untouched.
  if (e.request.method !== "GET") return;
  if (new URL(e.request.url).origin !== self.location.origin) return;
  // Pages always come fresh from the network; cache is offline fallback only.
  e.respondWith(
    fetch(e.request).catch(async () =>
      (await caches.match(e.request)) ||
      new Response("You are offline. Please reconnect and try again.",
        { status: 503, headers: { "content-type": "text/plain; charset=utf-8" } }))
  );
});
