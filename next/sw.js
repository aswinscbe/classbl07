/* The preview has become the app itself. This retires the preview's offline copy. */
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("bl07next-")).map(x=>caches.delete(x)))).then(()=>self.registration.unregister())));
