const CACHE_NAME = "nsct-studio-offline-v1";

const PRECACHE_URLS = [
  "/",
  "/boards",
  "/interviews",
  "/solutions",
  "/mock-exam",
  "/syllabus",
  "/subjects/analytical",
  "/subjects/networks",
  "/subjects/dsa",
  "/subjects/ai",
  "/subjects/db",
  "/subjects/web",
  "/subjects/se",
  "/subjects/prog",
  "/subjects/os",
  "/subjects/cyber",
  "/data/mock-pools.json",
  "/icon.svg",
  "/manifest.webmanifest",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await Promise.allSettled(
        PRECACHE_URLS.map((url) => cache.add(new Request(url, { cache: "reload" })))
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

  // Pages & Next.js RSC payloads: Network-first with instant cache fallback when offline
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const fresh = await fetch(req);
        if (fresh.ok) cache.put(req, fresh.clone());
        return fresh;
      } catch {
        const exact = await cache.match(req);
        if (exact) return exact;
        // Strip query params (e.g. /interviews?role=swe -> /interviews) when offline
        const pathOnly = await cache.match(url.pathname);
        if (pathOnly) return pathOnly;
        if (req.mode === "navigate") {
          const fallback = await cache.match("/");
          if (fallback) return fallback;
        }
        return Response.error();
      }
    })()
  );
});
