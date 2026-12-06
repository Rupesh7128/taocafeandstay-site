const CACHE = "tao-3f355c9178";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  // photos, fonts, styles and scripts: cache first. Pages and videos (range requests) go to the network.
  if (r.method !== "GET" || r.headers.has("range") || u.pathname.endsWith(".mp4")) return;
  const asset = u.origin === location.origin && u.pathname.startsWith("/assets/");
  const font = u.hostname === "fonts.gstatic.com";
  if (!asset && !font) return;
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const hit = await c.match(r);
    if (hit) return hit;
    const res = await fetch(r);
    if (res.ok || res.type === "opaque") c.put(r, res.clone());
    return res;
  }));
});
