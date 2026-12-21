// Service worker de Recetario: guarda la aplicación (no los datos) para que abra rápido y sin conexión.
// Las recetas, la despensa y la lista vienen siempre de la API: nunca se guardan aquí.
const CACHE = 'recetario-v1'
const BASE = ['/', '/favicon.svg', '/icon-192.png', '/icon-512.png', '/apple-touch-icon.png']

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(BASE)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((claves) => Promise.all(claves.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return // la API y las fotos de las recetas, siempre en vivo

  // Código con nombre único (hash): de la caché primero y, si no está, se guarda al descargarlo
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.match(request).then(
        (guardado) =>
          guardado ??
          fetch(request).then((respuesta) => {
            if (respuesta.ok) {
              const copia = respuesta.clone()
              caches.open(CACHE).then((c) => c.put(request, copia))
            }
            return respuesta
          }),
      ),
    )
    return
  }

  // Páginas: red primero; sin red, la portada guardada (la aplicación arranca y avisa de que no hay conexión)
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match('/').then((r) => r ?? Response.error())))
  }
})
