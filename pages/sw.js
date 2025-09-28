const CACHE_NAME = "giatech-cache-v1";
const URLS_TO_CACHE = ["/","/offline.html"];
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(URLS_TO_CACHE)));
});
self.addEventListener("fetch", (event) => {
  event.respondWith(fetch(event.request).catch(() => caches.match(event.request).then(r => r || caches.match('/offline.html'))));
});
self.addEventListener("push", function (event) {
  let data = {title:'Giatech', body:'New message'};
  try { data = event.data.json(); } catch(e){}
  self.registration.showNotification(data.title, { body: data.body, icon: '/icons/icon-192.png' });
});
