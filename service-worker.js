const CACHE_NAME = 'midnight-talk-quest-v57-1000-yearend-readable-cards-20261229';
const APP_SHELL = [
  "./",
  "./index.html",
  "./index.html?v=57",
  "./style.css",
  "./style.css?v=57",
  "./script.js",
  "./script.js?v=57",
  "./manifest.webmanifest",
  "./manifest.webmanifest?v=57",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/tsuyoshi.png",
  "./assets/midnight-bgm.mp3",
  "./assets/take.png",
  "./assets/taro.png",
  "./assets/kazu.png",
 "./assets/yuka.png",
 "./assets/risa.png",
  "./assets/pixel-night-banner.png"
];
self.addEventListener('install', event => {
 event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', event => {
 event.waitUntil(Promise.all([caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('midnight-talk-quest-') && key!==CACHE_NAME).map(key=>caches.delete(key)))),self.clients.claim()]));
});
self.addEventListener('fetch', event => {
 const request=event.request;
 if(request.method!=='GET'||new URL(request.url).origin!==self.location.origin) return;
 const pathname=new URL(request.url).pathname;
 const codeFile=/\/(?:index\.html|script\.js|style\.css|manifest\.webmanifest)$/.test(pathname);
 if(request.mode==='navigate' || codeFile) {
  // Online-first for app pages and code; offline falls back to the installed shell.
  event.respondWith(fetch(request,{cache:"no-store"}).then(response=>{
    if(response.ok) {
      const copy=response.clone();
      event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.put(request,copy)));
    }
    return response;
  }).catch(async()=>{
    return (await caches.match(request)) || (request.mode==='navigate' ? await caches.match('./index.html') : await caches.match(pathname)) || Response.error();
  }));
 } else {
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.put(request,copy)));}
    return response;
  })));
 }
});

self.addEventListener('message', event => {
 if(event.data && event.data.type==='SKIP_WAITING') self.skipWaiting();
});
