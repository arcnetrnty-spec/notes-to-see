const CACHE_NAME = "notes-sticky-pwa-v5";
const LOCAL_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./tailwind-css/style.css",
  "./js/script.js",
  "./js/theme-init.js",
  "./html/privacy.html",
  "./html/terms.html",
  "./images/icons/app-icon.svg",
  "./images/icons/icon-192.png",
  "./images/icons/icon-512.png",
  "./images/icons/home.svg",
  "./images/icons/folder.svg",
  "./images/icons/plus.svg",
  "./images/icons/calendar.svg",
  "./images/icons/profile.svg"
];

const TAILWIND_CDN_URL = "https://cdn.tailwindcss.com/3.4.17";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(LOCAL_ASSETS).catch(() => {});
      try {
        const res = await fetch(new Request(TAILWIND_CDN_URL, { mode: "cors", redirect: "follow" }));
        if (res && res.ok && !res.redirected) {
          await cache.put(TAILWIND_CDN_URL, res);
        }
      } catch {
        // Fallback: no-cors opaque response (only if not redirected)
        try {
          const opaque = await fetch(new Request(TAILWIND_CDN_URL, { mode: "no-cors" }));
          if (opaque && opaque.type === "opaque") {
            await cache.put(TAILWIND_CDN_URL, opaque);
          }
        } catch {}
      }
    })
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
  const url = new URL(event.request.url);

  // Network-first with safe cache fallback for Tailwind CDN (never serves redirected cache entries)
  if (url.origin === "https://cdn.tailwindcss.com") {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && !response.redirected && (response.status === 200 || response.type === "opaque")) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() =>
          caches.match(event.request).then((cached) => cached || caches.match(TAILWIND_CDN_URL))
        )
    );
    return;
  }

  // Only handle same-origin local app assets
  if (url.origin !== self.location.origin) return;

  // Network-first for local app files (always fresh online, instant cache fallback offline)
  event.respondWith(
    fetch(event.request, { cache: "no-store" })
      .then((response) => {
        if (response && response.status === 200 && !response.redirected) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() =>
        caches.match(event.request).then((cached) => cached || caches.match("./index.html"))
      )
  );
});
