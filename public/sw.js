/* Radar da Pesca — Tarefa 23: abrir rápido e funcionar sem internet no essencial. */
const VERSAO = "radar-v1";
const ESSENCIAL = [
  "/",
  "/seguro-defeso",
  "/entrevista-seguro-defeso",
  "/calendario-defesos",
  "/anuncie",
  "/offline.html",
  "/favicon.svg",
  "/manifest.webmanifest",
  "/icones/icone-192.png",
];

// guarda cada página essencial e os arquivos (js/css) que ela usa
async function guardarEssencial() {
  const cache = await caches.open(VERSAO);
  const arquivos = new Set();
  for (const url of ESSENCIAL) {
    try {
      const r = await fetch(url, { cache: "no-store" });
      if (!r.ok) continue;
      if ((r.headers.get("content-type") || "").includes("text/html")) {
        const html = await r.clone().text();
        for (const m of html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) arquivos.add(m[1]);
      }
      await cache.put(url, r);
    } catch (e) {
      /* sem internet na instalação: tenta de novo na próxima */
    }
  }
  await Promise.all(
    [...arquivos].map((a) => cache.add(a).catch(() => undefined)),
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(guardarEssencial().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n !== VERSAO).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

function deveIgnorar(url, request) {
  if (request.method !== "GET") return true;
  if (url.origin !== self.location.origin) {
    // fontes do Google podem ficar guardadas; o resto de fora, não
    return !/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  }
  return url.pathname.startsWith("/api/") || url.pathname.startsWith("/admin");
}

// primeiro a internet; sem internet, o que estiver guardado
async function redePrimeiro(request, paginaOffline) {
  const cache = await caches.open(VERSAO);
  try {
    const r = await fetch(request);
    if (r.status === 200) cache.put(request, r.clone());
    return r;
  } catch (e) {
    const guardado = await cache.match(request, { ignoreSearch: paginaOffline });
    if (guardado) return guardado;
    if (paginaOffline) return (await cache.match("/offline.html")) || Response.error();
    return Response.error();
  }
}

// primeiro o guardado (arquivos com nome que muda a cada versão, imagens e fontes)
async function guardadoPrimeiro(request) {
  const cache = await caches.open(VERSAO);
  const guardado = await cache.match(request);
  if (guardado) return guardado;
  const r = await fetch(request);
  if (r.status === 200 || r.type === "opaque") cache.put(request, r.clone());
  return r;
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (deveIgnorar(url, request)) return;
  if (request.mode === "navigate") {
    event.respondWith(redePrimeiro(request, true));
  } else if (
    url.pathname.startsWith("/assets/") ||
    url.pathname.startsWith("/icones/") ||
    url.pathname.startsWith("/midia/") ||
    url.pathname.startsWith("/dados/") ||
    url.origin !== self.location.origin
  ) {
    event.respondWith(guardadoPrimeiro(request));
  } else {
    event.respondWith(redePrimeiro(request, false));
  }
});
