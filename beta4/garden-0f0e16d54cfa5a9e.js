// A complete invite unlocks this copy locally. The host receives only
// requests for the shell, icons and numbered encrypted files.
const $=s=>document.querySelector(s)
const text=new TextDecoder()
const local=new URL('./',location.href)
const packs=["p0-0f0e16d54cfa5a9e.bin","p1-0f0e16d54cfa5a9e.bin","p2-0f0e16d54cfa5a9e.bin","p3-0f0e16d54cfa5a9e.bin","p4-0f0e16d54cfa5a9e.bin","p5-0f0e16d54cfa5a9e.bin","p6-0f0e16d54cfa5a9e.bin","p7-0f0e16d54cfa5a9e.bin","p8-0f0e16d54cfa5a9e.bin","p9-0f0e16d54cfa5a9e.bin","p10-0f0e16d54cfa5a9e.bin","p11-0f0e16d54cfa5a9e.bin","p12-0f0e16d54cfa5a9e.bin","p13-0f0e16d54cfa5a9e.bin","p14-0f0e16d54cfa5a9e.bin","p15-0f0e16d54cfa5a9e.bin","p16-0f0e16d54cfa5a9e.bin","p17-0f0e16d54cfa5a9e.bin","p18-0f0e16d54cfa5a9e.bin","p19-0f0e16d54cfa5a9e.bin","p20-0f0e16d54cfa5a9e.bin","p21-0f0e16d54cfa5a9e.bin","p22-0f0e16d54cfa5a9e.bin","p23-0f0e16d54cfa5a9e.bin","p24-0f0e16d54cfa5a9e.bin","p25-0f0e16d54cfa5a9e.bin","p26-0f0e16d54cfa5a9e.bin","p27-0f0e16d54cfa5a9e.bin","p28-0f0e16d54cfa5a9e.bin","p29-0f0e16d54cfa5a9e.bin","p30-0f0e16d54cfa5a9e.bin","p31-0f0e16d54cfa5a9e.bin","p32-0f0e16d54cfa5a9e.bin","p33-0f0e16d54cfa5a9e.bin","p34-0f0e16d54cfa5a9e.bin","p35-0f0e16d54cfa5a9e.bin","p36-0f0e16d54cfa5a9e.bin","p37-0f0e16d54cfa5a9e.bin","p38-0f0e16d54cfa5a9e.bin","p39-0f0e16d54cfa5a9e.bin","p40-0f0e16d54cfa5a9e.bin","p41-0f0e16d54cfa5a9e.bin","p42-0f0e16d54cfa5a9e.bin","p43-0f0e16d54cfa5a9e.bin","p44-0f0e16d54cfa5a9e.bin","p45-0f0e16d54cfa5a9e.bin","p46-0f0e16d54cfa5a9e.bin","p47-0f0e16d54cfa5a9e.bin","p48-0f0e16d54cfa5a9e.bin","p49-0f0e16d54cfa5a9e.bin"]
const urls=new Map(), code=new Map(), pending=new Map()
const locked=()=> {
  $('#note').textContent='This is a private garden. Use the full link you were given to come inside.'
  $('#entry').hidden=false
  $('#retry').hidden=true
}
function homeIcon() {
  const manifest={name:'Lantern Garden',short_name:'Lantern Garden',display:'standalone',
    theme_color:'#1e1a17',background_color:'#1e1a17',scope:new URL('../',local).href,id:new URL('../',local).href,
    start_url:new URL('../',local).href+location.hash,icons:[192,512].map(n=>({sizes:n+'x'+n,type:'image/png',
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
    const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt'])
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
    window.garden={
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
// This Beta opens only through the gold bar. Anything else (a closed app, a saved page, a typed
// address) lands on the regular game, so that one always comes first.
function enter() {
  const query=new URLSearchParams(location.search), fresh=query.has('in')
  let open=fresh
  try {
    if (fresh) sessionStorage.setItem('beta4-open','1')
    else open=!!sessionStorage.getItem('beta4-open')
  } catch {}
  if (!open) { location.replace('../'+location.hash); return false }
  query.delete('in')
  if (fresh) history.replaceState(null,'',location.pathname+(String(query)?'?'+query:'')+location.hash)
  window.betaOpen=fresh?'new':'again'
  return true
}
window.addEventListener('hashchange',()=>location.reload())
if (enter()) start()
