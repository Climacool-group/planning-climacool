// Planning Climacool : rend la page installable et l'ouvre même si le réseau est lent.
// Les données du planning (Microsoft) ne sont jamais mises en cache ici.
const CACHE="planning-v2";
const SHELL=["./","manifest.webmanifest","icon-192.png","icon-512.png","apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||u.origin!==location.origin)return; // Microsoft, CDN : toujours en direct
  // toujours la dernière version si possible, sinon la copie locale
  // cache:"no-cache" : on redemande toujours au serveur s'il y a une nouvelle version (sinon le navigateur garde l'ancienne jusqu'à 10 min)
  e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
