// Stay in this game's folder. Cache only the public shell and sealed packs.
const prefix='beta3-lantern-travel-bag-'
const version='f89859ddfab0d8e8'
const cacheName=prefix+version
const root=self.registration.scope
const files=['./','garden-f89859ddfab0d8e8.js','house-180.png','house-192.png','house-512.png',
  ...["p0-f89859ddfab0d8e8.bin","p1-f89859ddfab0d8e8.bin","p2-f89859ddfab0d8e8.bin","p3-f89859ddfab0d8e8.bin","p4-f89859ddfab0d8e8.bin","p5-f89859ddfab0d8e8.bin","p6-f89859ddfab0d8e8.bin","p7-f89859ddfab0d8e8.bin","p8-f89859ddfab0d8e8.bin","p9-f89859ddfab0d8e8.bin","p10-f89859ddfab0d8e8.bin","p11-f89859ddfab0d8e8.bin","p12-f89859ddfab0d8e8.bin","p13-f89859ddfab0d8e8.bin","p14-f89859ddfab0d8e8.bin","p15-f89859ddfab0d8e8.bin","p16-f89859ddfab0d8e8.bin","p17-f89859ddfab0d8e8.bin","p18-f89859ddfab0d8e8.bin","p19-f89859ddfab0d8e8.bin","p20-f89859ddfab0d8e8.bin","p21-f89859ddfab0d8e8.bin","p22-f89859ddfab0d8e8.bin","p23-f89859ddfab0d8e8.bin","p24-f89859ddfab0d8e8.bin","p25-f89859ddfab0d8e8.bin","p26-f89859ddfab0d8e8.bin","p27-f89859ddfab0d8e8.bin","p28-f89859ddfab0d8e8.bin","p29-f89859ddfab0d8e8.bin","p30-f89859ddfab0d8e8.bin","p31-f89859ddfab0d8e8.bin","p32-f89859ddfab0d8e8.bin","p33-f89859ddfab0d8e8.bin","p34-f89859ddfab0d8e8.bin","p35-f89859ddfab0d8e8.bin","p36-f89859ddfab0d8e8.bin","p37-f89859ddfab0d8e8.bin","p38-f89859ddfab0d8e8.bin","p39-f89859ddfab0d8e8.bin","p40-f89859ddfab0d8e8.bin","p41-f89859ddfab0d8e8.bin","p42-f89859ddfab0d8e8.bin","p43-f89859ddfab0d8e8.bin","p44-f89859ddfab0d8e8.bin","p45-f89859ddfab0d8e8.bin","p46-f89859ddfab0d8e8.bin","p47-f89859ddfab0d8e8.bin","p48-f89859ddfab0d8e8.bin","p49-f89859ddfab0d8e8.bin"]]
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
