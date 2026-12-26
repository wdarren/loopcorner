const KEY='loopcorner.library.1',validID=id=>typeof id==='string'&&/^[\w-]{11}$/.test(id)
function parseVideo(raw){
 try{
 let u=new URL(/^https?:\/\//i.test(raw)?raw:'https://'+raw),host=u.hostname.replace(/^(www|music|m)\./,''),[,kind,v]=u.pathname.split('/')
 let id=host==='youtu.be'?kind:['youtube.com','youtube-nocookie.com'].includes(host)?(kind==='watch'?u.searchParams.get('v'):['embed','shorts','live'].includes(kind)?v:null):null
 let m=/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(u.searchParams.get('t')||u.searchParams.get('start')||'')
 if(validID(id))return {id,pos:m?(+m[1]||0)*3600+(+m[2]||0)*60+(+m[3]||0):0}
 }catch{}
}
const base=()=>({a:0,b:0,rate:1,intro:false,bpm:100,beats:4,loop:false})
const song=(id,pos=0)=>({id,title:id,pos,duration:0,clips:[],marks:[],draft:base(),index:-1})
function validate(data){
 function check(ok){if(!ok)throw Error(tr('格式不符'))}
 function num(n,min=0,max=1e7){check(Number.isFinite(n)&&n>=min&&n<=max)}
 function str(s,n){check(typeof s==='string'&&s.length<=n)}
 function grid(g){
 if(g===undefined)return
 num(g.bpm,30,300);num(g.anchor);if(g.shift!==undefined)num(g.shift,-1e7,1e7);if(g.volume!==undefined)num(g.volume,0,100);check([2,3,4,6].includes(g.meter)&&['off','beat','bar'].includes(g.snap)&&typeof g.enabled==='boolean'&&typeof g.metro==='boolean')
 }
 function settings(c){
 grid(c.grid)
 if(c.gap!==undefined){num(c.gap,0,5);check(Number.isInteger(c.gap))}
 if(c.lead!==undefined)check([0,1,2].includes(c.lead))
 num(c.a);num(c.b);check(!c.b||c.b-c.a>=.49);num(c.rate,.25,1.5)
 // Drop legacy speed ramps when old backups or local records are loaded.
 delete c.goal;delete c.rounds;delete c.step;delete c.trainer
 num(c.bpm,30,300);check([2,4,8].includes(c.beats))
 for(let k of ['loop','intro'])check(typeof c[k]==='boolean')
 }
 check(data.version===1&&Array.isArray(data.songs));let ids=new Set()
 for(let s of data.songs){
 check(validID(s.id)&&!ids.has(s.id));ids.add(s.id);str(s.title,300);num(s.pos);num(s.duration);grid(s.grid);settings(s.draft)
 check(Array.isArray(s.clips)&&Array.isArray(s.marks)&&Number.isInteger(s.index)&&s.index>=-1&&s.index<s.clips.length)
 for(let c of s.clips){settings(c);str(c.name,80);str(c.note,2000);num(c.repeat,0,100);check(c.b>0&&Number.isInteger(c.repeat)&&typeof c.done==='boolean')}
 for(let m of s.marks){str(m.name,80);num(m.at)}
 }
 return data
}
function merge(old,added){validate(added);return validate({version:1,songs:[...added.songs,...old.songs.filter(s=>!added.songs.some(a=>a.id===s.id))]})}
function readDB(storage){return validate(JSON.parse(storage.getItem(KEY)??storage.getItem('slowjam.library.1')??'{"version":1,"songs":[]}'))}
function writeDB(storage,data){storage.setItem(KEY,JSON.stringify(validate(data)))}

function estimate(taps,rate){
 if(taps.length<4)return null
 const intervals=taps.slice(1).map((t,i)=>t-taps[i]).sort((a,b)=>a-b)
 const mid=intervals[Math.floor(intervals.length/2)]
 const clean=intervals.filter(n=>Math.abs(n-mid)<.23*mid)
 if(clean.length<Math.ceil(intervals.length*.65))return null
 const bpm=Math.round(600000*clean.length/clean.reduce((a,b)=>a+b,0)/rate)/10
 return bpm>=30&&bpm<=300?bpm:null
}
function aligned(t,g,limit,mode=g.snap){
 if(mode==='off')return t
 const step=60/g.bpm*(mode==='bar'?g.meter:1)
 return Math.min(limit,Math.max(0,originOf(g)+Math.round((t-originOf(g))/step)*step))
}
function beatAt(t,g){return (t-originOf(g))*g.bpm/60}
function beatIndex(n,g){return (n%g.meter+g.meter)%g.meter}

function originOf(g){return g.anchor+(g.shift||0)}
function signedMs(value){return (value>0?'+':'')+Math.round(value*1000)+' ms'}

// A change to one boundary must never rewrite its neighbour.
function editBounds(pair,mode,value,duration){
 const [a,b]=pair
 const limit=(x,l,h)=>Math.max(l,Math.min(h,x))
 if(!Number.isFinite(value)||duration<.5)return pair
 if(mode==='A')return [limit(value,0,b-.5),b]
 if(mode==='B')return [a,limit(value,a+.5,duration)]
 if(mode==='move'){
  const delta=limit(value,-a,duration-b)
  if(delta===-a)return [0,b-a]
  if(delta===duration-b)return [duration-(b-a),duration]
  return [a+delta,b+delta]
 }
 return pair
}
function viewFor(duration,span,anchor,fraction=.5){
 span=Math.min(duration,Math.max(.5,span))
 return {zoom:duration/span,offset:Math.min(duration-span,Math.max(0,anchor-fraction*span))}
}
function startOf(c,g){return Math.max(0,c.a-(c.lead||0)*g.meter*60/g.bpm)}
function previewBounds(a,b,edge){
 return edge==='A'?[a,Math.min(a+2,b)]:[Math.max(a,b-2),b]
}
function reordered(list,index,from,to){
 const active=list[index]
 list.splice(to,0,list.splice(from,1)[0])
 return active?list.indexOf(active):-1
}
