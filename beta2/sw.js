// Stay in this game's folder. Cache only the public shell and sealed packs.
const prefix='beta2-lantern-travel-bag-'
const version='026cfdfe710286ff'
const cacheName=prefix+version
const root=self.registration.scope
const files=['./','garden-026cfdfe710286ff.js','house-180.png','house-192.png','house-512.png',
  ...["p0-026cfdfe710286ff.bin","p1-38c5808490a3553f.bin","p2-38c5808490a3553f.bin","p3-38c5808490a3553f.bin","p4-38c5808490a3553f.bin","p5-38c5808490a3553f.bin","p6-38c5808490a3553f.bin","p7-38c5808490a3553f.bin","p8-38c5808490a3553f.bin","p9-38c5808490a3553f.bin","p10-38c5808490a3553f.bin","p11-026cfdfe710286ff.bin","p12-38c5808490a3553f.bin","p13-38c5808490a3553f.bin","p14-d35c48e3fa82f96a.bin","p15-38c5808490a3553f.bin","p16-b0e780677731834c.bin","p17-38c5808490a3553f.bin","p18-38c5808490a3553f.bin","p19-026cfdfe710286ff.bin","p20-b0e780677731834c.bin","p21-38c5808490a3553f.bin","p22-38c5808490a3553f.bin","p23-38c5808490a3553f.bin","p24-3dc5a15c78b0d170.bin","p25-3dc5a15c78b0d170.bin","p26-3dc5a15c78b0d170.bin","p27-3dc5a15c78b0d170.bin","p28-3dc5a15c78b0d170.bin","p29-3dc5a15c78b0d170.bin","p30-3dc5a15c78b0d170.bin","p31-3dc5a15c78b0d170.bin","p32-3dc5a15c78b0d170.bin","p33-3dc5a15c78b0d170.bin","p34-3dc5a15c78b0d170.bin","p35-3dc5a15c78b0d170.bin","p36-3dc5a15c78b0d170.bin","p37-3dc5a15c78b0d170.bin","p38-3dc5a15c78b0d170.bin","p39-3dc5a15c78b0d170.bin","p40-3dc5a15c78b0d170.bin","p41-3dc5a15c78b0d170.bin","p42-3dc5a15c78b0d170.bin","p43-3dc5a15c78b0d170.bin","p44-3dc5a15c78b0d170.bin","p45-3dc5a15c78b0d170.bin","p46-3dc5a15c78b0d170.bin","p47-3dc5a15c78b0d170.bin","p48-3dc5a15c78b0d170.bin","p49-3dc5a15c78b0d170.bin"]]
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
