// Removes the service worker the old Staging app (vite-plugin-pwa) left
// behind. It served a cached copy of the site, so a normal reload showed an
// old version and only a hard refresh showed the latest. When the browser
// checks for an update it gets this file, which clears the old caches,
// unregisters itself and reloads open tabs onto the live site.
// The app registers no service worker, so this only ever replaces that one.

self.addEventListener("install", () => {
  self.skipWaiting()
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(keys.map((key) => caches.delete(key)))
      await self.registration.unregister()
      const clients = await self.clients.matchAll({ type: "window" })
      for (const client of clients) client.navigate(client.url)
    })()
  )
})
