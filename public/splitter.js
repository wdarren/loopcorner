// The panel ratio belongs to this browser, independently of any song or backup.
;(() => {
 const desk=$('desk'),handle=$('splitter'),player=$('player')
 const key='slowjam.layout.split.1' // Preserve the original panel split on upgrades.
 let ratio=null,drag=null,tap=null
 try{
  const saved=Number(localStorage.getItem(key))
  if(saved>0&&saved<1)ratio=saved
 }catch{}
 function saveLayout(){
  try{
   if(ratio===null)localStorage.removeItem(key)
   else localStorage.setItem(key,String(ratio))
  }catch{} // Keep resizing available when browser storage is disabled.
 }
 function bounds(){
  const gap=handle.getBoundingClientRect().width
  const width=desk.getBoundingClientRect().width-gap
  if(!gap||width<680)return null
  return {width,min:320,max:width-360}
 }
 function show(size,pixels){
  if(pixels===null)desk.style.removeProperty('--player-width')
  else desk.style.setProperty('--player-width',pixels+'px')
  const width=pixels??player.getBoundingClientRect().width
  const percent=n=>Math.round(100*n/size.width)
  handle.setAttribute('aria-valuemin',percent(size.min))
  handle.setAttribute('aria-valuemax',percent(size.max))
  handle.setAttribute('aria-valuenow',percent(width))
  handle.setAttribute('aria-valuetext',tr('影片 {0}%，練習區段 {1}%',percent(width),100-percent(width)))
 }
 function layout(){
  const size=bounds()
  if(!size){cancel();return}
  if(drag){
   // Scrollbars may appear as the video grows. Track the pointer through the reflow.
   if(size.width!==drag.size.width){
    drag.size=size
    if(drag.moved)adjust(size,drag.target)
   }
   return
  }
  // Constrain the view, but retain the user's preferred ratio across rotations.
  show(size,ratio===null?null:clamp(ratio*size.width,size.min,size.max))
 }
 function adjust(size,pixels){
  const width=clamp(pixels,size.min,size.max)
  ratio=width/size.width
  show(size,width)
 }
 function finish(){
  const id=drag.id
  drag=null
  desk.classList.toggle('resizing',false)
  if(handle.hasPointerCapture(id))handle.releasePointerCapture(id)
 }
 function cancel(){
  if(!drag)return
  ratio=drag.initial
  finish()
  layout()
 }
 function restore(){
  cancel()
  ratio=tap=null
  saveLayout()
  layout()
 }
 on('resetSplit',()=>{restore();$('guide').close()})
 handle.onpointerdown=e=>{
  if(drag||e.button!==0||e.isPrimary===false)return
  const size=bounds()
  if(!size)return
  e.preventDefault()
  handle.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,width:player.getBoundingClientRect().width,size,initial:ratio,moved:false}
  desk.classList.toggle('resizing',true)
 }
 handle.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return
  const dx=e.clientX-drag.x
  if(!drag.moved&&Math.abs(dx)<3)return
  drag.moved=true
  tap=null
  drag.target=drag.width+dx
  adjust(drag.size,drag.target)
 }
 handle.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId)return
  handle.onpointermove(e)
  const moved=drag.moved
  finish()
  if(moved){saveLayout();return}
  const now=performance.now()
  if(tap&&now-tap.time<=400&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<25)restore()
  else tap={x:e.clientX,y:e.clientY,time:now}
 }
 handle.onlostpointercapture=handle.onpointercancel=e=>{
  if(drag?.id===e.pointerId)cancel()
 }
 handle.onkeydown=e=>{
  const size=bounds()
  if(!size||drag||e.altKey||e.ctrlKey||e.metaKey)return
  const width=player.getBoundingClientRect().width,step=e.shiftKey?40:10
  const next={ArrowLeft:width-step,ArrowRight:width+step,Home:size.min,End:size.max}[e.key]
  if(e.key!=='Enter'&&next===undefined)return
  e.preventDefault();e.stopPropagation()
  if(e.key==='Enter')restore()
  else{adjust(size,next);saveLayout()}
 }
 addEventListener('keydown',e=>{if(drag&&e.key==='Escape')cancel()})
 addEventListener('blur',cancel)
 addEventListener('resize',layout)
 addEventListener('loopcornerlanguage',layout)
 if(typeof ResizeObserver!=='undefined'){
  const observer=new ResizeObserver(layout)
  observer.observe(desk)
  observer.observe(handle)
 }
 layout()
})()
