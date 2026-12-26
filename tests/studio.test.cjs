// Run with node --test tests/studio.test.cjs. This tests the same JS as the
// browser with a deterministic clock and an isolated player adapter.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const vm=require('node:vm')
const read=f=>readFileSync(join(__dirname,'../public',f),'utf8')
const html=read('index.html')
function rig(){
 const elements={},events={},timeouts=new Map(),plays=[],tones=[]
 let clock=20000,number=0,media=0
 function stub(){
  return {value:'',style:{},classList:{add(){},toggle(){},contains(){return false}},children:[],dataset:{},lastChild:{},add(){},append(...nodes){this.children.push(...nodes)},replaceChildren(...nodes){this.children=nodes},setAttribute(k,v){this[k]=v},showModal(){this.open=true},close(){this.open=false},setPointerCapture(){},setCustomValidity(){},getBoundingClientRect:()=>({left:0,top:0}),clientWidth:1000,clientHeight:128,
  getContext:()=>new Proxy({},{get:(_,k)=>k==='measureText'?t=>({width:t.length*9}):()=>{}}),addEventListener(){},querySelectorAll:()=>[],click(){this.onclick?.({})}}
 }
 for(const m of html.matchAll(/ id="(.*?)"/g))elements[m[1]]=stub()
 const $=k=>elements[k]
 const g={$,on:(k,f)=>$(k).onclick=f,document:{createElement:stub,body:stub(),addEventListener(){},querySelectorAll:()=>[]},Option:class{},addEventListener:(k,f)=>events[k]=f,Date:{now:()=>clock},setInterval(){},setTimeout(f,ms){timeouts.set(++number,{f,at:clock+ms});return number},clearTimeout(i){timeouts.delete(i)},performance:{now:()=>clock},localStorage:{getItem(k){return this[k]??null},setItem(k,v){this[k]=v;if(k==='loopcorner.library.1')this.value=v}},devicePixelRatio:1,cover(){},icon(){return ''},clamp:(x,a,b)=>Math.max(a,Math.min(b,x)),console,window:{},player:{playVideo(){plays.push([clock,media]);run('playing=true')},pauseVideo(){run('playing=false')},setPlaybackRate(){},getPlaybackRate(){return run('cfg().rate')},getCurrentTime(){return media},seekTo(t){media=t},getPlayerState(){return 1},getDuration(){return 180},getAvailablePlaybackRates(){return [.25,.5,.75,1,1.25,1.5]}},sound:{state:'running',currentTime:0,resume(){},createOscillator(){return {frequency:{},connect(){return this},start(t){tones.push([this.frequency.value,t])},stop(){}}},createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}}}}}}
 vm.createContext(g)
 function run(script){return vm.runInContext(script,g)}
 for(const m of html.matchAll(/<script src="(.+?\.js)"/g))vm.runInContext(read(m[1]),g,{filename:m[1]})
 run("s=song('M7lc1UVf-VE');s.duration=180;db.songs=[s];p=player;ready=true;ctx=sound;s.grid={bpm:120,meter:4,anchor:0,snap:'off',enabled:true,metro:false};Object.assign(s.draft,{a:10,b:18,loop:true});render()")
 function advance(ms){
  const stop=clock+ms
  for(;;){
   const next=[...timeouts].filter(([,t])=>t.at<=stop).sort((a,b)=>a[1].at-b[1].at)[0]
   if(!next)break
   timeouts.delete(next[0]);clock=next[1].at;next[1].f()
  }
  clock=stop
 }
 function event(kind,x,y,id=1){
  $('wave')['onpointer'+kind]({clientX:x,clientY:y,button:0,pointerId:id,pointerType:'touch'})
 }
 return {run,$,plays,advance,tones,event,media:t=>{media=t;run('transportTick()')},pair:()=>Array.from(run('[cfg().a,end()]'))}
}
test('both handles stay independent even on crossing and hard limits',()=>{
 let {run,pair}=rig()
 run("nudge('A',.01)");assert.deepEqual(pair(),[10.01,18])
 run("nudge('B',-.1)");assert.deepEqual(pair(),[10.01,17.9])
 run("adjust('A',100)");assert.deepEqual(pair(),[17.4,17.9])
 run("adjust('B',0)");assert.deepEqual(pair(),[17.4,17.9])
 run("adjust('A',-1);adjust('B',200)");assert.deepEqual(pair(),[0,180])
})
test('button zoom, multitouch cancellation and overview pan preserve endpoints',()=>{
 const {run,pair,event}=rig()
 run("setView(20,10)")
 event('down',510,38);event('move',560,38);event('up',560,38)
 assert.deepEqual(pair(),[11,18])
 event('down',890,112);event('up',840,112)
 assert.deepEqual(pair(),[11,17])
 event('down',400,60);event('down',600,60,2);event('move',800,60,2);event('up',800,60,2);event('up',400,60)
 assert.equal(run("span()"),20);assert.deepEqual(pair(),[11,17])
 run("s.pos=9;$('plus').click()")
 assert.equal(run("span()"),10);assert.deepEqual(pair(),[11,17])
 run("mapRail.onpointerdown({clientX:40,pointerId:7});mapRail.onpointermove({clientX:40+2000/180,pointerId:7});mapRail.onpointerup({clientX:40+2000/180,pointerId:7})")
 assert.ok(Math.abs(run('offset')-6)<.0001);assert.deepEqual(pair(),[11,17])
})
test('snap, negative timing offset, exact nudge, move, undo and redo',()=>{
 const {run,pair,$}=rig()
 run("setGrid({shift:-.05,snap:'bar'});adjust('A',10.1,true)")
 assert.deepEqual(pair(),[9.95,18])
 run("nudge('A',.01)")
 assert.deepEqual(pair(),[9.96,18])
 run("setUnit('bar')");$('later').click();assert.deepEqual(pair(),[11.96,20])
 $('undo').click();assert.deepEqual(pair(),[9.96,18]);$('redo').click();assert.deepEqual(pair(),[11.96,20])
})
test('loop waits 2s then 4 count-in beats then 1 bar pre-roll at 75%',()=>{
 const {run,advance,plays,tones,media,$}=rig()
 run("Object.assign(cfg(),{lead:1,gap:2,intro:true,rate:.75});playing=true")
 media(18);assert.equal(run('laps'),1);assert.equal(run('s.pos'),8)
 advance(1999);assert.equal(tones.length,0)
 advance(1);assert.equal(tones.length,1)
 advance(2666);assert.equal(plays.length,0)
 advance(1);assert.equal(plays.length,1);assert.equal(plays[0][1],8)
 media(8);advance(13334);media(18);assert.equal(run('waiting'),true)
 $('play').click();advance(6000);assert.equal(plays.length,1)
})
test('B and A audition restore cursor, no repeat or count-in',()=>{
 const {run,media,advance,plays}=rig()
 run("s.pos=42;Object.assign(cfg(),{lead:2,gap:4,intro:true});listen('B')")
 assert.equal(plays[0][1],16);advance(1950);media(18);assert.equal(run('s.pos'),42)
 run("listen('A')");assert.equal(plays[1][1],10);advance(2000);media(12)
 assert.equal(run('s.pos'),42);assert.equal(run('laps'),0);assert.equal(run('playing'),false)
})
test('sorted sequence preserves active clip and advances with correct gap',()=>{
 const {run,advance,plays,media}=rig()
 run("s.clips=[10,28].map(a=>({...cfg(),name:String(a),a,b:a+4,done:false,repeat:1,note:'',gap:1}));s.index=1;s.index=reordered(s.clips,1,1,0);save()")
 assert.equal(run('cfg().a'),28)
 run("choose(0,true,true)");advance(500);media(32);advance(999)
 assert.equal(plays.length,1);advance(1);assert.equal(plays[1][1],10)
 media(10);advance(4000);media(14);assert.equal(run('seq'),false);assert.equal(run('playing'),false)
})
test('accented metronome schedules corrected beat and respects mute',()=>{
 const {run,tones}=rig()
 run('playing=true;setGrid({metro:true,shift:-.05});clickTrack(1.9);clickTrack(1.92);clickTrack(2.4)')
 assert.deepEqual(tones.map(x=>x[0]),[1480,820])
 assert.ok(Math.abs(tones[0][1]-.05)<1e-6)
 run('setGrid({volume:0});clickTrack(2.9)');assert.equal(tones.length,2)
})
test('old library, new JSON fields and invalid backup rejection',()=>{
 const {run}=rig()
 run("save();validate(readDB(localStorage));Object.assign(cfg(),{gap:3,lead:2});setGrid({volume:30,shift:-.1});save()")
 assert.equal(run('readDB(localStorage).songs[0].grid.shift'),-.1)
 assert.equal(run('readDB(localStorage).songs[0].draft.lead'),2)
 assert.throws(()=>run('s.grid.volume=110;validate(db)'))
})
test('current time sets one endpoint exactly even with bar snap enabled',()=>{
 const {run,pair,$,media}=rig()
 run("s.grid.snap='bar';playing=true")
 media(11.337);$('nowA').click();assert.deepEqual(pair(),[11.337,18])
 media(15.12);$('nowB').click();assert.deepEqual(pair(),[11.337,15.12])
 media(15.01);$('nowA').click();assert.deepEqual(pair(),[11.337,15.12])
 run("s.pos=12.783;playing=false");$('a').click();assert.deepEqual(pair(),[12.783,15.12])
})
test('timeline and fullscreen controls set the same A and B times independently',()=>{
 for(const [left,right] of [['a','b'],['nowA','nowB']]){
  const {run,pair,$}=rig()
  run("s.pos=11.271;s.grid.snap='beat'")
  $(left).click();assert.deepEqual(pair(),[11.271,18])
  run("s.pos=16.802")
  $(right).click();assert.deepEqual(pair(),[11.271,16.802])
  $('undo').click();assert.deepEqual(pair(),[11.271,18])
 }
})
test('time selection is held while playback advances, A/B or current position can anchor bars',()=>{
 const {run,pair,$,event,media,advance}=rig()
 run("setView(20,10);s.grid.shift=.1;playing=true")
 event('down',625,62);event('up',625,62);advance(1000);media(13.5)
 assert.equal(run('s.pos'),13.5)
 $('anchor').click()
 assert.equal(run('originOf(grid())'),12.5)
 assert.equal(run('grid().enabled'),true)
 assert.equal(run('grid().shift'),0)
 for(const [source,t] of [['A',10],['B',18],['now',13.5]]){
  $('pointSource').value=source;$('anchor').click()
  assert.equal(run('originOf(grid())'),t)
 }
 assert.deepEqual(pair(),[10,18])
 run('clearPoint()');assert.equal(run('selectedPoint'),null)
})
test('legacy automatic speed increases stay off across repeats and imports',()=>{
 const {run,media,advance}=rig()
 run('Object.assign(cfg(),{trainer:true,rate:.5,step:1,rounds:1,goal:1});save();db=readDB(localStorage);s=db.songs[0];playing=true')
 assert.equal(run('cfg().trainer'),undefined)
 for(let i=0;i<5;i++){advance(900);media(18);assert.equal(run('cfg().rate'),.5)}
 assert.equal(run('laps'),5)
 assert.doesNotMatch(html,/階梯加速|滾輪|雙指/)
 assert.doesNotMatch(read('timeline.js'),/wheel|pinch/)
})
test('drag inside the selection moves both points, drag outside creates a draft without changing saved clips',()=>{
 const {run,event,pair,$}=rig()
 run("setView(20,10);s.clips=[{...cfg(),name:'Solo',note:'',repeat:1,done:false}];s.index=0")
 event('down',650,65);event('up',700,65)
 assert.deepEqual(pair(),[11,19])
 assert.equal(run('s.index'),0)
 event('down',375,70);event('up',125,70)
 assert.deepEqual(pair(),[2.5,7.5])
 assert.equal(run('s.index'),-1)
 assert.equal(run('s.clips[0].a'),11)
 $('undo').click();assert.deepEqual(pair(),[11,19]);assert.equal(run('s.index'),0)
})
test('drag on ruler reselects even at high zoom, double tap fits, single tap seeks',()=>{
 const {run,event,pair,advance}=rig()
 run("setView(20,10)")
 event('down',600,64);event('up',600,64)
 assert.equal(run('selectedPoint'),12);assert.equal(run('span()'),20)
 advance(240);event('down',600,64);event('up',600,64)
 assert.equal(run('span()'),10);assert.equal(run('offset'),9)
 event('down',300,11);event('up',600,11)
 assert.deepEqual(pair(),[12,15])
})
test('new song with no B initially accepts full rail drag',()=>{
 const {run,event,pair}=rig()
 run("setView(20,10);s.draft=base()")
 event('down',250,66);event('up',500,66)
 assert.deepEqual(pair(),[5,10])
})
test('all five adjustment steps use the same units with snapping active, including three-beat bars',()=>{
 const {run,$,pair}=rig()
 run("setGrid({meter:3,snap:'bar'})")
 for(const [v,step] of [['0.01',.01],['0.1',.1],['1',1],['beat',.5],['bar',1.5]]){
  run("setUnit('"+v+"')")
  $('aMore').click();assert.deepEqual(pair(),[10+step,18])
  $('bLess').click();assert.deepEqual(pair(),[10+step,18-step])
  $('aLess').click();$('bMore').click();assert.deepEqual(pair(),[10,18])
  $('later').click();assert.deepEqual(pair(),[10+step,18+step])
  $('earlier').click();assert.deepEqual(pair(),[10,18])
 }
 assert.match($('length').innerHTML,/5.33 小節/)
})
test('timeline flags jump to the named moment and support undo of deletion',()=>{
 const {run,$,event}=rig()
 run("s.marks=[{at:5,name:'主歌'}];setView(20,10);render()")
 assert.match($('markList').textContent,/1/)
 event('down',260,110);event('up',260,110)
 assert.equal(run('s.pos'),5)
 $('markList').click();$('entries').children[0].children[1].click()
 assert.equal(run('s.marks.length'),0)
 $('undo').click();assert.equal(run('s.marks[0].name'),'主歌')
})
test('Tap follows slowed playback, beat correction and anchor retain precise bounds',()=>{
 const {run,$,pair,advance}=rig()
 run('rate(.5)')
 for(let i=0;i<8;i++){run('tap()');advance(1000)}
 assert.equal(run('grid().bpm'),120)
 run("setGrid({shift:.05});pickPoint(12.345)")
 $('anchor').click()
 assert.equal(run('originOf(grid())'),12.345)
 assert.deepEqual(pair(),[10,18])
})
test('library exposes both JSON actions and supports legacy clip settings without changing unrelated songs',()=>{
 const {run,$}=rig()
 $('historyBtn').click()
 assert.deepEqual($('entries').children[0].children.map(b=>b.textContent),['匯出 JSON','匯入 JSON'])
 run("s.clips=[{...cfg(),name:'Intro',repeat:3,done:true,note:'legacy'}];s.index=0;save();db=merge({version:1,songs:[song('x1234567890'),song(s.id)]},readDB(localStorage));writeDB(localStorage,db)")
 assert.equal(run('readDB(localStorage).songs.length'),2)
 assert.equal(run('readDB(localStorage).songs[0].clips[0].note'),'legacy')
 assert.equal(run('readDB(localStorage).songs[0].index'),0)
})
test('overlapping A and B hit areas on compact screens still select their respective grips',()=>{
 const {run,event,pair,$}=rig()
 $('wave').clientHeight=81
 run("Object.assign(s.draft,{a:0,b:.5});paint()")
 event('down',12,53);event('up',62,53)
 assert.deepEqual(pair(),[0,9.5])
 event('down',12,40);event('up',37,40)
 assert.deepEqual(pair(),[4.5,9.5])
})
test('JSON file input validates, confirms, merges and opens a restored song through the player adapter',async()=>{
 const {run,$}=rig()
 run(`globalThis.confirm=()=>true;globalThis.alert=message=>{throw Error(message)}
 globalThis.location={origin:"http://localhost"}
 player.setVolume=()=>{}
 window.YT=globalThis.YT={Player:function(node,config){globalThis.playerEvents=config.events;return player}}
 save()`)
 const data=JSON.parse(run('localStorage.value'))
 const restored=data.songs[0]
 restored.id='x1234567890'
 restored.clips=[{...restored.draft,name:'Solo',note:'練習',done:false,repeat:4,rate:.75}]
 restored.index=0
 restored.marks=[{at:12,name:'Bridge'}]
 const target={value:'backup.json',files:[{text:async()=>JSON.stringify(data)}]}
 await $('json').onchange({target})
 run('playerEvents.onReady()')
 assert.equal(target.value,'')
 assert.equal(run('readDB(localStorage).songs.length'),2)
 assert.equal(run('cfg().name'),'Solo')
 assert.equal(run('cfg().rate'),.75)
 assert.equal(run('s.marks[0].name'),'Bridge')
 assert.equal($('url').value,'https://youtu.be/x1234567890')
 const saved=run('localStorage.value')
 run('globalThis.confirm=()=>false')
 restored.clips[0].name='Replacement'
 await $('json').onchange({target})
 assert.equal(run('localStorage.value'),saved)
})
test('count-in starts at A even from mid-clip or after leaving the loop',()=>{
 for(const loop of [true,false]){
  const {run,$,advance,tones,plays}=rig()
  run(`Object.assign(cfg(),{a:10.375,intro:true,loop:${loop}});s.pos=13.5;player.seekTo(s.pos)`)
  $('play').click();advance(1999)
  assert.equal(plays.length,0);assert.equal(tones.length,4)
  advance(1);assert.deepEqual(plays,[[22000,10.375]])
  assert.equal(run('cfg().loop'),loop)
 }
})
test('player returning to zero during count-in cannot change first or subsequent starts',()=>{
 const {run,$,advance,media,tones,plays}=rig()
 run('Object.assign(cfg(),{a:10.375,gap:2,intro:true})')
 $('restart').click();advance(1999);media(0)
 assert.equal(plays.length,0);advance(1)
 assert.deepEqual(plays,[[22000,10.375]])
 media(10.4);advance(8000);media(18)
 advance(1999);assert.equal(tones.length,4)
 advance(2000);media(0);assert.equal(plays.length,1)
 advance(1);assert.deepEqual(plays[1],[34000,10.375])
 assert.equal(tones.length,8)
})
test('count-in avoids seeking an unstarted player while the clicks are sounding',()=>{
 const {run,$,advance,plays}=rig()
 run('cfg().intro=true;const seeks=[];const seekMedia=player.seekTo;player.seekTo=t=>{seeks.push(t);seekMedia(t)}')
 $('restart').click();advance(1999)
 assert.equal(run('seeks.length'),0)
 $('play').click();advance(3000)
 assert.equal(run('seeks.length'),0);assert.equal(plays.length,0)
})
test('ordinary pause and resume without a count-in preserves the playhead',()=>{
 const {run,$,plays}=rig()
 run('s.pos=13.25;player.seekTo(s.pos)')
 $('play').click();$('play').click();$('play').click()
 assert.deepEqual(plays.map(t=>t[1]),[13.25,13.25])
})
test('late YouTube playing event at 0 retries the target without extra clicks or a false lap',()=>{
 const {run,$,advance,media,tones}=rig()
 run(`globalThis.location={origin:"http://localhost"}
 player.setVolume=()=>{}
 window.YT=globalThis.YT={Player:function(node,config){globalThis.playerEvents=config.events;return player}}
 openSong(s);playerEvents.onReady();cfg().intro=true
 const seekMedia=player.seekTo;let attempts=0
 player.seekTo=t=>{if(++attempts>1)seekMedia(t)}
 player.playVideo=()=>playerEvents.onStateChange({data:3})`)
 $('restart').click();advance(2000);advance(1350)
 run('playerEvents.onStateChange({data:2});playerEvents.onStateChange({data:0})')
 assert.equal(run('s.pos'),10);assert.equal(run('laps'),0)
 run('playerEvents.onStateChange({data:1})')
 for(let i=0;i<25;i++){advance(25);run('transportTick()')}
 assert.equal(run('player.getCurrentTime()'),10);assert.equal(run('attempts'),2)
 media(10.55);assert.equal(run('s.pos'),10.55);assert.equal(tones.length,4)
})
test('short clip ignores stale B after buffering and accepts the new A',()=>{
 const {run,$,advance,media,plays}=rig()
 run('Object.assign(cfg(),{a:17.5,intro:true})')
 $('restart').click();advance(3400);media(18)
 assert.equal(run('laps'),0);assert.equal(run('s.pos'),17.5)
 media(17.52);advance(500);media(18)
 assert.equal(run('laps'),1);advance(2000)
 assert.deepEqual(plays.map(t=>t[1]),[17.5,17.5])
})
test('an unresponsive seek stops after two retries and does not restart from zero',()=>{
 const {run,$,advance,tones}=rig()
 run('cfg().intro=true;let seeks=0;player.seekTo=()=>seeks++')
 $('restart').click();advance(2000)
 for(let i=0;i<160;i++){advance(25);run('transportTick()')}
 assert.equal(run('seeks'),3);assert.equal(run('playing'),false)
 assert.equal(run('laps'),0);assert.equal(tones.length,4)
 assert.match($('msg').textContent,/無法定位/)
})
test('switching clips during count-in starts only the newly selected clip',()=>{
 const {run,advance,plays,tones}=rig()
 run("s.clips=[10,24].map(a=>({...cfg(),a,b:a+4,name:'clip',done:false,note:'',repeat:1,intro:true}));choose(0,true)")
 advance(750);run('choose(1,true)');advance(1999)
 assert.equal(plays.length,0);advance(1)
 assert.deepEqual(plays,[[22750,24]]);assert.equal(tones.length,6)
})
test('a cached A reading followed by 0 is corrected until playback actually advances',()=>{
 const {run,$,advance,media,tones,plays}=rig()
 run('cfg().intro=true')
 $('restart').click();advance(2000);media(10)
 advance(700);media(0)
 assert.equal(run('player.getCurrentTime()'),10)
 assert.equal(run('s.pos'),10)
 media(10.1);advance(1000);media(11.1)
 assert.equal(run('s.pos'),11.1);assert.equal(plays.length,1);assert.equal(tones.length,4)
})

test('live locale switch preserves user text, selection, playback and backup format',()=>{
 const {run,$,pair}=rig()
 run("s.title='我的曲庫';s.clips=[{...cfg(),name:'新增標記',note:'練習筆記',repeat:2,done:false}];s.index=0;s.marks=[{name:'循環',at:11}];save();render();playing=true;s.pos=11.25")
 const original=run('JSON.stringify(db)')
 $('language').click()
 assert.equal(run('locale'),'en')
 assert.equal(run('preferredLanguage()'),'en')
 assert.equal($('language').textContent,'繁中')
 assert.equal($('name').textContent,'我的曲庫  ✎')
 assert.equal($('selectionLabel').textContent,'新增標記 · Autosave')
 assert.equal($('status').textContent,'Autosaved · 1 track')
 assert.equal($('play')['aria-label'],'Pause')
 assert.equal($('markList').textContent,'Flags 1')
 assert.equal(run('playing'),true);assert.deepEqual(pair(),[10,18])
 assert.equal(run('JSON.stringify(db)'),original)
 $('historyBtn').click()
 assert.deepEqual($('entries').children[0].children.map(b=>b.textContent),['Export JSON','Import JSON'])
 $('closeBtn').click();$('language').click()
 assert.equal(run('preferredLanguage()'),'zh-Hant')
 assert.equal($('selectionLabel').textContent,'新增標記 · 自動儲存')
 assert.equal(run('JSON.stringify(db)'),original)
})
test('language changes while counting in preserve beats and the fractional A target',()=>{
 const {run,$,advance,plays,tones}=rig()
 run('cfg().intro=true;cfg().a=10.35')
 $('restart').click();advance(600);$('language').click()
 assert.equal($('count').textContent,'Count-in 3')
 advance(1400);assert.deepEqual(plays,[[22000,10.35]])
 assert.equal(tones.length,4);assert.equal($('count').textContent,'')
})
test('old SlowJam library remains intact, newer data wins and an empty library stays empty',()=>{
 const {run}=rig()
 run("localStorage['slowjam.library.1']=JSON.stringify(db);db=readDB(localStorage);s=db.songs[0];s.title='New title';save()")
 assert.equal(run("JSON.parse(localStorage['slowjam.library.1']).songs[0].title"),'M7lc1UVf-VE')
 assert.equal(run("readDB(localStorage).songs[0].title"),'New title')
 run("writeDB(localStorage,{version:1,songs:[]})")
 assert.equal(run("readDB(localStorage).songs.length"),0)
})
test('browser language is the fallback and unavailable storage does not prevent switching',()=>{
 const {run,$}=rig()
 run("globalThis.navigator={language:'en-AU'};localStorage.getItem=localStorage.setItem=()=>{throw Error('disabled')}")
 assert.equal(run('preferredLanguage()'),'en')
 $('language').click()
 assert.equal(run('locale'),'en')
 assert.equal(run("navigator.language='zh-TW';preferredLanguage()"),'zh-Hant')
})
test('every interface label has a translation and placeholders are preserved',()=>{
 const {run}=rig()
 const dictionary=JSON.parse(run('JSON.stringify(english)'))
 const keys=[...html.split('<script>')[0].matchAll(/>([^<>]*?)<|(?:placeholder|title|aria-label|aria-description)="([^"]+)"/g)]
    .map(m=>(m[1]??m[2]).trim()).filter(x=>/[\u4e00-\u9fff]/.test(x))
 for(const f of ['app','model','studio','timeline','transport','sync','splitter']){
  for(const m of read(f+'.js').matchAll(/'([^'\n]*[\u4e00-\u9fff][^'\n]*)'/g))keys.push(m[1])
 }
 assert.deepEqual([...new Set(keys.filter(k=>!Object.hasOwn(dictionary,k)))],[])
 const fields=s=>(s.match(/\{\d+\}/g)||[]).sort()
 for(const [k,v] of Object.entries(dictionary)){
  assert.deepEqual(fields(v),fields(k),k)
  assert.doesNotMatch(v,/[\u4e00-\u9fff]/)
 }
})
