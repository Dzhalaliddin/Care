/* Приложение на телефоне: страницы открываются и без интернета, данные всегда берутся свежие */
const V='dash-v3',CORE=['./','app/icon-192.png','app/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('dash-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/data/'))return;
  if(e.request.mode==='navigate'){
    const key=(/\/(show|tochki)\.html$/.exec(u.pathname)||[])[0]?.slice(1)||'./';
    e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(V).then(c=>c.put(key,k)))}return r}).catch(()=>caches.match(key).then(h=>h||caches.match('./'))));
    return;
  }
  /* файлы с отпечатком в имени не меняются, их можно держать у себя */
  if(/\/app\/|\/assets\/(fonts\/|.*-[0-9a-f]{8}\.)/.test(u.pathname))e.respondWith(caches.match(e.request).then(h=>h||fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(V).then(c=>c.put(e.request,k)))}return r})));
  else if(u.pathname.includes('/assets/'))e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(V).then(c=>c.put(e.request,k)))}return r}).catch(()=>caches.match(e.request)));
});
