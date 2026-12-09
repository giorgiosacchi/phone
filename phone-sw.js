'use strict';
const CACHE='gs-phone-pwa-2026-12-09-1';
const BASE=new URL(self.registration.scope);
const url=name=>new URL(name,BASE).href;
const INDEX=url('index.html');
const STATIC=['phone.webmanifest','phone-icon-192.png','phone-icon-512.png'].map(url);
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll([INDEX,...STATIC].map(src=>new Request(src,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('gs-phone-pwa-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET')return;
 const u=new URL(request.url);
 if(u.origin!==BASE.origin)return;
 const path=u.origin+u.pathname;
 if(request.mode==='navigate'&&(path===BASE.href||path===INDEX)){
  event.respondWith(fetch(request).then(async response=>{
   if(response.ok){try{const cache=await caches.open(CACHE);await cache.put(INDEX,response.clone())}catch(error){}}
   return response;
  }).catch(async()=>await caches.match(INDEX)||new Response('Phone: serve Internet per aprire la pagina la prima volta.',{status:503,headers:{'Content-Type':'text/plain; charset=UTF-8'}})));
 }else if(STATIC.includes(path)){
  event.respondWith(caches.match(path).then(saved=>saved||fetch(request)));
 }
});
