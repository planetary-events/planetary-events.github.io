/* Service worker — Planetary Events, Jupiter et Mars 2026-2027 (Xavier Meex)
   Page : réseau d'abord (mises à jour immédiates), copie locale si hors connexion.
   Bibliothèques externes (Leaflet) : copie locale d'abord. Météo et carte des observateurs : jamais mises en cache. */
const C='pev-v20261214zac';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url); if(e.request.method!=='GET') return;
  if(/open-meteo\.com|workers\.dev|nominatim/.test(u.hostname)) return;
  if(u.origin===location.origin){
    e.respondWith(fetch(e.request).then(r=>{ if(r.ok){ const cp=r.clone(); caches.open(C).then(c=>c.put(e.request,cp)); } return r; })
      .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./index.html'))));
  } else if(/unpkg\.com|jsdelivr\.net/.test(u.hostname)){
    e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{ const cp=n.clone(); caches.open(C).then(c=>c.put(e.request,cp)); return n; })));
  }
});
