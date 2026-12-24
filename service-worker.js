/* Offline copy of the app. Same file name and address as the old app's worker, so
   installed copies pick the new design up by themselves. Bump V with every release. */
const V="bl07-360";
const DATA="?v=20260928-nova220";
const FILES=["./","app.css?v=360","app.js?v=360","manifest.webmanifest","sky-morning.webp?v=341","sky-afternoon.webp?v=341","sky-evening.webp?v=341","sky-night.webp?v=341","sky-dusk.webp?v=341","sky-mask.webp?v=341",
  "campus-data.js?v=360","staff-bus-data.js"+DATA,"exam-data.js?v=350","term4-data.js?v=360","fonts/inter-latin.woff2","fonts/jakarta-latin.woff2","icons/icon-192.png","icons/favicon-32.png","icons/apple-touch-icon.png"];
const OLD=new URL("classic/",self.registration.scope).pathname;
self.addEventListener("install",e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting())));
/* The old design keeps its own cache (bl07classic); everything else here is outdated. */
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&!x.startsWith("bl07classic")).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||u.origin!==location.origin||u.pathname.startsWith(OLD))return;
  if(e.request.mode==="navigate"){
    const home=u.pathname===new URL(self.registration.scope).pathname||u.pathname.endsWith("/index.html");
    /* ask the server, not the browser's 10-minute copy, so a new release shows on the next open */
    e.respondWith((home?fetch(e.request.url,{cache:"no-cache"}):fetch(e.request)).then(r=>{if(r.ok&&home){const c=r.clone();e.waitUntil(caches.open(V).then(x=>x.put("./",c)))}return r}).catch(()=>caches.open(V).then(c=>c.match("./"))));
    return;
  }
  e.respondWith(caches.open(V).then(c=>c.match(e.request)).then(hit=>hit||fetch(e.request)));
});
