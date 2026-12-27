const prefix='lipstick-rally-'+self.registration.scope+'-'
const cacheName=prefix+'v4'
const files=[
  './','./index.html','./style.css','./portrait.js','./art.js','./main.js',
  './race.js','./chase.js','./studio.js','./models.js','./shaders.js','./diva.webp','./blink.webp','./manifest.json','./rally.ttf','./icon-192.png','./icon-512.png'
]
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting()))
})
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys()){
      if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
    }
    await self.clients.claim()
  })())
})
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName)
    return await cache.match(event.request,{ignoreSearch:true})||fetch(event.request)
  })())
})
