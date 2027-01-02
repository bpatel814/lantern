// A complete invite unlocks this copy locally. The host receives only
// requests for the shell, icons and numbered encrypted files.
const $=s=>document.querySelector(s)
const text=new TextDecoder()
const local=new URL('./',location.href)
const packs=["p0-1d2e3fb231822819.bin","p1-ea64784a961d7ac2.bin","p2-ea64784a961d7ac2.bin","p3-ea64784a961d7ac2.bin","p4-ea64784a961d7ac2.bin","p5-ea64784a961d7ac2.bin","p6-ea64784a961d7ac2.bin","p7-ea64784a961d7ac2.bin","p8-ea64784a961d7ac2.bin","p9-ea64784a961d7ac2.bin","p10-ea64784a961d7ac2.bin","p11-ea64784a961d7ac2.bin","p12-ea64784a961d7ac2.bin","p13-ea64784a961d7ac2.bin","p14-ea64784a961d7ac2.bin","p15-ea64784a961d7ac2.bin","p16-ea64784a961d7ac2.bin","p17-ea64784a961d7ac2.bin","p18-ea64784a961d7ac2.bin","p19-ea64784a961d7ac2.bin","p20-ea64784a961d7ac2.bin","p21-ea64784a961d7ac2.bin","p22-ea64784a961d7ac2.bin","p23-ea64784a961d7ac2.bin","p24-ea64784a961d7ac2.bin","p25-302e1132ed0ad153.bin","p26-302e1132ed0ad153.bin","p27-302e1132ed0ad153.bin","p28-302e1132ed0ad153.bin","p29-302e1132ed0ad153.bin","p30-302e1132ed0ad153.bin","p31-302e1132ed0ad153.bin","p32-302e1132ed0ad153.bin","p33-302e1132ed0ad153.bin","p34-302e1132ed0ad153.bin","p35-302e1132ed0ad153.bin","p36-182e16dc688ee09e.bin","p37-182e16dc688ee09e.bin","p38-182e16dc688ee09e.bin","p39-182e16dc688ee09e.bin","p40-302e1132ed0ad153.bin","p41-302e1132ed0ad153.bin","p42-302e1132ed0ad153.bin","p43-302e1132ed0ad153.bin","p44-302e1132ed0ad153.bin","p45-302e1132ed0ad153.bin","p46-302e1132ed0ad153.bin","p47-302e1132ed0ad153.bin","p48-302e1132ed0ad153.bin","p49-ea64784a961d7ac2.bin"]
const urls=new Map(), code=new Map(), pending=new Map()
const locked=()=> {
  $('#note').textContent='This is a private garden. Use the full link you were given to come inside.'
  $('#entry').hidden=false
  $('#retry').hidden=true
}
function homeIcon() {
  const manifest={name:'Lantern Garden',short_name:'Lantern Garden',display:'standalone',
    theme_color:'#1e1a17',background_color:'#1e1a17',scope:local.href,id:local.href,
    start_url:location.href,icons:[192,512].map(n=>({sizes:n+'x'+n,type:'image/png',
      src:new URL('house-'+n+'.png',local).href}))}
  const tag=document.createElement('link')
  tag.rel='manifest'
  tag.href=URL.createObjectURL(new Blob([JSON.stringify(manifest)],{type:'application/manifest+json'}))
  document.head.append(tag)
}
async function unpack(key,n){
  const path=packs[n]
  const response=await fetch(path)
  if(!response.ok) throw Error('unavailable')
  const bytes=new Uint8Array(await response.arrayBuffer())
  const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.subarray(0,12),
    additionalData:new TextEncoder().encode(path)},key,bytes.subarray(12))
  const count=new DataView(data).getUint32(0,true)
  const entries=JSON.parse(text.decode(new Uint8Array(data,4,count)))
  let offset=4+count
  for(const [name,type,length] of entries){
    const content=new Uint8Array(data,offset,length)
    if(type==='text') code.set(name,text.decode(content))
    else urls.set(name,URL.createObjectURL(new Blob([content],{type})))
    offset+=length
  }
}
async function start(){
  const invite=location.hash.slice(1)
  if(!/^[A-Za-z0-9_-]{43}$/.test(invite)) return locked()
  $('#entry').hidden=true
  $('#note').textContent='Getting your colors ready…'
  try{
    const raw=Uint8Array.from(atob(invite.replaceAll('-','+').replaceAll('_','/')+'='),c=>c.charCodeAt(0))
    const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt','encrypt'])
    raw.fill(0)
    await unpack(key,0)
    homeIcon()
    const book=JSON.parse(code.get('book'))
    let rest
    // The gallery, the rain and the last flourish follow once the first painting is up.
    const more=()=>rest??=unpack(key,packs.length-1).catch(e=>{rest=null;throw e})
    // One pack, once. If it did not come through it can be asked for again.
    const once=n=>{
      if(!pending.has(n))pending.set(n,unpack(key,n).catch(e=>{pending.delete(n);throw e}))
      return pending.get(n)
    }
    const large=JSON.parse(code.get('large')||'{}')
    // What the game keeps of her paintings on this device is locked like the paintings themselves (js/cards.js).
    const seen=name=>new TextEncoder().encode('kept:'+name)
    window.garden={
      async seal(data,name) {
        const iv=crypto.getRandomValues(new Uint8Array(12)), shut=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:seen(name)},key,data)), all=new Uint8Array(12+shut.length)
        all.set(iv); all.set(shut,12); return all.buffer
      },
      unseal:(all,name)=>crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(all,0,12),additionalData:seen(name)},key,new Uint8Array(all,12)),
      url:name=>urls.get(name),
      bring:async name=>urls.get(name)||(await (large[name]?once(large[name]):more()),urls.get(name)),
      book,
      page(slug){
        const n=book.findIndex(p=>p.slug===slug)+1
        if(!n) throw Error('unknown painting')
        once(n).then(()=>setTimeout(()=>more().catch(()=>{}),900),()=>{})
        return pending.get(n)
      }
    }
    const content=s=>s.replace(/assets\/([a-z0-9-]+\.(?:webp|png))/g,m=>urls.get(m))
    const style=document.createElement('style')
    style.textContent=content(code.get('studio.css'))
    const modules=new Map()
    for (const name of JSON.parse(code.get('order'))){
      const js=code.get('js/'+name+'.js').replace(/from '\.\/([\w-]+)\.js'/g,(_,dep)=>"from '"+modules.get(dep)+"'")
      modules.set(name,URL.createObjectURL(new Blob([js],{type:'text/javascript'})))
    }
    const body=content(code.get('index.html'))
    code.clear()
    $('#foyer').remove()
    document.head.append(style)
    document.body.innerHTML=body
    await import(modules.get('studio'))
  } catch(e) {
    if(!$('#note')) {
      document.body.replaceChildren()
      const message=document.createElement('p')
      message.textContent='Please reopen your garden link.'
      document.body.append(message)
      return
    }
    if(e.name==='OperationError' || e.name==='InvalidCharacterError') return locked()
    $('#note').textContent='Please reconnect and try again in your browser.'
    $('#retry').hidden=false
  }
}
$('#retry').onclick=()=>location.reload()
$('#open').onclick=()=>{
  const input=$('#entry input')
  const token=input.value.trim().split('#').pop()
  input.value=''
  if(!/^[A-Za-z0-9_-]{43}$/.test(token)) {
    $('#note').textContent='Paste the whole link, including the part after #.'
    return
  }
  history.replaceState(null,'',local.href+'#'+token)
  start()
}
$('#entry input').onkeydown=e=>{if(e.key==='Enter') $('#open').click()}
window.addEventListener('hashchange',()=>location.reload())
start()
