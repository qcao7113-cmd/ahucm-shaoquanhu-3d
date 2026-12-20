// Offline impact checks. Drive with normal controls from repeatable starting points.
const fs=require('fs'),path=require('path'),url=require('url')
const {chromium,root,shots,browserOptions}=require('./tools.cjs')
const hook=`
window.testImpacts=async()=>{
 const p=player.position
 function assert(v,msg){if(!v)throw Error(msg)}
 function tick(n){
  for(let i=0;i<n;i++){update(.02);follow(.02)}
 }
 async function snap(name){
  guidance();scenery();radar();renderer.render(scene,carCam)
  await window.capturePose(name)
 }
 function start(x,z,v=24){
  reset();resume();p.set(x,0,z);pace=v;input.add('KeyW')
  update(0);follow(0)
 }
 const trees=trunks.filter(a=>a.x>-78&&a.x< -73&&a.z>180&&a.z<290)
 const b=trees[0]||trunks.find(b=>!outside(b.x,b.z,2)&&!blocked(b.x,b.z+7,1.25))
 const treeTest=(a,name)=>{
  const {position,normal}=a.g.attributes
  const old=position.array.slice(a.start,a.end),norm=normal.array.slice(a.start,a.end)
  const same=()=>old.every((v,i)=>position.array[a.start+i]===v)&&norm.every((v,i)=>normal.array[a.start+i]===v)
  start(a.x,a.z+6)
  const before=pace
  tick(11)
  assert(a.fallen&&a.motion.nz<-.95&&!same(),'tree '+name+' '+[a.x,a.z,p.x,p.z])
  assert(!blocked(a.x,a.z,1.25),'still blocked')
  assert(pace<before&&fragments.some(f=>!f.person),'no speed loss or leaves')
  return same
 }
 const same=treeTest(b,'trunk')
 tick(13);input.clear();input.add('Space');tick(18)
 orbit=1.58;lift=.32;tick(14)
 await snap('treeImpact')
 assert(!same()&&p.z<b.z,'tree pose after passage')
 reset()
 assert(same()&&!b.fallen&&blocked(b.x,b.z,1.25),'tree reset')
 const blossom=flowerTrees.find(a=>a.x===18&&a.z===220)
 const original=treeTest(blossom,'flower')
 p.set(-200,0,20);input.clear();pace=0;tick(1010)
 assert(original()&&!blossom.fallen,'tree regrowth')
 start(b.x,b.z+6);changeRide(1);pace=8;tick(60)
 assert(!b.fallen&&p.z>b.z,'walking should not fell a tree')
 start(3,324,19)
 tick(12)
 const student=bystanders.find(a=>a.x===3&&a.z===318)
 assert(student.fallen&&fragments.some(f=>f.person),'stationary pedestrian not hit')
 input.clear();input.add('Space');tick(13)
 await snap('pedestrianImpact')
 tick(55)
 assert(!burstMesh.visible&&student.fallen,'particles not cleaned up')
 tick(110)
 assert(!student.fallen,'stationary pedestrian did not recover')
 const n=crowd[0]
 n.t=.45;n.dir=1
 start(n.x,n.z+(n.z2-n.z)*n.t+9,32)
 tick(18)
 assert(n.fallen&&n.npc.o.quaternion.w<1&&burstMesh.count>0,'walker was not hit')
 const step=n.t
 tick(190)
 assert(!n.fallen&&n.npc.o.quaternion.w===1&&n.t!==step,'walker must resume')

 action('KeyV')
 start(b.x,b.z+6,32);tick(12)
 assert(b.fallen&&pace===32,'invincible tree')
 leave()
 assert(same()&&!b.fallen&&!burstMesh.visible,'model not restored on leaving')
 enter();lobby.key('Enter')
 const heavy=props.find(b=>b.heavy)
 start(heavy.x,heavy.z+5,32);tick(7)
 assert(heavy.reset&&pace===32&&energy===1,'invincible barrier')
 reset(true);resume();startChase=true;tick(110)
 assert(chaseGap<3.85&&!fin,'invincible chase')
 action('KeyV');tick(1)
 assert(fin&&$('#sbox h2').textContent==='被巡逻员追上了','normal pursuit')
 reset(false,true);resume();started=true;rideTime=60;gateIndex=9
 p.set(gates[9][0],0,gates[9][1]);lapUpdate(p)
 assert(bestLap()===60,'normal PB')
 reset(false,true);resume();action('KeyV');started=true;rideTime=40;gateIndex=9
 p.set(gates[9][0],0,gates[9][1]);action('KeyV');lapUpdate(p)
 assert(bestLap()===60,'PB overwritten')
 action('KeyP');action('KeyV');reset();rideTime=30;complete()
 assert(!localStorage.getItem('shaoquan.rideTime'),'tour PB overwritten')
 return {trunks:trunks.length,flowerTrees:flowerTrees.length,walkers:crowd.length,students:bystanders.length,tree:[b.x,b.z]}
}
`
;(async()=>{
 const browser=await chromium.launch(browserOptions)
 try{
  const sim=await browser.newPage({viewport:{width:1280,height:800},offline:true})
  sim.on('pageerror',console.error)
  const file=path.join(root,'少荃湖骑行记.html')
  const source=fs.readFileSync(file,'utf8')
  await sim.exposeFunction('capturePose',name=>sim.screenshot({path:path.join(shots,name+'.png')}).then(()=>true))
  await sim.route('**/*.html',route=>route.fulfill({contentType:'text/html; charset=utf-8',body:source.replace('requestAnimationFrame(playFrame)','').replace("if(location.hash==='#ride'",()=>hook+"if(location.hash==='#ride'")}))
  await sim.goto(url.pathToFileURL(file).href)
  await sim.keyboard.press('Enter')
  console.log(await sim.evaluate(()=>window.testImpacts()))
 }finally{await browser.close()}
})()
