// This Beta is the regular game now. This takes the place of its offline helper: it drops the old copy,
// shows an open Beta window the way to the regular game, and removes itself.
self.addEventListener('install',()=>self.skipWaiting())
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const beta=new URL(self.registration.scope), name=beta.pathname.split('/').at(-2), home=beta.href.slice(0,-name.length-1)
  for (const key of await caches.keys()) if (key.startsWith(name+'-')) await caches.delete(key)
  await self.clients.claim()
  for (const page of await self.clients.matchAll({type:'window'})) {
    const at=new URL(page.url)
    // The web copy opens only with the part after #. Without it, leave the page be: a reload finds the way.
    if (at.href.startsWith(beta.href) && (at.hash || home===beta.origin+'/')) await page.navigate(home+at.hash).catch(()=>{})
  }
  await self.registration.unregister()
})()))
