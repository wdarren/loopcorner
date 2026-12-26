const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const source=fs.readFileSync(path.join(__dirname,'../public/splitter.js'),'utf8')
const key='slowjam.layout.split.1'
function setup(storage=new Map(),width=1000){
 const el={},events={},props={},attrs={}
 for(const id of ['desk','player','splitter','resetSplit','guide'])el[id]={}
 const {desk,player,splitter}=el
 let visible=true,clock=0,active=null
 player.getBoundingClientRect=()=>({width:parseFloat(props['--player-width'])||width/2})
 desk.getBoundingClientRect=()=>({width:width+16})
 desk.style={setProperty(k,v){props[k]=v},removeProperty(k){delete props[k]}}
 desk.classList={toggle(k,v){desk[k]=v}}
 el.guide.close=()=>{el.guide.closed=true}
 Object.assign(splitter,{
  getBoundingClientRect:()=>({width:visible?16:0}),
  setAttribute(k,v){attrs[k]=v},setPointerCapture(i){active=i},
  hasPointerCapture:i=>i===active,releasePointerCapture(){active=null}
 })
 vm.runInNewContext(source,{tr:(s,...args)=>s.replace(/\{([01])\}/g,(_,i)=>args[i]),$:id=>el[id],on:(id,f)=>el[id].onclick=f,
  performance:{now:()=>clock},clamp:(v,a,b)=>Math.min(b,Math.max(a,v)),
  localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
  addEventListener:(name,f)=>events[name]=f})
 return {el,storage,attrs,events,left:()=>player.getBoundingClientRect().width,
  resize(w,on=true){width=w;visible=on;events.resize()},
  pointer(type,x,id=1){clock+=60;splitter['onpointer'+type]({pointerId:id,button:0,pointerType:'touch',clientX:x,clientY:80,preventDefault(){}})},
  press(key){let consumed=false;splitter.onkeydown({key,preventDefault(){},stopPropagation(){consumed=true}});return consumed}}
}
test('drag is live, persists on release, and leaves song data alone',()=>{
 const storage=new Map([['slowjam.library.1','existing data']])
 const {left,pointer,attrs,el}=setup(storage)
 pointer('down',484);pointer('move',584)
 assert.equal(left(),600);assert.equal(storage.has(key),false)
 assert.equal(attrs['aria-valuenow'],60);assert.equal(el.desk.resizing,true)
 pointer('up',584)
 assert.equal(el.desk.resizing,false)
 assert.equal(setup(storage,1200).left(),720)
 assert.equal(storage.get('slowjam.library.1'),'existing data')
})
test('rotation, hidden divider and minimum panel widths preserve preference',()=>{
 const {resize,pointer,left,storage}=setup()
 pointer('down',500);pointer('up',5000);assert.equal(left(),640)
 resize(780);assert.equal(left(),420)
 resize(480,false);pointer('down',100);pointer('up',200)
 resize(1000);assert.equal(left(),640)
 pointer('down',640);pointer('up',-300);assert.equal(left(),320)
 assert.equal(storage.get(key),'0.32')
})
test('a cancelled gesture, other pointer or loss of focus cannot overwrite the layout',()=>{
 const {pointer,left,events,storage}=setup()
 pointer('down',500);pointer('move',400);pointer('up',540,2)
 assert.equal(left(),400);pointer('cancel',400);assert.equal(left(),500)
 pointer('down',500);pointer('move',600);events.blur();assert.equal(left(),500)
 pointer('down',500);pointer('move',600);events.keydown({key:'Escape'});assert.equal(left(),500)
 assert.equal(storage.has(key),false)
})
test('arrow keys are consumed locally, Enter, double tap and help restore automatic width',()=>{
 const {el,pointer,press,storage,left}=setup()
 assert.equal(press('ArrowRight'),true);assert.equal(left(),510)
 press('ArrowLeft');press('Home');assert.equal(left(),320)
 press('End');assert.equal(left(),640)
 press('Enter');assert.equal(storage.has(key),false)
 press('Home')
 for(let i=0;i<2;i++){pointer('down',320);pointer('up',320)}
 assert.equal(storage.has(key),false);assert.equal(left(),500)
 press('End');el.resetSplit.onclick()
 assert.equal(storage.has(key),false);assert.equal(el.guide.closed,true)
})
test('unavailable or malformed storage falls back to automatic layout',()=>{
 for(const storage of [new Map([[key,'invalid']]),new Map([[key,'1.25']]),{}]){
  const {press,left}=setup(storage)
  assert.equal(left(),500);press('ArrowRight');assert.equal(left(),510)
  press('Enter');assert.equal(left(),500)
 }
})
test('scrollbar width changes mid-drag do not release the divider or move it away from the pointer',()=>{
 const {resize,pointer,left,el,storage}=setup()
 pointer('down',500);pointer('move',600)
 resize(985);assert.equal(left(),600);assert.equal(el.desk.resizing,true)
 pointer('move',630);assert.equal(left(),625)
 resize(1000);assert.equal(left(),630)
 pointer('up',632);assert.equal(storage.get(key),'0.632')
 pointer('down',632);pointer('move',440);resize(425,false)
 assert.equal(el.desk.resizing,false)
 resize(1000,true);assert.equal(left(),632)
})
