/* PixelCloud PWA service worker (31 Dec 2026).
   Privacy rule: only the static app shell of THIS origin is cached.
   Firebase Auth/Firestore/RTDB/Storage and every other cross-origin
   request are never intercepted or cached, and navigation responses
   are never stored (they are fetched fresh; the precached shell is
   only a fallback when the network is gone). No posts, messages,
   files or account data ever enter the cache. */
"use strict";
const CACHE = "pixelcloud-pwa-v1";
const SHELL = ["./", "./index.html", "./offline.html", "./manifest.webmanifest",
               "./favicon.svg", "./icon-maskable.svg", "./pwa.js"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => Promise.allSettled(SHELL.map((u) => c.add(u))))
    .then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(Promise.all([
    caches.keys().then((ks) => Promise.all(
      ks.filter((k) => k !== CACHE && k.indexOf("-pwa-") !== -1)
        .map((k) => caches.delete(k)))),
    self.registration.navigationPreload
      ? self.registration.navigationPreload.enable().catch(() => {})
      : Promise.resolve(),
  ]).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Firebase etc.: untouched
  if (req.mode === "navigate") {
    e.respondWith((async () => {
      try {
        const pre = await e.preloadResponse;
        if (pre) return pre;
        return await fetch(req); // fresh HTML online; response NOT cached
      } catch (err) {
        const scope = new URL(self.registration.scope);
        const isRoot = url.pathname === scope.pathname ||
                       url.pathname === scope.pathname + "index.html";
        const cached = isRoot
          ? await caches.match("./index.html", { ignoreSearch: true })
          : null;
        return cached || caches.match("./offline.html", { ignoreSearch: true });
      }
    })());
    return;
  }
  // Same-origin static assets only (icons, manifest, pwa.js, images):
  // stale-while-revalidate. Same-origin data fetches are left alone.
  if (!/\.(?:svg|png|jpg|jpeg|webp|ico|css|js|webmanifest)$/i.test(url.pathname)) return;
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const hit = await c.match(req, { ignoreSearch: true });
    const net = fetch(req).then((res) => {
      if (res && res.ok && res.type === "basic") c.put(req, res.clone());
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});
