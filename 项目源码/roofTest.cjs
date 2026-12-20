const fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const {chromium,root,shots,browserOptions}=require('./tools.cjs')
const hook=`
window.environmentTest=async()=>{
 const pos=player.position
 const tick=n=>{for(let i=0;i<n;i++){update(.02);follow(.02)}}
 const snap=async name=>{guidance();radar();scenery();renderer.render(scene,carCam);await window.snap(name)}
 const check=(a,b)=>{if(!a)throw Error(b+' '+JSON.stringify({x:pos.x,y:pos.y,z:pos.z,flight:exam.flight,altitude:exam.altitude}))}
 const b=walls.find(b=>b.x===-127&&b.z===465)
 reset();action('Digit2');pos.set(-132,0,503);yaw=camYaw=0;tick(5)
 input.add('KeyW');input.add('ShiftLeft');tick(130)
 check(pos.z>478,'Ground movement entered the shop')
 action('KeyE');input.add('KeyJ');tick(33)
 check(pos.z>478,'Flight entered a solid wall')
 input.delete('ShiftLeft');tick(41);input.clear();tick(5)
 check(pos.y>b.top&&pos.z<478,'Could not reach roof')
 action('KeyX');tick(90)
 check(Math.abs(pos.y-b.top)<.08&&!exam.flight&&exam.altitude===0,'Roof not supporting player')
 await snap('rooftop')
 action('KeyJ');tick(25)
 check(pos.y>b.top+4,'Cannot jump from rooftop')
 tick(65);check(Math.abs(pos.y-b.top)<.08,'Failed to re-land on roof')
 const prev=pos.z
 input.add('KeyW');tick(25);input.clear()
 check(pos.z<prev-1,'Unable to walk on roof')
 action('KeyF');action('KeyF');check(mode===1,'Vehicle spawned on roof')
 input.add('KeyW');tick(210)
 check(pos.y===0&&pos.z<451,'Stayed suspended after moving off roof')
 reset();action('Digit1');pos.set(-130,b.top,465);tick(3)
 for(let j=0;j<2;j++)collapse.damage(b,new V(-135,9,478))
 check(collapse.physics.slabs.length>12,'No solid fragments')
 tick(45);check(pos.y<b.top-2,'Roof still supporting player')
 tick(120);check(pos.y===0,'Could not fall through wreckage')
 await snap('roofRubble')
 check(collapse.physics.slabs.every(p=>p.mesh.instanceMatrix.array.every(Number.isFinite)),'Invalid draw transform')
 const bodies=collapse.physics.slabs.map(p=>p.body)
 check(bodies.some(k=>k.position.y>.55)&&bodies.every(k=>k.position.y>-.3),'Fragments fell through ground')
 const contacts=collapse.physics.world.contacts.length
 check(contacts>0,'No solver contacts')
 reset();check(collapse.physics.slabs.length===0&&collapse.physics.world.bodies.length===1,'Old debris survived reset')
 return {top:b.top,parts:bodies.length,contacts}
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
