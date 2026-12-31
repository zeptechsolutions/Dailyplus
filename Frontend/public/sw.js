const cache = "dayli-static-v4";
const files = [
  "/offline.html",
  "/icon-192.png",
  "/icon-512.png",
  "/dayli.webp",
];
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(cache)
      .then((c) => c.addAll(files))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (
    u.origin !== location.origin ||
    u.pathname.startsWith("/api/") ||
    e.request.method !== "GET"
  )
    return;
  if (e.request.mode === "navigate")
    e.respondWith(fetch(e.request).catch(() => caches.match("/offline.html")));
  else if (files.includes(u.pathname))
    e.respondWith(fetch(e.request).catch(() => caches.match(u.pathname)));
});
self.addEventListener("push", (event) => {
  let p = {};
  try {
    p = event.data.json() || {};
  } catch {}
  event.waitUntil(
    self.registration.showNotification(p.title || "Dayli+", {
      body: p.body || "Consulta tu día",
      icon: "/icon-192.png",
      tag: p.tag,
      data: { path: p.path },
    }),
  );
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const path = e.notification.data?.path;
  const url = new URL(
    [
      "/agua",
      "/estudio",
      "/habitos",
      "/recordatorios",
      "/objetivos",
      "/perfil",
    ].includes(path)
      ? path
      : "/",
    location.origin,
  ).href;
  e.waitUntil(
    (async () => {
      const win = (await clients.matchAll({ type: "window" })).find(
        (w) => w.url === url,
      );
      return win ? win.focus() : clients.openWindow(url);
    })(),
  );
});
