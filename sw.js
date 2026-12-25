// Stay in this game's folder. Cache only the public shell and sealed packs.
const prefix='lantern-travel-bag-'
const version='520f981e8555cf68'
const cacheName=prefix+version
const root=self.registration.scope
const files=['./','garden-520f981e8555cf68.js','house-180.png','house-192.png','house-512.png','move.html','move.js',
  ...["p0-520f981e8555cf68.bin","p1-520f981e8555cf68.bin","p2-520f981e8555cf68.bin","p3-520f981e8555cf68.bin","p4-520f981e8555cf68.bin","p5-520f981e8555cf68.bin","p6-520f981e8555cf68.bin","p7-520f981e8555cf68.bin","p8-520f981e8555cf68.bin","p9-520f981e8555cf68.bin","p10-520f981e8555cf68.bin","p11-520f981e8555cf68.bin","p12-520f981e8555cf68.bin","p13-520f981e8555cf68.bin","p14-520f981e8555cf68.bin","p15-520f981e8555cf68.bin","p16-520f981e8555cf68.bin","p17-520f981e8555cf68.bin","p18-520f981e8555cf68.bin","p19-520f981e8555cf68.bin","p20-520f981e8555cf68.bin","p21-520f981e8555cf68.bin","p22-520f981e8555cf68.bin","p23-520f981e8555cf68.bin","p24-520f981e8555cf68.bin","p25-520f981e8555cf68.bin","p26-520f981e8555cf68.bin","p27-520f981e8555cf68.bin","p28-520f981e8555cf68.bin","p29-520f981e8555cf68.bin","p30-520f981e8555cf68.bin","p31-520f981e8555cf68.bin","p32-520f981e8555cf68.bin","p33-520f981e8555cf68.bin","p34-520f981e8555cf68.bin","p35-520f981e8555cf68.bin","p36-520f981e8555cf68.bin","p37-520f981e8555cf68.bin","p38-520f981e8555cf68.bin","p39-520f981e8555cf68.bin","p40-520f981e8555cf68.bin","p41-520f981e8555cf68.bin","p42-520f981e8555cf68.bin","p43-520f981e8555cf68.bin","p44-520f981e8555cf68.bin","p45-520f981e8555cf68.bin","p46-520f981e8555cf68.bin","p47-520f981e8555cf68.bin","p48-520f981e8555cf68.bin","p49-520f981e8555cf68.bin"]]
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
  if(req.mode==='navigate' && target.href.startsWith(root) && /^(beta|beta2)(\/|$)/.test(target.href.slice(root.length).split('?')[0])) return e.respondWith(new Response("<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\"><meta name=\"theme-color\" content=\"#1e1a17\"><meta name=\"referrer\" content=\"no-referrer\"><meta name=\"robots\" content=\"noindex,nofollow\"><title>Lantern Garden</title><style>html{background:#1e1a17}</style><script>location.replace(location.pathname.replace(/\\/beta\\d*(\\/.*)?$/,'/')+location.hash)</script></head><body></body></html>",{headers:{'Content-Type':'text/html; charset=utf-8'}}))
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
