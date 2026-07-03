// ------------------------------------------------------------------
// Service Worker do Chen Score
// Estratégia: "cache-first, com atualização em segundo plano"
// Isso garante que o app abre instantaneamente e funciona 100% offline,
// mesmo depois de fechar o navegador ou ficar sem internet.
// ------------------------------------------------------------------

// Mude este número sempre que atualizar os arquivos do app.
// Isso força o navegador a baixar a nova versão em vez de usar o cache antigo.
const CACHE_VERSION = "chen-score-v1";

const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
];

// Ao instalar: baixa e guarda todos os arquivos do app no cache.
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

// Ao ativar: apaga versões antigas do cache, se existirem.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_VERSION)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Ao buscar qualquer arquivo: tenta o cache primeiro (rápido e funciona
// offline). Se não encontrar, busca na rede e guarda uma cópia pro futuro.
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200){
            const clone = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => cached); // sem internet: usa o que já está em cache

      return cached || networkFetch;
    })
  );
});
