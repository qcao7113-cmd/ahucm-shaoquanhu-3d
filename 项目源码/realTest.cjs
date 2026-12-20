const fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const {chromium,root,shots,browserOptions}=require('./tools.cjs')
const hook=`
window.environmentTest=async()=>{
 const check=(v,s)=>{if(!v)throw Error(s)}
 const fire=()=>$('#artStyle').click()
 const tick=n=>{for(let i=0;i<n;i++){update(.02);follow(.02)}}
 const draw=async name=>{guidance();radar();scenery();renderer.render(scene,carCam);await window.snap(name)}
 const result={}
 openLobby(0);await setArt(true,false)
 check(realism.active,'style not active')
 await window.snap('realOpening')
 lobby.key('Digit2');await window.snap('realRaceIntro')
 lobby.key('Digit3');await window.snap('realChaseIntro')
 lobby.key('Digit4');await window.snap('realExamIntro')
 lobby.key('Digit1');lobby.key('Enter')
 tick(7);await draw('realStart');result.frame=[renderer.info.render.calls,renderer.info.render.triangles]
 const pe=player.position
 action('KeyC');action('Digit2');tick(59);await draw('realFirst')
 for(const [x,z,id,dir] of [[0,131,'realLibrary',0],[-226,386,'realLawn',-.91],[0,415,'realGate',0]]){
  pe.set(x,0,z);yaw=camYaw=dir;lift=-.09;tick(35);await draw(id)
 }
 reset(false,true);tick(35);await draw('realRace')
 switchDay();tick(3);await draw('realRain')
 launchMode(3,false);action('KeyC');tick(105);action('KeyL');tick(42);await draw('realBoss')
 input.add('Aim');tick(15);await draw('realScope')
 const prev=pe.clone()
 await setArt(false,false)
 check(!realism.active&&exam.fighting&&pe.distanceTo(prev)<.01,'reset on style change')
 await draw('classicScope')
 switchDay();reset();await setArt(true,false)
 for(const [i,name] of ['realBridge','realMarket','realFields','realRoad','realPark','realSouth'].entries()){
   openSheet('map');showChoice(destinations[i]);startExplore(true);tick(30)
   check(!blocked(pe.x,pe.z,1.25),'cannot start at '+name)
   await draw(name)
 }
 reset();action('Digit3');pe.set(-60,0,242);tick(2);action('KeyK');tick(47);await draw('realCrater')
 check(environment.holes.length,'missing crater')
 await setArt(false,false);check(environment.holes.length,'lost crater after style switch')
 return result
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
