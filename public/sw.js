// Rede primeiro, cache como reserva: atualiza quando há internet e funciona sem ela.
const CACHE = 'yote-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(request)
      .then((response) => {
        const copy = response.clone();
        if (response.ok) caches.open(CACHE).then((cache) => cache.put(request, copy));
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request, { ignoreVary: true });
        const page = request.mode === 'navigate' ? await caches.match('./', { ignoreVary: true }) : undefined;
        return cached ?? page ?? Response.error();
      }),
  );
});

// Na primeira visita, guarda a página e os arquivos que ela usa
self.addEventListener('message', (event) => {
  if (event.data?.type === 'precache') event.waitUntil(caches.open(CACHE).then((c) => c.addAll(event.data.urls)));
});
