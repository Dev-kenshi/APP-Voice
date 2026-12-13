const cache='vozilha-offline-v7'
self.addEventListener('install',ev=>ev.waitUntil(caches.open(cache).then(x=>x.addAll(['/','/app.js','/style.css','/campaign.js','/engine.js','/clip.jpg','/arte.js','/app.webmanifest','/logo.svg','/lab.js','/trilhas.js','/farol.js','/atlas.js']))))
self.addEventListener('fetch',ev=>{if(ev.request.method=='GET'&&!new URL(ev.request.url).pathname.startsWith('/api/'))ev.respondWith(fetch(ev.request).catch(()=>caches.match(ev.request)))})

self.addEventListener('notificationclick',ev=>{
 ev.notification.close()
 const path=ev.notification.data?.route
 const destination=self.registration.scope+'#'+(['autonomia','deck','agenda','minuto'].includes(path)?path:'hoje')
 ev.waitUntil(self.clients.openWindow(destination))
})
