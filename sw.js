// Stay in this game's folder. Cache only the public shell and sealed packs.
const prefix='lantern-travel-bag-'
const version='332ee4c2ebd037c8'
const cacheName=prefix+version
const root=self.registration.scope
const files=['./','garden-332ee4c2ebd037c8.js','house-180.png','house-192.png','house-512.png',
  ...["p0-332ee4c2ebd037c8.bin","p1-1cd5adeca116c7af.bin","p2-1cd5adeca116c7af.bin","p3-1cd5adeca116c7af.bin","p4-1cd5adeca116c7af.bin","p5-1cd5adeca116c7af.bin","p6-1cd5adeca116c7af.bin","p7-1cd5adeca116c7af.bin","p8-1cd5adeca116c7af.bin","p9-1cd5adeca116c7af.bin","p10-1cd5adeca116c7af.bin","p11-1cd5adeca116c7af.bin","p12-1cd5adeca116c7af.bin","p13-1cd5adeca116c7af.bin","p14-1cd5adeca116c7af.bin","p15-1cd5adeca116c7af.bin","p16-1cd5adeca116c7af.bin","p17-1cd5adeca116c7af.bin","p18-332ee4c2ebd037c8.bin","p19-332ee4c2ebd037c8.bin"]]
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
  // A saved Beta address, also without a connection.
  if(req.mode==='navigate' && target.href.startsWith(root) && /^beta(\/|$)/.test(target.href.slice(root.length).split('?')[0])) return e.respondWith(new Response("<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\"><meta name=\"theme-color\" content=\"#1e1a17\"><meta name=\"referrer\" content=\"no-referrer\"><meta name=\"robots\" content=\"noindex,nofollow\"><title>Lantern Garden</title><style>html{background:#1e1a17}</style><script>location.replace(location.pathname.replace(/\\/beta\\d*(\\/.*)?$/,'/')+location.hash)</script></head><body></body></html>",{headers:{'Content-Type':'text/html; charset=utf-8'}}))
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
