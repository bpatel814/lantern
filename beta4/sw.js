// Stay in this game's folder. Cache only the public shell and sealed packs.
const prefix='beta4-lantern-travel-bag-'
const version='0f0e16d54cfa5a9e'
const cacheName=prefix+version
const root=self.registration.scope
const files=['./','garden-0f0e16d54cfa5a9e.js','house-180.png','house-192.png','house-512.png',
  ...["p0-0f0e16d54cfa5a9e.bin","p1-0f0e16d54cfa5a9e.bin","p2-0f0e16d54cfa5a9e.bin","p3-0f0e16d54cfa5a9e.bin","p4-0f0e16d54cfa5a9e.bin","p5-0f0e16d54cfa5a9e.bin","p6-0f0e16d54cfa5a9e.bin","p7-0f0e16d54cfa5a9e.bin","p8-0f0e16d54cfa5a9e.bin","p9-0f0e16d54cfa5a9e.bin","p10-0f0e16d54cfa5a9e.bin","p11-0f0e16d54cfa5a9e.bin","p12-0f0e16d54cfa5a9e.bin","p13-0f0e16d54cfa5a9e.bin","p14-0f0e16d54cfa5a9e.bin","p15-0f0e16d54cfa5a9e.bin","p16-0f0e16d54cfa5a9e.bin","p17-0f0e16d54cfa5a9e.bin","p18-0f0e16d54cfa5a9e.bin","p19-0f0e16d54cfa5a9e.bin","p20-0f0e16d54cfa5a9e.bin","p21-0f0e16d54cfa5a9e.bin","p22-0f0e16d54cfa5a9e.bin","p23-0f0e16d54cfa5a9e.bin","p24-0f0e16d54cfa5a9e.bin","p25-0f0e16d54cfa5a9e.bin","p26-0f0e16d54cfa5a9e.bin","p27-0f0e16d54cfa5a9e.bin","p28-0f0e16d54cfa5a9e.bin","p29-0f0e16d54cfa5a9e.bin","p30-0f0e16d54cfa5a9e.bin","p31-0f0e16d54cfa5a9e.bin","p32-0f0e16d54cfa5a9e.bin","p33-0f0e16d54cfa5a9e.bin","p34-0f0e16d54cfa5a9e.bin","p35-0f0e16d54cfa5a9e.bin","p36-0f0e16d54cfa5a9e.bin","p37-0f0e16d54cfa5a9e.bin","p38-0f0e16d54cfa5a9e.bin","p39-0f0e16d54cfa5a9e.bin","p40-0f0e16d54cfa5a9e.bin","p41-0f0e16d54cfa5a9e.bin","p42-0f0e16d54cfa5a9e.bin","p43-0f0e16d54cfa5a9e.bin","p44-0f0e16d54cfa5a9e.bin","p45-0f0e16d54cfa5a9e.bin","p46-0f0e16d54cfa5a9e.bin","p47-0f0e16d54cfa5a9e.bin","p48-0f0e16d54cfa5a9e.bin","p49-0f0e16d54cfa5a9e.bin"]]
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
