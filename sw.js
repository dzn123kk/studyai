const CACHE='studyai-shell-41';const entry=new URL('./index.html',self.registration.scope).href;const config=new URL('./server/config.js?v=f3e9bc78',self.registration.scope).href;const assets=[entry,config,new URL('./manifest.webmanifest',self.registration.scope).href,new URL('./app-icon.svg',self.registration.scope).href];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(assets)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('studyai-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope))return;
if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(entry,copy)))}return r}).catch(()=>caches.match(entry)));return}
if(assets.includes(u.href)){e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)));}});
