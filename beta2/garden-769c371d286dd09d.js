// A complete invite unlocks this copy locally. The host receives only
// requests for the shell, icons and numbered encrypted files.
const $=s=>document.querySelector(s)
const text=new TextDecoder()
const local=new URL('./',location.href)
const packs=["p0-769c371d286dd09d.bin","p1-38c5808490a3553f.bin","p2-38c5808490a3553f.bin","p3-38c5808490a3553f.bin","p4-38c5808490a3553f.bin","p5-38c5808490a3553f.bin","p6-38c5808490a3553f.bin","p7-38c5808490a3553f.bin","p8-38c5808490a3553f.bin","p9-38c5808490a3553f.bin","p10-38c5808490a3553f.bin","p11-026cfdfe710286ff.bin","p12-38c5808490a3553f.bin","p13-38c5808490a3553f.bin","p14-d35c48e3fa82f96a.bin","p15-38c5808490a3553f.bin","p16-b0e780677731834c.bin","p17-38c5808490a3553f.bin","p18-38c5808490a3553f.bin","p19-026cfdfe710286ff.bin","p20-b0e780677731834c.bin","p21-38c5808490a3553f.bin","p22-769c371d286dd09d.bin","p23-769c371d286dd09d.bin","p24-3dc5a15c78b0d170.bin","p25-3dc5a15c78b0d170.bin","p26-3dc5a15c78b0d170.bin","p27-3dc5a15c78b0d170.bin","p28-3dc5a15c78b0d170.bin","p29-3dc5a15c78b0d170.bin","p30-3dc5a15c78b0d170.bin","p31-3dc5a15c78b0d170.bin","p32-3dc5a15c78b0d170.bin","p33-3dc5a15c78b0d170.bin","p34-3dc5a15c78b0d170.bin","p35-3dc5a15c78b0d170.bin","p36-3dc5a15c78b0d170.bin","p37-3dc5a15c78b0d170.bin","p38-3dc5a15c78b0d170.bin","p39-3dc5a15c78b0d170.bin","p40-3dc5a15c78b0d170.bin","p41-3dc5a15c78b0d170.bin","p42-3dc5a15c78b0d170.bin","p43-3dc5a15c78b0d170.bin","p44-3dc5a15c78b0d170.bin","p45-3dc5a15c78b0d170.bin","p46-3dc5a15c78b0d170.bin","p47-3dc5a15c78b0d170.bin","p48-3dc5a15c78b0d170.bin","p49-3dc5a15c78b0d170.bin"]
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
