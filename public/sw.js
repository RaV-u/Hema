// Vite lists the production chunks, including the lazy How It Works page.
self.importScripts('/offline-assets.js')

const prefix = 'hema-shell-'
const cacheName = prefix + self.hemaShell.version
const files = new Set(self.hemaShell.files)

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll([...files])))
})

self.addEventListener('activate', event => {
  event.waitUntil(Promise.all([
    caches.keys().then(keys => Promise.all(keys
      .filter(key => key.startsWith(prefix) && key !== cacheName)
      .map(key => caches.delete(key)))),
    self.clients.claim(),
  ]))
})

self.addEventListener('fetch', event => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return

  // Keep directory requests and user data out of Cache Storage.
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(async () => {
      const shell = await caches.match('/index.html', { cacheName })
      if (shell) return shell
      const fallback = await caches.match('/offline.html', { cacheName })
      return fallback || new Response('Offline. For a life-threatening emergency, call local emergency services immediately.', {
        status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      })
    }))
  } else if (files.has(url.pathname) && !url.search) {
    event.respondWith(caches.match(url.pathname, { cacheName }).then(hit => hit || fetch(request)))
  }
})
