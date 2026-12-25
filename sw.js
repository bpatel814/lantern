// Stay in this game's folder. Cache only the public shell and sealed packs.
const prefix='lantern-travel-bag-'
const version='f5ba7ab712ce0721'
const cacheName=prefix+version
const root=self.registration.scope
const files=['./','garden-f5ba7ab712ce0721.js','house-180.png','house-192.png','house-512.png','move.html','move.js',
  ...["p0-f5ba7ab712ce0721.bin","p1-f5ba7ab712ce0721.bin","p2-f5ba7ab712ce0721.bin","p3-f5ba7ab712ce0721.bin","p4-f5ba7ab712ce0721.bin","p5-f5ba7ab712ce0721.bin","p6-f5ba7ab712ce0721.bin","p7-f5ba7ab712ce0721.bin","p8-f5ba7ab712ce0721.bin","p9-f5ba7ab712ce0721.bin","p10-f5ba7ab712ce0721.bin","p11-f5ba7ab712ce0721.bin","p12-f5ba7ab712ce0721.bin","p13-f5ba7ab712ce0721.bin","p14-f5ba7ab712ce0721.bin","p15-f5ba7ab712ce0721.bin","p16-f5ba7ab712ce0721.bin","p17-f5ba7ab712ce0721.bin","p18-f5ba7ab712ce0721.bin","p19-f5ba7ab712ce0721.bin","p20-f5ba7ab712ce0721.bin","p21-f5ba7ab712ce0721.bin","p22-f5ba7ab712ce0721.bin","p23-f5ba7ab712ce0721.bin","p24-f5ba7ab712ce0721.bin","p25-f5ba7ab712ce0721.bin","p26-f5ba7ab712ce0721.bin","p27-f5ba7ab712ce0721.bin","p28-f5ba7ab712ce0721.bin","p29-f5ba7ab712ce0721.bin","p30-f5ba7ab712ce0721.bin","p31-f5ba7ab712ce0721.bin","p32-f5ba7ab712ce0721.bin","p33-f5ba7ab712ce0721.bin","p34-f5ba7ab712ce0721.bin","p35-f5ba7ab712ce0721.bin","p36-f5ba7ab712ce0721.bin","p37-f5ba7ab712ce0721.bin","p38-f5ba7ab712ce0721.bin","p39-f5ba7ab712ce0721.bin","p40-f5ba7ab712ce0721.bin","p41-f5ba7ab712ce0721.bin","p42-f5ba7ab712ce0721.bin","p43-f5ba7ab712ce0721.bin","p44-f5ba7ab712ce0721.bin","p45-f5ba7ab712ce0721.bin","p46-f5ba7ab712ce0721.bin","p47-f5ba7ab712ce0721.bin","p48-f5ba7ab712ce0721.bin","p49-f5ba7ab712ce0721.bin"]]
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
  if(req.mode==='navigate' && target.href.startsWith(root) && /^(beta|beta2|beta3)(\/|$)/.test(target.href.slice(root.length).split('?')[0])) return e.respondWith(new Response("<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\"><meta name=\"theme-color\" content=\"#1e1a17\"><meta name=\"referrer\" content=\"no-referrer\"><meta name=\"robots\" content=\"noindex,nofollow\"><title>Lantern Garden</title><style>html{background:#1e1a17}</style><script>location.replace(location.pathname.replace(/\\/beta\\d*(\\/.*)?$/,'/')+location.hash)</script></head><body></body></html>",{headers:{'Content-Type':'text/html; charset=utf-8'}}))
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
