/* Приложение на телефоне: страница открывается и без интернета, данные всегда берутся свежие */
const V='dash-v1',CORE=['./','app/icon-192.png','app/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('dash-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/data/'))return;
  if(e.request.mode==='navigate'){
    e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(V).then(c=>c.put('./',k))}return r}).catch(()=>caches.match('./')));
    return;
  }
  if(u.pathname.includes('/app/'))e.respondWith(caches.match(e.request).then(h=>h||fetch(e.request)));
});
