/* Fiskora: jaringan dulu supaya pembaruan langsung terlihat, cadangan dari cache saat offline. */
var CACHE = 'fiskora-v2';
var ASET = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(ASET); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req).then(function(res){
      var salin = res.clone();
      caches.open(CACHE).then(function(c){ c.put(req, salin); });
      return res;
    }).catch(function(){
      return caches.match(req).then(function(hit){ return hit || caches.match('index.html'); });
    })
  );
});
