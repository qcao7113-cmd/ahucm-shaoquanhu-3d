const fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const {chromium,root,shots,browserOptions}=require('./tools.cjs')
const hook=`
window.environmentTest=async()=>{
 const pos=player.position
 const tick=n=>{for(let i=0;i<n;i++){update(.02);follow(.02)}}
 const snap=async name=>{guidance();radar();scenery();renderer.render(scene,carCam);await window.snap(name)}
 const check=(a,b)=>{if(!a)throw Error(b)}
 reset();action('Digit3');pos.set(-60,0,242)
 tick(2);action('KeyK');tick(41)
 check(environment.holes.length===1,'first crater missing')
 const {x,z,r}=environment.holes[0],prop=props.find(b=>b.x===-65&&b.z===211)
 check(environment.shards.length&&prop.reset,'debris or cone')
 pos.z=z+17;view=2;tick(20);await snap('crater')
 input.add('KeyW');let low=0;for(let j=0;j<160;j++){tick(1);low=Math.min(low,pos.y)}
 input.clear();check(low< -1.8,'no ground displacement '+low)
 reset();action('Digit4');pos.set(-60,0,242);tick(3);action('KeyK');tick(23)
 check(environment.fires.length,'no fire')
 pos.z=227;tick(3);await snap('lightningFire')
 tick(450);check(!environment.fires.length,'not extinguished')
 reset();check(!environment.holes.length&&environment.floor(x,z)===0,'reset failed')
 pos.set(495,0,16);yaw=camYaw=-pi/2;input.add('KeyW');tick(40);await snap('bridge')
 tick(180);check(pos.x>611,'bridge blocked '+pos.x)
 reset();pos.set(-530,0,-525);tick(3);check(nav.length>4,'no route home');const navLength=nav.length
 input.add('KeyS');tick(60);action('KeyQ');tick(90)
 const a=exam.target.clone();input.add('KeyS');input.add('ShiftLeft');action('KeyE');tick(230)
 check(exam.target.distanceTo(a)>30,'boss stationary')
 return {low,travel:exam.target.distanceTo(a),nav:navLength}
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
