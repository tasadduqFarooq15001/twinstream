// Only for lost connections: pages always come from the network, so nobody sees an old version.
const CACHE = "ts-offline-1";
const pages = ["en", "ur", "ar"].map((l) => `/offline/${l}`);
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(pages))); });
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== CACHE).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const lang = new URL(e.request.url).pathname.match(/^\/(en|ur|ar)(\/|$)/)?.[1];
  if (e.request.mode === "navigate" && lang) e.respondWith(fetch(e.request).catch(() => caches.match(`/offline/${lang}`)));
});
