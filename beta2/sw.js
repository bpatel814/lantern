// Stay in this game's folder. Cache only the public shell and sealed packs.
const prefix='beta2-lantern-travel-bag-'
const version='1ae3abe52075f5d9'
const cacheName=prefix+version
const root=self.registration.scope
const files=['./','garden-1ae3abe52075f5d9.js','house-180.png','house-192.png','house-512.png',
  ...["p0-1ae3abe52075f5d9.bin","p1-38c5808490a3553f.bin","p2-38c5808490a3553f.bin","p3-38c5808490a3553f.bin","p4-38c5808490a3553f.bin","p5-38c5808490a3553f.bin","p6-38c5808490a3553f.bin","p7-38c5808490a3553f.bin","p8-38c5808490a3553f.bin","p9-38c5808490a3553f.bin","p10-38c5808490a3553f.bin","p11-38c5808490a3553f.bin","p12-38c5808490a3553f.bin","p13-38c5808490a3553f.bin","p14-d35c48e3fa82f96a.bin","p15-38c5808490a3553f.bin","p16-b0e780677731834c.bin","p17-38c5808490a3553f.bin","p18-38c5808490a3553f.bin","p19-38c5808490a3553f.bin","p20-b0e780677731834c.bin","p21-38c5808490a3553f.bin","p22-38c5808490a3553f.bin","p23-38c5808490a3553f.bin","p24-38c5808490a3553f.bin","p25-38c5808490a3553f.bin","p26-38c5808490a3553f.bin","p27-38c5808490a3553f.bin","p28-38c5808490a3553f.bin","p29-38c5808490a3553f.bin","p30-38c5808490a3553f.bin","p31-38c5808490a3553f.bin","p32-38c5808490a3553f.bin","p33-38c5808490a3553f.bin","p34-38c5808490a3553f.bin","p35-38c5808490a3553f.bin","p36-38c5808490a3553f.bin","p37-38c5808490a3553f.bin","p38-38c5808490a3553f.bin","p39-38c5808490a3553f.bin","p40-38c5808490a3553f.bin","p41-38c5808490a3553f.bin","p42-38c5808490a3553f.bin","p43-38c5808490a3553f.bin","p44-38c5808490a3553f.bin","p45-38c5808490a3553f.bin","p46-38c5808490a3553f.bin","p47-38c5808490a3553f.bin"]]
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
