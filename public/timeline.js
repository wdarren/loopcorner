const w=$('wave'),mapRail=$('overview'),points=new Set()
let drag=null,lastIcon='',mapDrag=null,lastTap=null,flagBoxes=[]
const span=()=>dur()/zoom
const atFraction=u=>offset+span()*u
const units=(e,el=w)=>clamp((e.clientX-el.getBoundingClientRect().left)/el.clientWidth,0,1)
function setView(width,anchor,fraction=.5){
 if(!s.duration)return
 const view=viewFor(dur(),width,anchor,fraction)
 offset=view.offset;zoom=view.zoom
 paint()
}
function reveal(t){
 if(!s.duration||zoom<=1)return
 if(t<offset+span()*.03||t>offset+span()*.97)setView(span(),t)
}
function zoomBy(factor){
 let focus=s.pos
 if(focus<offset||focus>offset+span())focus=atFraction(.5)
 setView(span()/factor,focus)
}
on('plus',()=>zoomBy(2));on('minus',()=>zoomBy(.5))
on('fit',()=>setView(dur(),dur()/2))
on('zoomAB',()=>setView((end()-cfg().a)*1.25,(end()+cfg().a)/2))
function canvasFor(canvas){
 const width=canvas.clientWidth,h=canvas.clientHeight,ratio=devicePixelRatio||1
 const g=canvas.getContext('2d')
 if(canvas.width!==Math.round(width*ratio)||canvas.height!==Math.round(h*ratio)){
  canvas.width=Math.round(width*ratio);canvas.height=Math.round(h*ratio)
 }
 g.setTransform(ratio,0,0,ratio,0,0);g.clearRect(0,0,width,h)
 g.font='12px ui-monospace,monospace';g.textAlign='center'
 return {g,width,h}
}
function overview(pair){
 const {g,width,h}=canvasFor(mapRail),x=t=>width*t/dur()
 g.fillStyle='#3a3c44';g.fillRect(0,8,width,h-16)
 if(!s.duration)return
 for(let c of s.clips){
  g.fillStyle='#846751';g.fillRect(x(c.a),7,Math.max(2,x(c.b-c.a)),h-14)
 }
 if(cfg().b||drag?.preview){
  g.fillStyle='#ff8552';g.fillRect(x(pair[0]),7,Math.max(2,x(pair[1]-pair[0])),h-14)
 }
 for(const m of s.marks){g.fillStyle='#ffda79';g.fillRect(x(m.at),5,2,h-10)}
 g.fillStyle='#87b9bc21';g.fillRect(x(offset),2,width/zoom,h-4)
 g.strokeStyle='#97b7bb';g.strokeRect(x(offset)+.5,2,Math.max(2,width/zoom-1),h-4)
 g.fillStyle='#fff';g.fillRect(clamp(x(s.pos),0,width-2),4,2,h-8)
}
function drawBeats(g,width,h,x){
 const m=grid()
 if(!m.enabled||!width)return
 const spacing=width*60/m.bpm/span()
 const stride=spacing>=9?1:m.meter*Math.max(1,Math.ceil(10/(spacing*m.meter)))
 const first=Math.ceil(beatAt(offset,m)/stride)*stride
 const skip=Math.max(1,Math.ceil(50/(spacing*m.meter)))
 for(let i=first;i<=beatAt(offset+span(),m)+1e-6;i+=stride){
  const down=beatIndex(i,m)===0,u=x(originOf(m)+i*60/m.bpm)
  g.fillStyle=down?'#f2cf8fcc':'#a8b2bd69'
  g.fillRect(u,down?40:46,down?1.6:1,down?h-42:h-51)
  if(down&&i>=0&&(i/m.meter)%skip===0&&u>16&&u<width-16){
   g.fillStyle='#ffe0a4';g.fillText('#'+(i/m.meter+1),u,35)
  }
 }
 g.fillStyle='#ffd475'
 g.fillRect(x(originOf(m))-1,21,2,h-21)
}
function drawFlags(g,width,h,x){
 flagBoxes=[]
 let last=-1
 g.font='12px system-ui'
 for(const m of s.marks){
  const u=x(m.at)
  if(u<0||u>width)continue
  g.fillStyle='#ffd475';g.fillRect(u,42,1,h-42)
  const text=Array.from(m.name).slice(0,9).join('')+(Array.from(m.name).length>9?'…':'')
  const length=Math.min(width,Math.ceil(g.measureText(text).width)+14)
  const left=Math.min(u,width-length)
  if(left<last)continue
  g.fillRect(left,h-23,length,20)
  g.fillStyle='#23180a';g.fillText(text,left+length/2,h-9)
  last=left+length+4
  flagBoxes.push({left,right:left+length,at:m.at})
 }
}
function stamp(t,digits=2){
 const factor=10**digits,n=Math.round(t*factor)
 return String(Math.floor(n/60/factor)).padStart(2,'0')+':'+(n/factor%60).toFixed(digits).padStart(digits?3+digits:2,'0')
}
function drawHandle(g,x,label,width,h){
 if(x<-.01||x>width+.01)return
 const a=label==='A',y=a?25:h-29
 const start=clamp(x-(a?0:30),0,width-30)
 g.fillStyle=a?'#ff8f5c':'#65ded1';g.fillRect(clamp(x-1,0,width-2),22,2,h-22)
 g.beginPath();g.roundRect(start,y,30,26,5);g.fill()
 g.fillStyle='#101318';g.font='bold 15px Arial';g.fillText(label,start+15,y+18)
}
function paint(){
 const pair=drag?.preview||[cfg().a,end()]
 $('at').textContent=stamp(pair[0]);$('bt').textContent=s.duration||cfg().b?stamp(pair[1]):'--:--.--'
 const duration=pair[1]-pair[0],m=grid()
 const label=s.duration||cfg().b?(tr('{0} 秒',duration.toFixed(2))):'—'
 const bars=m.enabled?tr('{0} 小節',+(duration*m.bpm/(60*m.meter)).toFixed(2)):tr('整段平移')
 const summary=label+'<small>'+bars+'</small>'
 if($('length').innerHTML!==summary)$('length').innerHTML=summary
 $('now').textContent=stamp(s.pos);$('scale').textContent=+(zoom).toFixed(1)+'×'
 $('laps').textContent=s.id?tr('已練 {0} 次',laps):''
 const k=playing||waiting||audition?'pause':'play'
 if(lastIcon!==k){$('play').innerHTML=icon(k);$('play').setAttribute('aria-label',k==='play'?tr('播放'):tr('暫停'));lastIcon=k}
 showBeat(s.pos)
 if(!w.clientWidth)return
 overview(pair)
 const {g,width,h}=canvasFor(w),x=t=>(t-offset)*width/span()
 if(!s.duration){
  g.fillStyle='#b9bec7';g.font='14px Arial'
  g.fillText(s.id?tr('等待影片時長，可手動儲存區段'):tr('載入影片後，拖曳 A 和 B 選取範圍'),width/2,h/2+6,width-18)
  return
 }
 const unit=span()*88/width,pow=10**Math.floor(Math.log10(unit)),tick=[1,2,5,10].find(v=>v*pow>=unit)*pow
 const digits=tick>=1?0:tick>=.1?1:tick>=.01?2:3
 let last=-100
 for(let i=Math.ceil(offset/tick);i*tick<=offset+span()+1e-7;i++){
  const u=x(i*tick),label=clamp(u,36,width-36)
  g.fillStyle='#34363e';g.fillRect(u,21,1,h-21)
  if(label-last>70){g.fillStyle='#c2c6cd';g.fillText(stamp(i*tick,digits),label,15);last=label}
 }
 const a=x(pair[0]),b=x(pair[1])
 const mid=(h+22)/2
 g.fillStyle='#323844';g.fillRect(0,mid-5,width,10)
 if(cfg().b||drag?.preview){
  g.fillStyle='#f9824d22';g.fillRect(a,22,b-a,h-22)
  g.fillStyle='#ff935974';g.fillRect(a,mid-5,b-a,10)
  if(b-a>106){
   g.fillStyle='#ffbe94'
   for(let i=-1;i<=1;i++)g.fillRect((a+b)/2+5*i,mid-7,2,14)
  }
 }
 drawBeats(g,width,h,x)
 drawFlags(g,width,h,x)
 if(selectedPoint!==null&&$('pointSource').value==='picked'){
  const line=x(selectedPoint)
  g.fillStyle='#ffd371'
  for(let y=21;y<h;y+=8)g.fillRect(line-1,y,2,5)
  g.fillRect(line-4,20,8,5)
 }
 if(s.pos>=offset&&s.pos<=offset+span()){g.fillStyle='#fff';g.fillRect(clamp(x(s.pos)-1,0,width-2),20,2,h-20)}
 drawHandle(g,a,'A',width,h);drawHandle(g,b,'B',width,h)
}
function hit(e){
 const width=w.clientWidth,h=w.clientHeight,y=e.clientY-w.getBoundingClientRect().top
 if(y<21)return 'select'
 const pos=units(e)*width
 const a=(cfg().a-offset)*width/span(),b=(end()-offset)*width/span()
 const da=Math.abs(pos-a),db=Math.abs(pos-b),radius=e.pointerType==='touch'?15:8
 const inside=x=>x>=-.01&&x<=width+.01
 // When the handles nearly coincide, use the row of the visible grip.
 const nearA=inside(a)&&y<=55&&Math.abs(pos-clamp(a+15,15,width-15))<=19
 const nearB=inside(b)&&y>=h-36&&Math.abs(pos-clamp(b-15,15,width-15))<=19
 if(nearA&&nearB)return y<(h+22)/2?'A':'B'
 if(nearA)return 'A'
 if(nearB)return 'B'
 if(y>=h-25&&flagBoxes.some(f=>pos>=f.left&&pos<=f.right))return 'flag'
 if(inside(a)&&da<=radius&&(!inside(b)||da<=db))return 'A'
 if(inside(b)&&db<=radius)return 'B'
 return cfg().b&&pos>a&&pos<b?'move':'select'
}
w.onpointerdown=e=>{
 if(!s.duration||e.button!==0||points.size>=2||mapDrag)return
 w.setPointerCapture(e.pointerId)
 const u=units(e)
 points.add(e.pointerId)
 // Do not let a second finger edit or zoom the selection.
 if(points.size>1){drag=lastTap=null;paint();return}
 const mode=hit(e)
 drag={mode,start:u,offset,pair:[cfg().a,end()],span:span()}
 if(mode==='flag')drag.at=flagBoxes.find(f=>u*w.clientWidth>=f.left&&u*w.clientWidth<=f.right)?.at
 if(mode==='A'||mode==='B')focusEdge(mode)
}
function updateDrag(e){
 const u=units(e)
 if(!points.has(e.pointerId)){
  w.style.cursor=({flag:'pointer',move:'move',A:'ew-resize',B:'ew-resize'})[hit(e)]||'crosshair'
  return
 }
 if(!drag)return
 const d=drag
 const delta=Math.round((u-d.start)*d.span*1e6)/1e6
 if(!d.moved&&Math.abs(u-d.start)*w.clientWidth<(e.pointerType==='touch'?4:2))return
 d.moved=true;lastTap=null
 if(d.mode==='flag')return
 if(d.mode==='select'){
  d.preview=[d.start,u].sort((a,b)=>a-b).map(v=>snapTime(d.offset+v*d.span))
 }else if(d.mode==='move'){
  const shift=grid().snap==='off'?delta:snapTime(d.pair[0]+delta)-d.pair[0]
  d.preview=editBounds(d.pair,'move',shift,dur())
 }else{
  const original=d.pair[d.mode==='A'?0:1]
  d.preview=editBounds(d.pair,d.mode,snapTime(original+delta),dur())
 }
 paint()
}
w.onpointermove=updateDrag
w.onpointerup=e=>{
 if(!points.has(e.pointerId))return
 updateDrag(e)
 const d=drag;points.delete(e.pointerId);drag=null
 if(!d)return
 if(d.preview)commitBounds(d.preview,d.mode==='select',d.mode==='select')
 else if(!d.moved){
  const prior=lastTap
  lastTap=null
  if(d.mode==='flag'&&Number.isFinite(d.at)){pickPoint(d.at);return}
  if(d.mode==='move'){
   const now=performance.now()
   if(prior&&prior.cfg===cfg()&&now-prior.time<=360&&Math.hypot(e.clientX-prior.x,e.clientY-prior.y)<24){
    $('zoomAB').click()
    return
   }
   lastTap={cfg:cfg(),time:now,x:e.clientX,y:e.clientY}
  }
  if(d.mode==='A'||d.mode==='B'){
   $('pointSource').value=d.mode
   $('pointSource').onchange()
  }else pickPoint(atFraction(units(e)))
 }
 else paint()
}
w.onpointercancel=w.onlostpointercapture=e=>{
 if(points.delete(e.pointerId)){drag=lastTap=null;paint()}
}
mapRail.onpointerdown=e=>{
 if(!s.duration||mapDrag||points.size)return
 mapRail.setPointerCapture(e.pointerId)
 const t=units(e,mapRail)*dur()
 mapDrag={id:e.pointerId,grab:t>=offset&&t<=offset+span()?t-offset:span()/2}
 mapRail.onpointermove(e)
}
mapRail.onpointermove=e=>{
 if(mapDrag?.id!==e.pointerId)return
 const t=units(e,mapRail)*dur()
 if(zoom===1)return
 offset=clamp(t-mapDrag.grab,0,dur()-span());paint()
}
mapRail.onpointerup=e=>{
 if(mapDrag?.id!==e.pointerId)return
 if(zoom===1)pickPoint(units(e,mapRail)*dur())
 mapDrag=null
}
mapRail.onpointercancel=mapRail.onlostpointercapture=()=>{mapDrag=null}
addEventListener('resize',paint)
