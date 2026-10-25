var CACHE_NAME='youry-app-shell-v20';
var ROOT_URL=new URL('../',self.location.href).href;
var CORE_ASSETS=[
  ROOT_URL,
  new URL('manifest.webmanifest',self.location.href).href,
  new URL('youry-icon-192.png',self.location.href).href,
  new URL('youry-icon-512.png',self.location.href).href,
  new URL('youry-apple-touch-icon.png',self.location.href).href,
  new URL('if-i-fall-cover.jpg',self.location.href).href,
  new URL('love-dont-fade-poster.jpg',self.location.href).href
];

self.addEventListener('install',function(event){
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache){return cache.addAll(CORE_ASSETS)}).then(function(){return self.skipWaiting()})
  );
});

self.addEventListener('activate',function(event){
  event.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(key){return key!==CACHE_NAME}).map(function(key){return caches.delete(key)}));
    }).then(function(){return self.clients.claim()})
  );
});

self.addEventListener('fetch',function(event){
  var request=event.request;
  if(request.method!=='GET')return;

  if(request.mode==='navigate'){
    event.respondWith(
      fetch(request).then(function(response){
        if(response&&response.ok){
          var copy=response.clone();
          caches.open(CACHE_NAME).then(function(cache){cache.put(ROOT_URL,copy)});
        }
        return response;
      }).catch(function(){return caches.match(ROOT_URL)})
    );
    return;
  }

  if(new URL(request.url).origin!==self.location.origin)return;
  event.respondWith(
    caches.match(request).then(function(cached){
      if(cached)return cached;
      return fetch(request).then(function(response){
        if(response&&response.ok){
          var type=response.headers.get('content-type')||'';
          if(type.indexOf('text/html')===-1){
            var copy=response.clone();
            caches.open(CACHE_NAME).then(function(cache){cache.put(request,copy)});
          }
        }
        return response;
      });
    })
  );
});
