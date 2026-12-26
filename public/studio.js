const past=[],future=[]
let edge='A',unit='0.1'
function snapshot(){
 const {clips,draft,grid,marks,index}=s
 return JSON.stringify({clips,draft,grid,marks,index})
}
function checkpoint(){
 if(!s.id)return
 const before=snapshot()
 if(past.at(-1)!==before)past.push(before)
 if(past.length>60)past.shift()
 future.length=0
 updateUndo()
}
function updateUndo(){
 $('undo').disabled=!past.length
 $('redo').disabled=!future.length
}
function clearEdits(){clearPoint();past.length=future.length=0;edge='A';$('modeTip').textContent=''}
function restore(from,to){
 if(!from.length)return
 clearPoint()
 pause();resetTap();seq=false;laps=0
 to.push(snapshot())
 delete s.grid
 Object.assign(s,JSON.parse(from.pop()))
 applyRate();reveal(edge==='A'?cfg().a:end());save();render()
}
on('undo',()=>restore(past,future))
on('redo',()=>restore(future,past))

function focusEdge(k){
 edge=k
 for(const id of ['A','B'])$('trim'+id).classList.toggle('selected',k===id)
}
function setUnit(value){
 unit=value
 for(const b of document.querySelectorAll('[data-unit]')){
  const active=b.dataset.unit===unit
  b.classList.toggle('active',active)
  b.setAttribute('aria-pressed',active)
 }
}
for(const b of document.querySelectorAll('[data-unit]'))b.onclick=()=>setUnit(b.dataset.unit)
function stepSize(){
 const g=grid()
 return unit==='beat'?60/g.bpm:unit==='bar'?60*g.meter/g.bpm:Number(unit)
}
function studioUI(){
 const c=cfg(),enabled=s.duration>=.5
 updateUndo();focusEdge(edge)
 $('clipCount').textContent=s.clips.length||''
 $('selectionLabel').textContent=s.index<0?tr('新選段'):c.name+' · '+tr('自動儲存')
 $('save').lastChild.textContent=s.index<0?tr('儲存區段'):tr('另存區段')
 $('gap').value=c.gap||0;$('lead').value=c.lead||0
 $('countState').textContent=[c.lead?tr('前置 {0} 小節',c.lead):'',c.intro?tr('預備 {0} 拍',c.beats):''].filter(Boolean).join(' · ')
 $('nowA').disabled=$('nowB').disabled=$('pointSource').disabled=!enabled
 $('focusRate').textContent=pct(c.rate)
 $('focusLoop').classList.toggle('active',c.loop)
 for(const b of document.querySelectorAll('#aLess,#aMore,#bLess,#bMore,#earlier,#later,#zoomAB'))b.disabled=!enabled
 for(const id of ['gap','lead'])$(id).disabled=!s.id
 for(const id of ['listenA','listenB','restart','focusA','focusLoop','focusSlower','focusFaster'])$(id).disabled=!ready||!enabled
}
for(let i=1;i<=5;i++)$('gap').add(new Option(tr('{0} 秒',i),i))
for(let key of ['gap','lead'])$(key).onchange=e=>{
 if(waiting||audition)pause()
 checkpoint();cfg()[key]=Number(e.target.value);cfg().loop=true;save();render()
}
function drawClips(box){
 if(!s.clips.length)box.append(el('div',tr('在下方時間軸選好 A、B，再按「儲存區段」。'),'empty'))
 s.clips.forEach((c,i)=>{
  const row=el('div','','clipLine')
  const pick=btn('',()=>choose(i,true),i===s.index?'active':'')
  pick.classList.add('pick')
  const title=el('span')
  title.append(el('b',c.name))
  if(c.note)title.append(el('em',c.note))
  pick.title=c.name+(c.note?' · '+c.note:'')
  pick.append(title,el('small',stamp(c.a)+' – '+stamp(c.b)+' · '+pct(c.rate)+' · '+tr('{0} 次',c.repeat||'∞')))
  const done=btn(c.done?'✓':'○',()=>{checkpoint();c.done=!c.done;save();list()},'ghost done')
  done.title=c.done?tr('標為未完成'):tr('標為完成')
  done.setAttribute('aria-label',c.name+' '+done.title)
  const menu=btn('⋯',()=>manageClip(i),'ghost more')
  menu.title=tr('管理 {0}',c.name);menu.setAttribute('aria-label',menu.title)
  row.append(pick,done,menu)
  box.append(row)
 })
}
function manageClip(i){
 const c=s.clips[i],box=dialog(c.name)
 if(c.note)box.append(el('p',c.note))
 box.append(btn(tr('編輯區段'),()=>{closeDlg();clip(i)},'primary'))
 for(const [label,d] of [[tr('上移'),-1],[tr('下移'),1]]){
  const move=btn(label,()=>{closeDlg();moveRow(i,i+d)})
  move.disabled=i+d<0||i+d>=s.clips.length
  box.append(move)
 }
 box.append(btn(tr('刪除區段'),()=>{
  if(!confirm(tr('刪除「{0}」？',c.name)))return
  closeDlg();checkpoint();pause();seq=false;laps=0
  if(s.index===i){s.draft=base();s.index=-1;clearPoint();applyRate()}
  else if(i<s.index)s.index--
  s.clips.splice(i,1);save();render()
 },'danger'))
}
function moveRow(i,j){
 checkpoint();seq=false
 s.index=reordered(s.clips,s.index,i,j)
 save();render()
 $('list').children[j].scrollIntoView({block:'nearest'})
}
function commitBounds(pair,fresh=false,go=false){
 $('setResult').textContent=''
 if(!pair||!pair.every(Number.isFinite)||pair[1]-pair[0]<.5-1e-8){
  $('modeTip').textContent=tr('區段至少需要 0.5 秒。');paint();return
 }
 const [a,b]=pair
 if(!fresh&&cfg().a===a&&end()===b){
  $('modeTip').textContent=tr('已到邊界，A 與 B 至少需相隔 0.5 秒。')
  paint();return
 }
 $('modeTip').textContent=''
 checkpoint()
 if(audition||waiting)pause()
 cancelClicks();seq=false;laps=0;resetTap()
 if(fresh){
  const c={...cfg(),repeat:0}
  delete c.name;delete c.done;delete c.note
  s.draft=c;s.index=-1
 }
 Object.assign(cfg(),{a,b,loop:true})
 if(go||(playing&&(s.pos<a||s.pos>=b)))seek(a)
 save();render()
}
function range(a,b,go=true){commitBounds([a,b],true,go)}
function adjust(k,t,snap=false){
 if(s.duration<.5)return
 focusEdge(k)
 const v=snap?snapTime(t):t
 const pair=editBounds([cfg().a,end()],k,v,dur())
 commitBounds(pair)
 reveal(pair[k==='A'?0:1]);paint()
}
function nudge(k,by){
 adjust(k,Math.round(((k==='A'?cfg().a:end())+by)*1e6)/1e6)
}
for(const k of ['A','B']){
 on(k.toLowerCase()+'Less',()=>nudge(k,-stepSize()))
 on(k.toLowerCase()+'More',()=>nudge(k,stepSize()))
}
function setAtPlayhead(k){
 const t=current()
 const result=$('setResult')
 if(!Number.isFinite(t)||!s.duration)return
 if(k==='A'&&t>end()-.5||k==='B'&&t<cfg().a+.5){
  result.textContent=k==='A'?tr('起點必須比 B 早至少 0.5 秒，請先調整 B。'):tr('終點必須比 A 晚至少 0.5 秒，請先調整 A。')
  return
 }
 // Capture the time exactly. Only timeline gestures use beat snapping.
 adjust(k,t,false)
 result.textContent=tr('{0} 已設為 {1}',k==='A'?tr('起點 A'):tr('終點 B'),precise(t))
}
for(const k of ['A','B']){
 on('now'+k,()=>setAtPlayhead(k))
 on(k.toLowerCase(),()=>setAtPlayhead(k))
}
for(const [id,sign] of [['earlier',-1],['later',1]])on(id,()=>{
 const amount=stepSize()
 const pair=editBounds([cfg().a,end()],'move',sign*amount,dur())
 commitBounds(pair);reveal(sign<0?pair[0]:pair[1]);paint()
})
on('reset',()=>{
 clearPoint();checkpoint();pause();resetTap();s.index=-1;s.draft=base();seq=false;laps=0;zoom=1;offset=0
 $('modeTip').textContent='';applyRate();save();render()
})
on('toggleSync',()=>$('beatDialog').showModal())
on('loopConfig',()=>$('loopDialog').showModal())
on('help',()=>$('guide').showModal())
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>$(b.dataset.close).close()
function focusLabel(active){
 const text=active?tr('退出'):tr('全螢幕')
 $('focusMode').innerHTML=icon('fit')+text
 $('focusMode').title=text
 $('focusMode').setAttribute('aria-label',text)
}
function stage(active){
 document.body.classList.toggle('staging',active)
 focusLabel(active)
 window.scrollTo(0,0);paint()
}
on('focusMode',async()=>{
 const active=!document.body.classList.contains('staging')
 stage(active)
 try{
  if(active)await document.documentElement.requestFullscreen?.()
  else if(document.fullscreenElement)await document.exitFullscreen()
 }catch{} // The in-page view also works without native fullscreen.
})
document.addEventListener('fullscreenchange',()=>{
 if(!document.fullscreenElement&&document.body.classList.contains('staging'))stage(false)
})
on('focusA',()=>$('restart').click());on('focusLoop',()=>$('loop').click())
on('focusSlower',()=>rate(rates[Math.max(0,rates.indexOf(cfg().rate)-1)]))
on('focusFaster',()=>rate(rates[Math.min(rates.length-1,rates.indexOf(cfg().rate)+1)]))
addEventListener('keydown',e=>{
 if(['modal','loopDialog','beatDialog','guide'].some(k=>$(k).open)||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return
 if(e.code==='Escape'&&document.body.classList.contains('staging')){$('focusMode').click();return}
 if(!s.id||e.altKey)return
 if(e.ctrlKey||e.metaKey){
  if(['KeyZ','KeyY'].includes(e.code)){e.preventDefault();$(e.shiftKey||e.code==='KeyY'?'redo':'undo').click()}
  return
 }
 if(['ArrowRight','ArrowLeft'].includes(e.code)){
  e.preventDefault()
  nudge(edge,(e.code==='ArrowRight'?1:-1)*stepSize())
  return
 }
 if(e.repeat)return
 if(e.code==='KeyT'){e.preventDefault();tap();return}
 const id={KeyA:'a',KeyB:'b',KeyL:'loop',Space:'play'}[e.code]
 if(id){e.preventDefault();$(id).click()}
})
