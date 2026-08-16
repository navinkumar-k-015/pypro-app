// Minimal service worker for PWA installability
// Caches static assets and serves offline fallback

const CACHE_NAME = "pypro-v1";
const STATIC_ASSETS = ["/", "/roadmap", "/practice", "/revision", "/analytics", "/manifest.json"];

self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
    );
    self.skipWaiting();
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
        )
    );
    self.clients.claim();
});

self.addEventListener("fetch", (event) => {
    if (event.request.method !== "GET") return;
    event.respondWith(
        caches.match(event.request).then((cached) => {
            return cached ?? fetch(event.request).catch(() => caches.match("/"));
        })
    );
});
