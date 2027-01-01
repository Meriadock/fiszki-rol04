// Cache offline: strona i dane – najpierw sieć (żeby łapać aktualizacje), zdjęcia – najpierw cache.
const CACHE='rol04-v3';
const CORE=['./','index.html','cards.json','manifest.json','icon-180.png','icon-512.png'];

self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    const c=await caches.open(CACHE);
    await c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})));
    const cards=await (await fetch('cards.json',{cache:'reload'})).json();
    await c.addAll(cards.map(x=>x.img));
    self.skipWaiting();
  })());
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(u.pathname.includes('/img/')){
    e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{
      const cp=res.clone(); caches.open(CACHE).then(c=>c.put(e.request,cp)); return res;})));
  }else{
    e.respondWith(fetch(e.request).then(res=>{
      const cp=res.clone(); caches.open(CACHE).then(c=>c.put(e.request,cp)); return res;
    }).catch(()=>caches.match(e.request,{ignoreSearch:true})));
  }
});
