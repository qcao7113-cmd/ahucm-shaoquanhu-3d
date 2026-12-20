const fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const {chromium,root,shots,browserOptions}=require('./tools.cjs')
const hook=`
window.environmentTest=async()=>{
 const p=player.position
 const tick=n=>{for(let i=0;i<n;i++){update(.02);follow(.02)}}
 const snap=async name=>{guidance();radar();scenery();renderer.render(scene,carCam);await window.snap(name)}
 const check=(ok,msg)=>{if(!ok)throw Error(msg+' '+JSON.stringify({p:p.toArray(),yaw,lift,ads,health:exam.hp}))}
 launchMode(3,false);tick(89);action('KeyC');tick(12)
 check(fps()&&exam.fighting&&exam.armed&&exam.weapon===1,'FPS initial state')
 manualAim=true
 input.add('Aim');tick(17)
 check(ads>.93&&carCam.fov<48,'ADS not engaged')
 await snap('aim')
 action('KeyK');tick(7);check(exam.hp===1186,'centre aim missed')
 const hp=exam.hp
 lookMove(415,100);lookMove(330,60);tick(10);action('KeyK');tick(9)
 check(exam.hp===hp,'off target auto-lock')
 input.clear();const direction=yaw,a=p.clone()
 input.add('KeyD');tick(18);input.clear()
 check(Math.abs(yaw-direction)<1e-4&&p.distanceTo(a)>2,'strafe')
 await snap('fpsFree')
 reset();action('Digit2');p.set(-138,0,500);yaw=camYaw=0;action('KeyC');tick(12)
 const wall=walls.find(b=>b.z===465&&b.x===-127)
 const t=shotRay(1,new V(-138,4.37,443),true)
 check(!t.aimed&&t.wall===wall,'line of sight through shop')
 action('Digit3');tick(16)
 for(let i=0;i<2;i++){action('KeyK');tick(56)}
 check(wall.demolished,'FPS launcher')
 await snap('fpsCollapse')
 reset();action('Digit2');p.set(-133,wall.top,463)
 action('KeyQ');tick(88)
 check(Math.abs(p.y-wall.top)<.02,'summon pushed player into roof')
 action('KeyF');tick(2);check(Math.abs(p.y-wall.top)<.02,'exit pushed player into roof')
 reset();action('Digit2');p.set(-138,0,479.3);yaw=0;action('KeyC');tick(30);await snap('fpsClose')
 reset();action('Digit3');p.set(-60,0,250);yaw=0;action('KeyC')
 lookMove(0,137);tick(10);action('KeyK');tick(48)
 check(environment.holes.length===1,'FPS ground hit')
 return {aim:true,occluded:true,blockedAt:t.hit.toArray(),roof:wall.top,craters:environment.holes.length}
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
