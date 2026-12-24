/* Offline copy for the preview only. It keeps its own cache and never touches the
   current app's. Bump V with every release. */
const V="bl07next-1";
const DATA="?v=20260928-nova220";
const FILES=["./","app.css?v=1","app.js?v=1","manifest.webmanifest","sky-morning.webp","sky-afternoon.webp","sky-evening.webp","sky-night.webp",
  "../campus-data.js"+DATA,"../staff-bus-data.js"+DATA,"../exam-data.js"+DATA,"../term4-data.js"+DATA,"../fonts/inter-latin.woff2","../fonts/jakarta-latin.woff2","../icons/icon-192.png","../icons/favicon-32.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("bl07next-")&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||u.origin!==location.origin)return;
  if(e.request.mode==="navigate"){
    e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(V).then(x=>x.put("./",c)))}return r}).catch(()=>caches.open(V).then(c=>c.match("./"))));
    return;
  }
  e.respondWith(caches.open(V).then(c=>c.match(e.request)).then(hit=>hit||fetch(e.request)));
});
