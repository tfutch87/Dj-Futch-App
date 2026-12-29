// Keeps the app's own files on the phone, so it opens without signal. Data is
// not handled here: see src/mobile/store.ts.

const PREFIX = "djapp-shell-";  // other sites on the same address keep their caches
const CACHE = `${PREFIX}2f311b36c186`;
const FILES = ["./","index.html","app.js","style.css","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png"];

self.addEventListener("install", (event) => {
  // "reload" skips the browser's ten-minute copy of the previous build.
  event.waitUntil(caches.open(CACHE)
    .then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys()
    .then((names) => Promise.all(names.filter((n) => n.startsWith(PREFIX) && n !== CACHE).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith(caches.open(CACHE)
    .then((cache) => cache.match(request, { ignoreSearch: true }))
    .then((kept) => kept ?? fetch(request)));
});
