// Offline support for the Home Gym Planner only. Barrel Log has its own worker at /sw.js.
// Pages: newest copy when online, last saved copy when offline. Bump CACHE after changing the icons.
const CACHE = 'gym-planner-v1'
const SHELL = ['/gym/', '/gym/manifest.webmanifest', '/gym/icon-192.png', '/gym/icon-512.png']
const FONTS = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com']

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('gym-planner-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

async function networkFirst(request) {
  const cache = await caches.open(CACHE)
  try {
    const response = await fetch(request)
    if (response.ok) await cache.put('/gym/', response.clone())
    return response
  } catch {
    return (await cache.match('/gym/')) || Response.error()
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE)
  const saved = await cache.match(request)
  if (saved) return saved
  const response = await fetch(request)
  if (response.ok || response.type === 'opaque') await cache.put(request, response.clone())
  return response
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (request.mode === 'navigate') event.respondWith(networkFirst(request))
  else if (FONTS.includes(url.origin) || (url.origin === self.location.origin && url.pathname.startsWith('/gym/'))) event.respondWith(cacheFirst(request))
})
