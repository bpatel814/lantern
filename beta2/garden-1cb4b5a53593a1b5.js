// A complete invite unlocks this copy locally. The host receives only
// requests for the shell, icons and numbered encrypted files.
const $=s=>document.querySelector(s)
const text=new TextDecoder()
const local=new URL('./',location.href)
const packs=["p0-1cb4b5a53593a1b5.bin","p1-d35c48e3fa82f96a.bin","p2-d35c48e3fa82f96a.bin","p3-d35c48e3fa82f96a.bin","p4-d35c48e3fa82f96a.bin","p5-d35c48e3fa82f96a.bin","p6-d35c48e3fa82f96a.bin","p7-d35c48e3fa82f96a.bin","p8-d35c48e3fa82f96a.bin","p9-d35c48e3fa82f96a.bin","p10-4db62904238a9bef.bin","p11-d35c48e3fa82f96a.bin","p12-d35c48e3fa82f96a.bin","p13-d35c48e3fa82f96a.bin","p14-d35c48e3fa82f96a.bin","p15-4db62904238a9bef.bin","p16-4db62904238a9bef.bin","p17-4db62904238a9bef.bin","p18-48a8395de085b26c.bin","p19-1cb4b5a53593a1b5.bin","p20-1cb4b5a53593a1b5.bin"]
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
    window.garden={
      url:name=>urls.get(name),
      bring:async name=>urls.get(name)||(await more(),urls.get(name)),
      book,
      page(slug){
        const n=book.findIndex(p=>p.slug===slug)+1
        if(!n) throw Error('unknown painting')
        if(!pending.has(n))pending.set(n,unpack(key,n).catch(e=>{pending.delete(n);throw e}))
        pending.get(n).then(()=>setTimeout(()=>more().catch(()=>{}),900),()=>{})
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
    if (fresh) sessionStorage.setItem('beta2-open','1')
    else open=!!sessionStorage.getItem('beta2-open')
  } catch {}
  if (!open) { location.replace('../'+location.hash); return false }
  query.delete('in')
  if (fresh) history.replaceState(null,'',location.pathname+(String(query)?'?'+query:'')+location.hash)
  window.betaOpen=fresh?'new':'again'
  return true
}
window.addEventListener('hashchange',()=>location.reload())
if (enter()) start()
