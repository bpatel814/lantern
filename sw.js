// Stay in this game's folder. Cache only the public shell and sealed packs.
const prefix='lantern-travel-bag-'
const version='1ecbdf31e26cf41d'
const cacheName=prefix+version
const root=self.registration.scope
const files=['./','garden-1ecbdf31e26cf41d.js','house-180.png','house-192.png','house-512.png',
  ...["p0-1ecbdf31e26cf41d.bin","p1.bin?v=a95fd2cc2160ee7c","p2.bin?v=a95fd2cc2160ee7c","p3.bin?v=a95fd2cc2160ee7c","p4.bin?v=a95fd2cc2160ee7c","p5.bin?v=a95fd2cc2160ee7c","p6.bin?v=a95fd2cc2160ee7c","p7.bin?v=a95fd2cc2160ee7c","p8.bin?v=a95fd2cc2160ee7c","p9.bin?v=a95fd2cc2160ee7c","p10.bin?v=a95fd2cc2160ee7c","p11.bin?v=a95fd2cc2160ee7c","p12-ed6eb6379d473a45.bin","p13.bin?v=a95fd2cc2160ee7c","p14.bin?v=a95fd2cc2160ee7c","p15-ed6eb6379d473a45.bin","p16-bfd90b77fef942f1.bin"]]
const url=path=>new URL(path,root).href
const allowed=new Set(files.map(url))
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(cacheName)
  const queue=[...allowed]
  async function save(){
    while(queue.length){
      const path=queue.shift()
      const r=await fetch(path,{cache:path.includes('.bin')?'default':'reload'})
      if(!r.ok)throw Error('incomplete')
      await cache.put(path,r)
    }
  }
  await Promise.all([save(),save(),save()])
  // Only the Beta button is new, so an open tab can use these files at its next reload.
  await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const key of await caches.keys()) if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
  await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
  const req=e.request
  if(req.method!=='GET') return
  const target=new URL(req.url)
  target.hash=''
  if(target.pathname===new URL('index.html',root).pathname)target.pathname=new URL(root).pathname
  if(target.pathname===new URL(root).pathname)target.search=''
  if(!allowed.has(target.href))return
  e.respondWith((async()=>{
    const cache=await caches.open(cacheName)
    const saved=await cache.match(target.href)
    if(saved)return saved
    const r=await fetch(req)
    if(r.ok)await cache.put(target.href,r.clone()).catch(()=>{})
    return r
  })())
})
self.addEventListener('message',e=>{
  if(e.data!=='check' || !e.ports[0])return
  e.waitUntil((async()=>{
    const present=new Set((await (await caches.open(cacheName)).keys()).map(k=>k.url))
    e.ports[0].postMessage(files.every(path=>present.has(url(path))))
  })())
})
