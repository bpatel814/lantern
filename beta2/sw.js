// Stay in this game's folder. Cache only the public shell and sealed packs.
const prefix='beta2-lantern-travel-bag-'
const version='9ad112bde4b6a97d'
const cacheName=prefix+version
const root=self.registration.scope
const files=['./','garden-9ad112bde4b6a97d.js','house-180.png','house-192.png','house-512.png',
  ...["p0-9ad112bde4b6a97d.bin","p1-d35c48e3fa82f96a.bin","p2-d35c48e3fa82f96a.bin","p3-d35c48e3fa82f96a.bin","p4-d35c48e3fa82f96a.bin","p5-d35c48e3fa82f96a.bin","p6-d35c48e3fa82f96a.bin","p7-d35c48e3fa82f96a.bin","p8-d35c48e3fa82f96a.bin","p9-d35c48e3fa82f96a.bin","p10-4db62904238a9bef.bin","p11-d35c48e3fa82f96a.bin","p12-d35c48e3fa82f96a.bin","p13-d35c48e3fa82f96a.bin","p14-d35c48e3fa82f96a.bin","p15-4db62904238a9bef.bin","p16-4db62904238a9bef.bin","p17-4db62904238a9bef.bin","p18-48a8395de085b26c.bin","p19-1cb4b5a53593a1b5.bin","p20-1cb4b5a53593a1b5.bin"]]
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
