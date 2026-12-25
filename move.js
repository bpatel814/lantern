// The front step of the always-on link. Whoever comes from the game at home, or opens the icon on the home screen, brings a parcel
// after the # with everything that is colored there. It is laid down here under names of its own (home-...), and the game takes it
// from there (together.js): it adds, it never takes away. The address is left at once, so the parcel does not stay in it.
// Only right after "Put it on the home screen" does it wait: this very address is what the new icon keeps, and it says how.
(async()=>{
  const [key='',text='']=location.hash.slice(1).split('.'), go=()=>location.replace('./'+(/^[\w-]{43}$/.test(key)?'#'+key:'')), icon=navigator.standalone===true || matchMedia('(display-mode: standalone)').matches
  if (!icon && sessionStorage.getItem('lantern-new-icon')) {
    sessionStorage.removeItem('lantern-new-icon'); document.documentElement.classList.add('icon'); document.querySelector('#back').onclick=go
    return
  }
  let how='bad'
  try {
    if (text==='none') how='none'
    else if (!text) how=''
    else if (/^[\w-]+$/.test(text) && /^[\w-]{43}$/.test(key)) {
      const bytes=t=>Uint8Array.from(atob(t.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
      const {v,save,wax}=JSON.parse(await new Response(new Blob([bytes(text)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text())
      if (v===1 && save && typeof save==='object' && save.pages && typeof save.pages==='object') {
        localStorage.setItem('home-quiet-palette-1',JSON.stringify(save))
        how='yes'
        await Promise.race([new Promise(done=>{
          const ask=indexedDB.open('home-lantern-wax',1)
          ask.onupgradeneeded=()=>ask.result.createObjectStore('wax')
          ask.onerror=done
          ask.onsuccess=()=>{ const t=ask.result.transaction('wax','readwrite'), box=t.objectStore('wax'); box.clear(); for (const [k,{marks,...rec}] of Object.entries(wax||{})) if (/^[a-z]+~?\/\d+$/.test(k)) try { box.put({...rec,marks:new Int16Array(bytes(marks).buffer)},k) } catch {} t.oncomplete=t.onabort=()=>{ ask.result.close(); done() } }
        }),new Promise(r=>setTimeout(r,3000))])
      }
    }
  } catch { how='bad' }
  try { if (how) sessionStorage.setItem('lantern-from-home',how) } catch {}
  go()
})()
