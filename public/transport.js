// Only one timed operation may own the player. Stop clears count-in,
// between-pass rest and temporary auditions before changing tracks.
let audition=null,seekTarget=null,startedAt=0,pendingStart=null
function cancelCount(){
 clearTimeout(timer);waiting=false;reportText('count','')
}
function pause(){
 cancelClicks();cancelCount()
 audition=null;seekTarget=null;pendingStart=null
 if(ready)p.pauseVideo()
 playing=false;paint()
}
function seek(t,verify=false){
 cancelClicks()
 s.pos=clamp(t,0,s.duration||1e7)
 lock=Date.now()+450;seekTarget=s.pos
 pendingStart=verify?{sent:Date.now(),retries:0,positioned:false}:null
 if(ready)p.seekTo(s.pos,true)
 dirty=true;paint()
}
function jump(t){
 if(!s.id)return
 if(audition||waiting)pause()
 if(t<cfg().a||t>=end()){cfg().loop=false;seq=false}
 seek(t);reveal(s.pos);save();render()
}
function audio(){
 try{ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume()}catch{}
}
function playNow(){
 const token=gen
 startedAt=Date.now()
 p.playVideo()
 setTimeout(()=>{
  if(token===gen&&ready&&!playing&&!waiting&&p.getPlayerState()===3)say('影片仍在緩衝，請確認網路或直接點選影片播放。')
 },8000)
}
function countThenPlay(launch){
 if(!cfg().intro)return launch()
 audio()
 const c=cfg(),ms=60000/grid().bpm/c.rate
 let n=c.beats
 function beat(){
  if(!n)return launch()
  reportText('count','預備 {0}',n)
  if(ctx){
   const o=ctx.createOscillator(),g=ctx.createGain()
   o.frequency.value=n===c.beats?1200:760
   const volume=(grid().volume??55)/100
   if(volume){
    g.gain.value=volume*.36
    g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.08)
    o.connect(g).connect(ctx.destination);o.start();o.stop(ctx.currentTime+.09)
   }
  }
  n--;timer=setTimeout(beat,ms)
 }
 beat()
}
function begin(restart=false,gap=0){
 if(!ready)return
 cancelCount();cancelClicks()
 const c=cfg(),delayed=!!(gap||c.intro)
 const fromA=restart||(c.intro&&(c.loop||c.a>0||c.b>0))
 const start=fromA?startOf(c,grid()):s.pos
 if(grid().metro||c.intro)audio()
 // Keep the target in this operation, independent of YouTube's paused time.
 // A seek on an unstarted player may itself start the video.
 if(delayed){
  pause();waiting=true;s.pos=start
 }
 function launch(){
  cancelCount()
  if(fromA||delayed)seek(start,delayed)
  applyRate();playNow()
 }
 if(gap){
  let n=gap
  function rest(){
   if(n<=0){countThenPlay(launch);return}
   reportText('count','間隔 {0} 秒',n)
   n--;timer=setTimeout(rest,1000)
  }
  rest()
 }else countThenPlay(launch)
 paint()
}
function choose(i,play,chain=false,gap=0){
 clearPoint()
 resetTap();pause();s.index=i;seq=chain;laps=0
 cfg().loop=true
 if(ready)metadata()
 if(zoom>1)setView(span(),cfg().a,.1)
 if(play&&ready)begin(true,gap)
 else{seek(cfg().a);applyRate()}
 save();render()
}
on('seq',()=>{
 if(seq){seq=false;pause();render()}
 else if(ready)choose(0,true,true)
 else say('請等 YouTube 播放器載入後再連播。')
})
function finishPass(){
 if(audition){stopListen();return}
 const c=cfg()
 if(!c.loop&&!seq){playing=false;paint();return}
 laps++;lock=Date.now()+500
 if((c.repeat&&laps>=c.repeat)||(seq&&laps>=(c.repeat||1))){
  if(seq&&s.index+1<s.clips.length)return choose(s.index+1,true,true,c.gap||0)
  pause();seq=false;seek(c.a);save();render();return
 }
 begin(true,c.gap||0);save();render()
}
function listen(which){
 if(!ready)return
 if(audition?.edge===which){stopListen();return}
 const previous=audition?.previous??s.pos
 pause();seq=false;focusEdge(which)
 const [from,to]=previewBounds(cfg().a,end(),which)
 audition={edge:which,previous,to}
 seek(from);applyRate()
 reportText('count','{0} 試聽',which)
 playNow();render()
}
function stopListen(){
 const pos=audition.previous
 pause();seek(pos);save();render()
}
on('listenA',()=>listen('A'));on('listenB',()=>listen('B'))
on('restart',()=>{
 if(!ready)return
 pause();seq=false;laps=0;cfg().loop=true;begin(true);save();render()
})
on('play',()=>{
 if(!ready)return
 if(audition){stopListen();return}
 if(playing||waiting){pause();save();return}
 if(cfg().repeat&&laps>=cfg().repeat)laps=0
 const loop=cfg().loop||seq
 if(!loop&&s.duration&&s.pos>=s.duration-.05){
  if(cfg().intro)s.pos=0
  else seek(0)
 }
 begin(loop&&(s.pos<=cfg().a+.001||s.pos>=end()-.025))
})
on('back',()=>jump(s.pos-5));on('forward',()=>jump(s.pos+5))
// YouTube may return the old timestamp after buffering, even after the
// ordinary 450 ms seek guard expires. Verify before updating the playhead.
function confirmStart(t){
 const now=Date.now(),elapsed=now-pendingStart.sent
 const staleEnd=!pendingStart.positioned&&(cfg().loop||seq)&&t>=end()-.012
 if(!staleEnd&&t>=seekTarget-.08&&t<=seekTarget+.15+elapsed*cfg().rate/1000){
  // A paused timestamp may be cached. Watch until the clock advances.
  pendingStart.positioned=true
  if(t>seekTarget+.01)pendingStart=null
  return true
 }
 pendingStart.positioned=false
 if(elapsed<[125,500,1500][pendingStart.retries])return false
 if(pendingStart.retries===2){
  pause();say('無法定位練習起點，請確認影片已載入後再按播放。')
  return false
 }
 pendingStart.retries++;pendingStart.sent=now
 lock=now+450
 p.seekTo(seekTarget,true)
 return false
}
function transportTick(){
 if(ready&&playing&&!waiting){
  const t=p.getCurrentTime()
  if(Number.isFinite(t)&&t>=0&&t<=1e7){
   if(pendingStart&&!confirmStart(t))return
   if(seekTarget!==null&&Date.now()<lock){
    if(t<seekTarget-.08||t>seekTarget+.15+(450+Date.now()-lock)*cfg().rate/1000)return
   }
   if(!pendingStart)seekTarget=null
   s.pos=t;dirty=true
   if(audition?t>=audition.to-.012:((cfg().loop||seq)&&t>=end()-.012))finishPass()
  }
 }
 if(audition&&!playing&&Date.now()-startedAt>9000){
  stopListen();say('試聽尚未開始，請先點選 YouTube 影片播放。')
 }
}
setInterval(transportTick,25)
setInterval(()=>{if(playing||waiting||lastIcon==='pause')paint()},55)
document.addEventListener('pointerdown',()=>{if(s.id&&grid().metro)audio()},true)
cover();if(db.songs.length)openSong(db.songs[0]);else render()
