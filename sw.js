const CACHE_NAME = "notes-sticky-pwa-v4";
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

const EXTERNAL_ASSETS = [
  "https://cdn.tailwindcss.com"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(LOCAL_ASSETS).catch(() => {});
      for (const extUrl of EXTERNAL_ASSETS) {
        try {
          const req = new Request(extUrl, { mode: "no-cors" });
          const res = await fetch(req);
          if (res) await cache.put(extUrl, res);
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

  // Cache-first with background refresh for Tailwind CDN so styling works 100% offline
  if (url.origin === "https://cdn.tailwindcss.com") {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        const networkFetch = fetch(event.request)
          .then((response) => {
            if (response && (response.status === 200 || response.type === "opaque")) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
            }
            return response;
          })
          .catch(() => cached);
        return cached || networkFetch;
      })
    );
    return;
  }

  // Only handle same-origin local app assets
  if (url.origin !== self.location.origin) return;

  // Network-first for local app files (always fresh online, instant cache fallback offline)
  event.respondWith(
    fetch(event.request, { cache: "no-store" })
      .then((response) => {
        if (response && response.status === 200) {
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
