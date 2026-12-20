const fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const {chromium,root,shots,browserOptions}=require('./tools.cjs')
const hook=`
window.environmentTest=async()=>{
 const pos=player.position
 const tick=n=>{for(let i=0;i<n;i++){update(.02);follow(.02)}}
 const snap=async name=>{guidance();radar();scenery();renderer.render(scene,carCam);await window.snap(name)}
 const check=(a,b)=>{if(!a)throw Error(b)}
 const buildings=walls.filter(b=>b.ranges)
 check(buildings.every(b=>b.ranges.length&&b.ranges.every(s=>s.end<=s.g.attributes.position.count&&s.end>s.start)),'lost wall geometry')
 const changes=[]
 for(const [x,z,id,count] of [[-138,501,'shop',2],[-196,308,'hall',3]]){
  reset();action('Digit3');pos.set(x,0,z);yaw=camYaw=0
  const b=x===-138?buildings.find(b=>b.x===-127&&b.z===465):buildings.find(b=>b.x===-172&&b.z===275)
  check(blocked(x,b.z,1.25),'before: missing collision')
  const buffers=b.ranges.map(r=>r.g.attributes.position.array.slice(r.start*3,r.end*3))
  tick(15)
  for(let i=0;i<count;i++){
   action('KeyK');tick(44)
   if(!i)await snap(id+'Damage')
   check(collapse.hitBodies.get(b)?.hits===i+1,'wrong wall '+id+': '+JSON.stringify(Array.from(collapse.hitBodies,([b,r])=>[b.x,b.z,r.hits])))
   if(i<count-1)tick(12)
  }
  check(collapse.moving.has(b),'missing collapse')
  tick(12);await snap(id+'Collapse');tick(145);await snap(id+'Ruins')
  check(!blocked(x,b.z,1.25)&&b.demolished,'after: phantom collision')
  check(collapse.destroyed.length===1,'adjacent building affected')
  action('KeyF');action('KeyF');action('KeyF')
  check(mode===0,'not riding')
  const scene=collapse.physics
  let impulse=0
  const real=scene.interact
  scene.interact=(...args)=>{const f=real(...args);impulse+=f;return f}
  input.add('KeyW');tick(112);input.clear()
  scene.interact=real
  const afterCollision=pos.z
  check(pos.z<z-3&&Number.isFinite(impulse),'rubble prevented all movement')
  tick(520)
  check(!scene.slabs.length,'rigid bodies not released')
  pos.set(x,0,z);pace=0;yaw=0
  input.add('KeyW');tick(96);input.clear();check(pos.z<b.z,'passage blocked '+pos.z)
  changes.push({x,z,name:b.name,position:pos.z,afterCollision,impulse})
  action('KeyR')
  check(!b.demolished&&blocked(x,b.z,1.25)&&!collapse.destroyed.length,'wall not reset')
  check(b.ranges.every((r,i)=>buffers[i].every((v,j)=>r.g.attributes.position.array[r.start*3+j]===v)),'reset mismatch')
 }
 check(changes.some(c=>c.impulse>0),'no slab contact')
 return {structures:buildings.length,changes}
}
`
;(async()=>{
 const browser=await chromium.launch(browserOptions)
 try{
 const p=await browser.newPage({viewport:{width:1366,height:820},offline:true})
 const errors=[]
 p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error'){console.error(m.text());errors.push(m.text())}})
 const source=fs.readFileSync(path.join(root,'少荃湖骑行记.html'),'utf8')
 await p.exposeFunction('snap',name=>p.screenshot({path:path.join(shots,name+'.png')}).then(()=>true))
 await p.setContent(source.replace('requestAnimationFrame(playFrame)','').replace("if(location.hash==='#ride'",()=>hook+"if(location.hash==='#ride'"))
  await p.keyboard.press('Enter')
 console.log(await p.evaluate(()=>environmentTest()))
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
