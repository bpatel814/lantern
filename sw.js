// Stay in this game's folder. Cache only the public shell and sealed packs.
const prefix='lantern-travel-bag-'
const version='4cd5439915a6690d'
const cacheName=prefix+version
const root=self.registration.scope
const files=['./','garden-4cd5439915a6690d.js','house-180.png','house-192.png','house-512.png','move.html','move.js',
  ...["p0-4cd5439915a6690d.bin","p1-302e1132ed0ad153.bin","p2-302e1132ed0ad153.bin","p3-302e1132ed0ad153.bin","p4-302e1132ed0ad153.bin","p5-302e1132ed0ad153.bin","p6-302e1132ed0ad153.bin","p7-302e1132ed0ad153.bin","p8-302e1132ed0ad153.bin","p9-302e1132ed0ad153.bin","p10-302e1132ed0ad153.bin","p11-302e1132ed0ad153.bin","p12-302e1132ed0ad153.bin","p13-302e1132ed0ad153.bin","p14-302e1132ed0ad153.bin","p15-302e1132ed0ad153.bin","p16-302e1132ed0ad153.bin","p17-302e1132ed0ad153.bin","p18-302e1132ed0ad153.bin","p19-302e1132ed0ad153.bin","p20-302e1132ed0ad153.bin","p21-302e1132ed0ad153.bin","p22-302e1132ed0ad153.bin","p23-302e1132ed0ad153.bin","p24-302e1132ed0ad153.bin","p25-302e1132ed0ad153.bin","p26-302e1132ed0ad153.bin","p27-302e1132ed0ad153.bin","p28-302e1132ed0ad153.bin","p29-302e1132ed0ad153.bin","p30-302e1132ed0ad153.bin","p31-302e1132ed0ad153.bin","p32-302e1132ed0ad153.bin","p33-302e1132ed0ad153.bin","p34-302e1132ed0ad153.bin","p35-302e1132ed0ad153.bin","p36-182e16dc688ee09e.bin","p37-182e16dc688ee09e.bin","p38-182e16dc688ee09e.bin","p39-182e16dc688ee09e.bin","p40-302e1132ed0ad153.bin","p41-302e1132ed0ad153.bin","p42-302e1132ed0ad153.bin","p43-302e1132ed0ad153.bin","p44-302e1132ed0ad153.bin","p45-302e1132ed0ad153.bin","p46-302e1132ed0ad153.bin","p47-302e1132ed0ad153.bin","p48-302e1132ed0ad153.bin","p49-302e1132ed0ad153.bin"]]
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
  if(req.mode==='navigate' && target.href.startsWith(root) && /^(beta|beta2|beta3|beta4)(\/|$)/.test(target.href.slice(root.length).split('?')[0])) return e.respondWith(new Response("<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\"><meta name=\"theme-color\" content=\"#1e1a17\"><meta name=\"referrer\" content=\"no-referrer\"><meta name=\"robots\" content=\"noindex,nofollow\"><title>Lantern Garden</title><style>html{background:#1e1a17}</style><script>location.replace(location.pathname.replace(/\\/beta\\d*(\\/.*)?$/,'/')+location.hash)</script></head><body></body></html>",{headers:{'Content-Type':'text/html; charset=utf-8'}}))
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
