let taps=[],tapKey='',tapHint='',lastBeat=null,scheduled=[],lastLight=-1
function grid(){
 return cfg().grid||s.grid||{bpm:cfg().bpm,anchor:0,meter:4,snap:'off',enabled:false,metro:false}
}
function resetTap(){taps=[];tapKey='';tapHint=''}
function cancelClicks(){
 for(let o of scheduled)try{o.stop()}catch{}
 scheduled=[];lastBeat=null
}
function setGrid(diff,keep=false){
 if(!s.id)return
 if(!keep||taps.length===4)checkpoint()
 if(waiting)pause()
 cancelClicks()
 if(!keep)resetTap()
 let target=cfg().grid?cfg():s
 target.grid={...grid(),...diff}
 save();syncUI();paint()
}
function syncUI(){
 const g=grid()
 $('scope').value=cfg().grid?'clip':'song'
 $('scope').disabled=!s.id||s.index<0&&!cfg().grid
 for(let id of ['tap','tempo','meter','anchor','snap','gridBtn','metro'])$(id).disabled=!s.id
 $('clickVolume').value=g.volume??55
 $('offsetText').textContent=signedMs(g.shift||0)
 for(let el of document.querySelectorAll('[data-ms],[data-tempo],#clickVolume,#zeroOffset'))el.disabled=!s.id
 $('tempo').value=$('bpm').value=g.bpm
 $('meter').value=g.meter;$('snap').value=g.snap
 for(let [id,v] of [['metro',g.metro],['gridBtn',g.enabled]]){
 $(id).classList.toggle('active',v);$(id).setAttribute('aria-pressed',v)
 }
 $('actual').textContent=s.id?tr('播放 {0} BPM',+(g.bpm*cfg().rate).toFixed(1)):''
 $('lights').innerHTML='<i></i>'.repeat(g.meter);lastLight=-1
 const details=(g.meter===6?'6/8':g.meter+'/4')+' · '+tr('基準 {0} · 偏移 {1}',precise(g.anchor),signedMs(g.shift||0))
 $('syncInfo').textContent=details+' · '+(g.meter===6?tr('每拍為八分音符'):tr('每拍為四分音符'))
 $('beatStatus').textContent=tapHint||(g.enabled||g.metro||g.snap!=='off'?details:s.id?tr('跟著音樂敲 8 拍，再設定小節起點。'):'')
 for(let b of document.querySelectorAll('[data-bars]'))b.disabled=!s.duration
 showBeat(s.pos)
}
function precise(t){return stamp(t,3)}
function showBeat(t){
 let g=grid(),v=(g.enabled||g.metro)?beatIndex(Math.floor(beatAt(t,g)+.0001),g):-1
 if(v===lastLight)return
 lastLight=v;Array.from($('lights').children).forEach((n,i)=>n.classList.toggle('lit',i===v))
}
function current(){return ready&&playing&&Date.now()>lock?p.getCurrentTime():s.pos}
function tap(){
 if(!s.id)return
 let now=performance.now(),r=ready&&playing?p.getPlaybackRate():cfg().rate,key=s.id+'/'+s.index+'/'+r
 let gap=now-taps.at(-1)
 if(tapKey!==key||gap>Math.min(8500,2600/r))resetTap()
 else if(gap<105)return
 tapKey=key;taps.push(now);if(taps.length>16)taps.shift()
 let bpm=estimate(taps,r)
 tapHint=tr('已敲 {0} 拍',taps.length)+' · '+(bpm?tr('原速 {0} BPM，請在強拍設定第一拍',bpm):taps.length<4?tr('繼續敲至 8 拍'):tr('節奏不穩，請繼續敲拍'))
 if(bpm)setGrid({bpm,enabled:true},true);else syncUI()
}
$('tap').onpointerdown=e=>{if(e.button===0)tap()}
on('tap',e=>{if(!e.detail)tap()})
let selectedPoint=null
function clearPoint(){
 selectedPoint=null
 $('pickedOption').disabled=true
 $('pickedOption').textContent=tr('選取點')
 $('pointSource').value='now'
 $('originHelp').textContent=''
 $('setResult').textContent=''
}
function pickPoint(t){
 selectedPoint=clamp(t,0,dur())
 $('pickedOption').disabled=false
 $('pickedOption').textContent=tr('選取點')+' '+precise(selectedPoint)
 $('pointSource').value='picked'
 $('originHelp').textContent=tr('已固定選取點')
 jump(selectedPoint)
}
function selectedTime(){
 switch($('pointSource').value){
  case 'picked':return selectedPoint??current()
  case 'A':return cfg().a
  case 'B':return end()
  default:return current()
 }
}
$('pointSource').onchange=()=>{
 $('originHelp').textContent=$('pointSource').value==='now'?tr('使用目前播放時間'):tr('使用 {0} 對拍',precise(selectedTime()))
 paint()
}
on('anchor',()=>{
 const t=selectedTime()
 if(!Number.isFinite(t))return
 setGrid({anchor:Math.max(0,t),shift:0,enabled:true})
 $('originHelp').textContent=tr('小節起點已設為 {0}',precise(t))
})
for(let button of document.querySelectorAll('[data-ms]')){
 button.onclick=()=>setGrid({shift:Math.round((grid().shift||0)*1000+Number(button.dataset.ms))/1000,enabled:true})
}
on('zeroOffset',()=>setGrid({shift:0,enabled:true}))
for(let button of document.querySelectorAll('[data-tempo]')){
 button.onclick=()=>{
  const v=button.dataset.tempo,b=grid().bpm
  const next=v==='half'?b/2:v==='double'?b*2:b+Number(v)
  if(next<30||next>300){$('syncInfo').textContent=$('beatStatus').textContent=tr('原曲速度範圍為 30 至 300 BPM。');return}
  setGrid({bpm:Math.round(next*10)/10,enabled:true})
 }
}
$('clickVolume').oninput=e=>{
 const target=cfg().grid?cfg():s
 target.grid={...grid(),volume:+e.target.value}
 save()
}
for(let id of ['tempo','bpm'])$(id).onchange=e=>{let v=+e.target.value;if(v>=30&&v<=300)setGrid({bpm:Math.round(v*10)/10,enabled:true});else syncUI()}
$('meter').onchange=e=>setGrid({meter:+e.target.value,enabled:true})
$('snap').onchange=e=>setGrid({snap:e.target.value,enabled:true})
on('gridBtn',()=>setGrid({enabled:!grid().enabled}))
on('metro',()=>{audio();setGrid({metro:!grid().metro})})
$('scope').onchange=e=>{
 if(e.target.value==='clip'){checkpoint();cfg().grid={...grid()}}
 else{if(!confirm(tr('移除此區段的獨立節拍設定，改用全曲設定？')))return syncUI();checkpoint();delete cfg().grid}
 cancelClicks();resetTap();save();syncUI();paint()
}
function selectBars(n){
 let g=grid(),a=aligned(cfg().a,g,dur(),'bar'),b=a+n*g.meter*60/g.bpm
 if(b>dur()+.001){$('syncInfo').textContent=$('beatStatus').textContent=tr('剩餘時間不足，請把 A 往前移。');return}
 setGrid({enabled:true});range(a,Math.min(b,dur()));if($('beatDialog').open)$('beatDialog').close()
}
for(let b of document.querySelectorAll('[data-bars]'))b.onclick=()=>selectBars(+b.dataset.bars)
function snapTime(t){return aligned(t,grid(),dur())}
function clickTrack(t){
 let g=grid()
 if(!g.metro||!playing||waiting||!ctx||ctx.state!=='running')return
 let r=p.getPlaybackRate()||cfg().rate,n=Math.ceil(beatAt(t-(lastBeat===null ? .075 : .028)*r,g)),at=originOf(g)+n*60/g.bpm,delay=(at-t)/r
 if(n===lastBeat||delay>.095||at<0||(!audition&&(cfg().loop||seq)&&at>=end()-.001))return
 lastBeat=n
 let start=ctx.currentTime+Math.max(0,delay),o=ctx.createOscillator(),amp=ctx.createGain()
 const accent=beatIndex(n,g)===0
 const level=(g.volume??55)/100
 if(level===0)return
 o.type=accent?'triangle':'sine'
 o.frequency.value=accent?1480:820;amp.gain.setValueAtTime(level*(accent ? .39 : .22),start);amp.gain.exponentialRampToValueAtTime(.0001,start+.045)
 o.connect(amp).connect(ctx.destination);scheduled.push(o);o.onended=()=>{scheduled=scheduled.filter(v=>v!==o);amp.disconnect()};o.start(start);o.stop(start+.05)
}

// The loop guard blocks stale end-of-segment events during a seek.
// Resume the click as soon as the player reports the new position.
function tickAudio(){
 if(!ready||!playing||waiting||audition||!grid().metro||!ctx)return
 if(pendingStart&&!pendingStart.positioned)return
 let t=p.getCurrentTime()
 if(!Number.isFinite(t)||Date.now()<lock&&(t<s.pos-.08||t>s.pos+.8))return
 clickTrack(t)
}
setInterval(tickAudio,20)
