let db={version:1,songs:[]},s=song(''),p,ready=false,playing=false,waiting=false,seq=false,laps=0,zoom=1,offset=0,timer,ctx,loading,gen=0,lock=0,dirty=false,blocked=false
const all=[.25,.5,.75,1,1.25,1.5],pct=x=>Math.round(x*100)+'%',cfg=()=>s.index<0?s.draft:s.clips[s.index],dur=()=>s.duration||Math.max(180,cfg().b,s.pos+1),end=()=>cfg().b||dur()
let rates=all
function fmt(t,prec=false){let n=Math.round(t*(prec?10:1));if(prec)t=n/10;else t=n;return String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')+(prec?'.'+n%10:'')}
function seconds(v){let m=/^(?:(\d+):)?(\d+(?:\.\d+)?)$/.exec(v.trim());return m&&(!m[1]||+m[2]<60)?(+m[1]||0)*60+ +m[2]:NaN}
function el(tag,txt='',cls=''){let a=document.createElement(tag);a.textContent=txt;a.className=cls;return a}
function btn(t,f,cls=''){let b=el('button',t,cls);b.onclick=f;return b}
function save(){
 if(!s.id||blocked)return
 try{writeDB(localStorage,db);reportText('status','已自動儲存 · {0} 首',db.songs.length);dirty=false}catch{reportText('status','儲存失敗，請匯出 JSON')}
}
try{db=readDB(localStorage)}catch{blocked=true;reportText('status','無法讀取儲存空間，請匯出備份')}
setInterval(()=>{if(dirty)save()},2000);addEventListener('pagehide',save)
function dialog(title){$('heading').textContent=title;$('entries').replaceChildren();$('modal').showModal();return $('entries')}
const closeDlg=()=>$('modal').close()
on('closeBtn',closeDlg)
function edit(title,html,values,submit){
 let box=dialog(title),form=el('form');form.innerHTML=html+'<small role="alert"></small><button class="primary">'+tr('儲存')+'</button>';box.append(form)
 for(let k in values)form.elements.namedItem(k).value=values[k]
 form.onsubmit=e=>{e.preventDefault();let err=submit(Object.fromEntries(new FormData(form)));if(err)form.querySelector('small').textContent=err;else{closeDlg();save();render()}}
 form.querySelector('input').focus()
}
const field=()=>'<label>'+tr('名稱')+'<input name="label" required maxlength="80"></label>'
on('name',()=>{if(s.id)edit(tr('修改曲名'),field(),{label:s.title},v=>{if(!v.label.trim())return tr('請輸入曲名');s.title=v.label.trim()})})
function clip(i=-1){
 if(!s.id)return $('url').focus()
 let c=i<0?cfg():s.clips[i]
 edit(i<0?tr('新增練習區段'):tr('編輯練習區段'),field()+'<div class="row"><label>'+tr('起點 A')+'<input name="a" required></label><label>'+tr('終點 B')+'<input name="b" required></label></div><label>'+tr('播放次數（0 為無限，依序練習時算 1 次）')+'<input name="repeat" type="number" min="0" max="100" required></label><label>'+tr('練習筆記')+'<textarea name="note" maxlength="2000" rows="3"></textarea></label>',{label:i<0?tr('段落 {0}',s.clips.length+1):c.name,a:precise(c.a),b:precise(c.b||s.duration),repeat:c.repeat||0,note:i<0?'':c.note||''},v=>{
 let a=v.a===precise(c.a)?c.a:seconds(v.a),b=v.b===precise(c.b||s.duration)?c.b||s.duration:seconds(v.b);if(i<0&&s.duration&&Number.isFinite(a+b)&&b<=s.duration+.01){if(v.a!==precise(c.a))a=snapTime(a);if(v.b!==precise(c.b||s.duration))b=snapTime(b)}if(!v.label.trim()||!(b-a>=.5&&b<=1e7)||s.duration&&b>s.duration+.06)return tr('請確認名稱及起訖時間，區段至少 0.5 秒（分:秒或秒）')
 checkpoint();let item={...c,a,b,repeat:+v.repeat,note:v.note,name:v.label.trim(),done:i>=0&&c.done,loop:true}
 if(i<0)i=s.clips.push(item)-1;else s.clips[i]=item
 choose(i,false)
 })
}
on('save',()=>clip())
on('mark',()=>{let at=s.pos;edit(tr('新增標記')+' · '+fmt(at,true),field(),{label:'Solo'},v=>{if(!v.label.trim())return tr('請輸入名稱');checkpoint();s.marks.push({at,name:v.label});s.marks.sort((a,b)=>a.at-b.at)})})
function list(){
 let box=$('list');box.replaceChildren()
 drawClips(box)
 $('markList').textContent=s.marks.length?tr('旗標 {0}',s.marks.length):''
}
on('markList',()=>{
 const box=dialog(tr('時間軸標記'))
 s.marks.forEach((m,i)=>{
  const row=el('div','','item')
  row.append(btn(stamp(m.at)+'  '+m.name,()=>{closeDlg();pickPoint(m.at)}),btn(tr('刪除'),()=>{
   checkpoint();s.marks.splice(i,1);save();render();closeDlg()
  },'danger'))
  box.append(row)
 })
})
on('historyBtn',()=>{
 let box=dialog(tr('我的練習曲庫'))
 const tools=el('div','','row')
 tools.append(btn(tr('匯出 JSON'),exportLibrary),btn(tr('匯入 JSON'),()=>{closeDlg();$('json').click()}))
 box.append(tools)
 if(!db.songs.length)box.append(el('p',tr('載入 YouTube 影片後會自動加入曲庫。')))
 db.songs.forEach(x=>{let d=el('div','','item');d.append(btn(x.title+' · '+tr('{0} 段',x.clips.length)+' · '+fmt(x.pos),()=>{closeDlg();openSong(x)},x===s?'active':''),btn(tr('刪除'),()=>{if(!confirm(tr('刪除歌曲及所有練習資料？')))return
 let next={version:1,songs:db.songs.filter(y=>y!==x)}
 try{writeDB(localStorage,next)}catch{return alert(tr('儲存失敗'))}
 db=next;closeDlg();if(x===s){s=song('');location.reload()}else save()
 }));box.append(d)})
})
function exportLibrary(){let a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db,null,2)],{type:'application/json'}));a.download='LoopCorner-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
$('json').onchange=async e=>{
 let f=e.target.files[0];e.target.value='';if(!f)return
 try{let incoming=validate(JSON.parse(await f.text()));if(!incoming.songs.length)return alert(tr('此備份沒有歌曲'))
 let next=merge(db,incoming),n=db.songs.length+incoming.songs.length-next.songs.length
 if(!confirm(tr('匯入 {0} 首，會取代 {1} 首相同影片的設定。其他歌曲會保留。確定匯入？',incoming.songs.length,n)))return
 writeDB(localStorage,next);db=next;blocked=false;openSong(db.songs[0])
 }catch{alert(tr('匯入失敗，請確認 LoopCorner 或 SlowJam 備份格式及瀏覽器可用空間。'))}
}
function applyRate(){if(ready)p.setPlaybackRate(cfg().rate)}
function rate(v){if(cfg().rate!==v)checkpoint();if(waiting||audition)pause();cancelClicks();resetTap();cfg().rate=v;laps=0;applyRate();save();render()}
function render(){
 let c=cfg()
 $('name').textContent=s.id?s.title+'  ✎':tr('尚未載入影片')
 $('presets').replaceChildren(...rates.map(v=>btn(pct(v),()=>rate(v),c.rate===v?'active':'')))
 for(let k of ['beats','bpm'])$(k).value=c[k]
 for(let k of ['loop','intro','seq']){let active=k==='seq'?seq:c[k];$(k).classList.toggle('active',active);$(k).setAttribute('aria-pressed',active)}
 $('seq').textContent=seq?tr('停止連播'):tr('依序練習')
 studioUI()
 $('total').textContent='/ '+(s.duration?fmt(s.duration):'--:--')
 for(let id of ['loop','save','mark','reset','intro','beats','bpm','vol'])$(id).disabled=!s.id
 for(let id of ['play','back','forward'])$(id).disabled=!ready
 for(let id of ['a','b','plus','minus','fit'])$(id).disabled=!s.duration
 $('seq').disabled=!s.clips.length
 $('intro').textContent=c.intro?tr('已開啟'):tr('已關閉')
 $('presets').querySelectorAll('button').forEach(b=>b.disabled=!s.id)
 list();syncUI();paint()
}
$('beats').onchange=e=>{if(waiting)pause();checkpoint();cfg().beats=+e.target.value;save();render()}
for(let k of ['intro','loop'])on(k,()=>{checkpoint();if(waiting||audition)pause();let c=cfg();c[k]=!c[k];if(k==='loop'&&!c.loop)seq=false;save();render()})
$('vol').oninput=e=>{if(ready)p.setVolume(+e.target.value)}
function fail(key,...args){
 clearTimeout(loading)
 function displayError(){
  $('msg').textContent=tr(key,...args)+' '
  $('msg').append(btn(tr('重試'),()=>openSong(s)),btn(tr('在 YouTube 開啟'),()=>window.open('https://www.youtube.com/watch?v='+s.id,'_blank','noopener')))
 }
 liveLabels.set('msg',displayError)
 displayError()
}
function openSong(x){clearEdits();resetTap();
 pause();let token=++gen;clearTimeout(loading);if(p?.destroy)p.destroy();p=null;ready=false;playing=false;rates=all;seq=false;laps=0;zoom=1;offset=0;lock=0
 s=x;db.songs=[s,...db.songs.filter(y=>y.id!==s.id)];save()
 $('url').setCustomValidity('');$('url').value='https://youtu.be/'+s.id;$('art').hidden=$('start').hidden=true;$('video').hidden=false
 $('video').innerHTML='<div id="yt"></div>';say('正在連線至 YouTube…');render()
 loading=setTimeout(()=>fail('YouTube 載入逾時，請檢查網路或嵌入權限。'),12000)
 function init(){
 if(token!==gen)return
 p=new YT.Player('yt',{videoId:s.id,width:'100%',height:'100%',playerVars:{playsinline:1,start:Math.floor(s.pos),origin:location.origin},events:{
 onReady:e=>{if(token!==gen)return;ready=true;clearTimeout(loading);say('');p.setVolume(+$('vol').value);metadata();applyRate();render()},
 onStateChange:e=>{
  if(token!==gen||!ready)return
  playing=e.data===1
  if(!playing)cancelClicks()
  if(playing){
   if(waiting){p.pauseVideo();playing=false;return}
   if(pendingStart)transportTick()
   if(!playing)return
   tickAudio();metadata();applyRate();say('')
  }
  if(!waiting&&!pendingStart&&Date.now()>lock){
   if(e.data===2&&!audition){
    const t=p.getCurrentTime()
    if(Number.isFinite(t)&&t>=0&&t<=dur()){s.pos=t;dirty=true}
   }
   if(e.data===0)finishPass()
  }
  paint()
 },
 onPlaybackRateChange:e=>{if(token===gen&&rates.includes(e.data)&&cfg().rate!==e.data){cfg().rate=e.data;save();render()}},
 onAutoplayBlocked:()=>{if(token===gen)say('請直接點選影片中的播放鍵。')},
 onError:e=>{if(token!==gen)return;pause();ready=false;playing=false;render();fail('影片無法播放（{0}），請確認是否允許嵌入。',e.data)}
 }})
 }
 if(window.YT?.Player)init();else{window.onYouTubeIframeAPIReady=init;$('api')?.remove();let tag=el('script');tag.id='api';tag.src='https://www.youtube.com/iframe_api';tag.onerror=()=>{if(token===gen)fail('無法連線至 YouTube。仍可手動建立區段。')};document.head.append(tag)}
}
function metadata(){
 let d=p.getDuration(),title=p.getVideoData?.().title
 if(title&&s.title===s.id)s.title=title.slice(0,300)
 if(d>0&&d<1e7){s.duration=d;s.pos=Math.min(s.pos,d);offset=clamp(offset,0,d-d/zoom)}
 let r=p.getAvailablePlaybackRates().filter(v=>v>=.25&&v<=1.5)
 if(r.length){rates=r;if(!r.includes(cfg().rate))cfg().rate=r.reduce((a,b)=>Math.abs(b-cfg().rate)<Math.abs(a-cfg().rate)?b:a)}
 save();render()
}
$('loadForm').onsubmit=e=>{e.preventDefault();let v=parseVideo($('url').value.trim());if(!v||v.pos>1e7){$('url').setCustomValidity(tr('請貼上有效的 YouTube 影片網址。'));$('url').reportValidity();return}
 let x=db.songs.find(y=>y.id===v.id)||song(v.id);if(v.pos)x.pos=v.pos;openSong(x)}
$('url').oninput=()=>$('url').setCustomValidity('')
on('start',()=>$('url').focus())
