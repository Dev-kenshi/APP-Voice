const cache='vozilha-offline-v19'
self.addEventListener('install',ev=>ev.waitUntil(caches.open(cache).then(x=>x.addAll(['/','/app.js','/style.css','/campaign.js','/engine.js','/clip.jpg','/arte.js','/app.webmanifest','/logo.svg','/lab.js','/trilhas.js','/farol.js','/comecar.js','/familia.js','/atlas.js']))))
self.addEventListener('fetch',ev=>{if(ev.request.method=='GET'&&!new URL(ev.request.url).pathname.startsWith('/api/'))ev.respondWith(fetch(ev.request).catch(()=>caches.match(ev.request,{cacheName:cache})))})

self.addEventListener('notificationclick',ev=>{
 ev.notification.close()
 const path=ev.notification.data?.route
 const destination=self.registration.scope+'#'+(['autonomia','deck','agenda','minuto'].includes(path)?path:'hoje')
 ev.waitUntil(self.clients.openWindow(destination))
})

// A caixa de entrada só existe em memória. Nenhum arquivo vai para o cache.
const shares=new Map()
self.addEventListener('fetch',ev=>{
 if(ev.request.method!=='POST'||ev.request.url!==new URL('receber',self.registration.scope).href)return
 ev.respondWith((async()=>{
  const dest=new URL(self.registration.scope)
  dest.hash='importar'
  try{
   const data=await ev.request.formData()
   const files=data.getAll('material').filter(x=>x instanceof File&&x.size)
   const text=['title','text','url'].map(k=>data.get(k)).filter(x=>typeof x==='string').join('\n')
   if(files.length>1||files.some(f=>f.size>16*1048576)||text.length>16000||(!files.length&&!text))throw Error()
   const code=crypto.randomUUID()
   while(shares.size>=3)shares.delete(shares.keys().next().value)
   shares.set(code,{text,file:files[0],until:Date.now()+60000})
   setTimeout(()=>shares.delete(code),60000)
   dest.searchParams.set('entrada',code)
  }catch{dest.searchParams.set('entrada','erro')}
  return Response.redirect(dest.href,303)
 })())
})
self.addEventListener('message',ev=>{
 if(ev.data?.type!=='vozilha-receber'||!ev.ports[0]||!ev.source?.url.startsWith(self.registration.scope))return
 const item=shares.get(ev.data.code)
 shares.delete(ev.data.code)
 ev.ports[0].postMessage(item?.until>Date.now()?item:null)
})
