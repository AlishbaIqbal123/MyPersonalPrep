const CACHE_NAME = "nsct-studio-offline-v5";

// Keep install precache minimal so initial load & navigation are never throttled.
const CORE_SHELL_URLS = [
  "/",
  "/fonts/figtree.css",
  "/icon.svg",
  "/manifest.webmanifest",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await Promise.allSettled(
        CORE_SHELL_URLS.map((url) => cache.add(url))
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Never intercept Next.js dev HMR sockets/streams
  if (url.pathname.startsWith("/_next/webpack-hmr")) return;

  const isImmutableOrData =
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/data/") ||
    url.pathname === "/icon.svg" ||
    url.pathname === "/manifest.webmanifest";

  if (isImmutableOrData) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match(req);
        if (cached) return cached;
        try {
          const fresh = await fetch(req);
          if (fresh.ok) cache.put(req, fresh.clone());
          return fresh;
        } catch {
          return cached || Response.error();
        }
      })()
    );
    return;
  }

  // Pages & RSC payloads: Stale-While-Revalidate for instant cached navigation
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached =
        (await cache.match(req)) || (await cache.match(url.pathname));

      const networkPromise = fetch(req)
        .then((fresh) => {
          if (fresh.ok) cache.put(req, fresh.clone());
          return fresh;
        })
        .catch(() => null);

      if (cached) {
        event.waitUntil(networkPromise);
        return cached;
      }

      const fresh = await networkPromise;
      if (fresh) return fresh;

      if (req.mode === "navigate") {
        const fallback = await cache.match("/");
        if (fallback) return fallback;
      }
      return Response.error();
    })()
  );
});
