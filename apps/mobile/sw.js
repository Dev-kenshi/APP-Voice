const cache='vozilha-offline-v2'
self.addEventListener('install',ev=>ev.waitUntil(caches.open(cache).then(x=>x.addAll(['/','/app.js','/style.css','/campaign.js','/engine.js','/clip.jpg','/arte.js','/app.webmanifest','/logo.svg']))))
self.addEventListener('fetch',ev=>{if(ev.request.method=='GET'&&!new URL(ev.request.url).pathname.startsWith('/api/'))ev.respondWith(fetch(ev.request).catch(()=>caches.match(ev.request)))})
