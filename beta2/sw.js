// Stay in this game's folder. Cache only the public shell and sealed packs.
const prefix='beta2-lantern-travel-bag-'
const version='b0e780677731834c'
const cacheName=prefix+version
const root=self.registration.scope
const files=['./','garden-b0e780677731834c.js','house-180.png','house-192.png','house-512.png',
  ...["p0-b0e780677731834c.bin","p1-b0e780677731834c.bin","p2-b0e780677731834c.bin","p3-b0e780677731834c.bin","p4-d35c48e3fa82f96a.bin","p5-d35c48e3fa82f96a.bin","p6-b0e780677731834c.bin","p7-d35c48e3fa82f96a.bin","p8-d35c48e3fa82f96a.bin","p9-b0e780677731834c.bin","p10-b0e780677731834c.bin","p11-b0e780677731834c.bin","p12-d35c48e3fa82f96a.bin","p13-b0e780677731834c.bin","p14-d35c48e3fa82f96a.bin","p15-4db62904238a9bef.bin","p16-b0e780677731834c.bin","p17-b0e780677731834c.bin","p18-b0e780677731834c.bin","p19-b0e780677731834c.bin","p20-b0e780677731834c.bin","p21-b0e780677731834c.bin","p22-b0e780677731834c.bin","p23-b0e780677731834c.bin","p24-b0e780677731834c.bin","p25-b0e780677731834c.bin","p26-b0e780677731834c.bin","p27-b0e780677731834c.bin","p28-b0e780677731834c.bin","p29-b0e780677731834c.bin","p30-b0e780677731834c.bin","p31-b0e780677731834c.bin","p32-b0e780677731834c.bin","p33-b0e780677731834c.bin","p34-b0e780677731834c.bin","p35-b0e780677731834c.bin","p36-b0e780677731834c.bin","p37-b0e780677731834c.bin","p38-b0e780677731834c.bin","p39-b0e780677731834c.bin","p40-b0e780677731834c.bin","p41-b0e780677731834c.bin"]]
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
