// Servicio de trabajo (sin librerías): deja guardada la app para abrirla sin internet.
// - El código (index, JS, CSS) se guarda al instalar. Se actualiza solo con cada versión nueva.
// - Las imágenes y las fuentes se guardan al verlas y no se borran al actualizar.
// - Con red se pide siempre la página; sin red se usa la guardada.
const VERSION = "v3";
const SHELL = `atlas-dinos-app-${VERSION}`;
const IMAGENES = "atlas-dinos-imagenes";
const BASE = ["/", "/index.html", "/manifest.webmanifest", "/icons/icono-192.png", "/icons/icono-512.png", "/icons/apple-touch-icon.png", "/icons/favicon-32.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL);
      const html = await (await fetch("/index.html", { cache: "reload" })).text();
      const activos = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1]);
      await cache.addAll([...BASE, ...activos]);
      // Todo el código de la app (también las pantallas que se cargan aparte: globo, juegos, herramientas), para abrirla sin internet.
      try {
        const lista = await (await fetch("/precache.json", { cache: "reload" })).json();
        await Promise.allSettled(lista.assets.map((u) => cache.add(u)));
      } catch {
        /* en desarrollo no existe: no pasa nada */
      }
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys()) if (k.startsWith("atlas-dinos-app-") && k !== SHELL) await caches.delete(k);
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;

  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).catch(async () => (await caches.match("/index.html")) ?? Response.error()),
    );
    return;
  }
  const nombre = url.pathname.startsWith("/img/") ? IMAGENES : SHELL;
  e.respondWith(
    (async () => {
      const guardada = await caches.match(req);
      if (guardada) return guardada;
      const r = await fetch(req);
      if (r.ok && r.status === 200) (await caches.open(nombre)).put(req, r.clone());
      return r;
    })(),
  );
});
