const C='bolo-v2';
const F=['./','index.html','app.js','manifest.json','../icons/icon-192.png','../icons/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F))));
// rede primeiro, para receber atualizações; sem rede usa a cópia
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(r=>{
    if(r.ok){const copia=r.clone();caches.open(C).then(c=>c.put(e.request,copia))}
    return r;
  }).catch(()=>caches.match(e.request)));
});
