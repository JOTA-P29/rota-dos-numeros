/* Rota dos Números: guarda o jogo no telemóvel para funcionar sem internet */
const V = "rota-v1";
const CORE = ["./", "index.html", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(V).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("rota-") && k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
/* responde logo com o que está guardado e atualiza em segundo plano */
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET" || !/^https?:$/.test(new URL(r.url).protocol)) return;
  e.respondWith(caches.open(V).then(async (c) => {
    const hit = await c.match(r, { ignoreSearch: true });
    const net = fetch(r).then((res) => { if (res && (res.ok || res.type === "opaque")) c.put(r, res.clone()); return res; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    const res = await net;
    return res || (r.mode === "navigate" ? c.match("index.html") : Response.error());
  }));
});
