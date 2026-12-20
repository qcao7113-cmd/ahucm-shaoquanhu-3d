const fs=require('fs'),path=require('path'),url=require('url'),assert=require('node:assert/strict')
const {chromium,root,shots,browserOptions}=require('./tools.cjs')
const file=path.join(root,'少荃湖骑行记.html')
const source=fs.readFileSync(file,'utf8')
const hook=`
window.sim=n=>{
 for(let i=0;i<n;i++){update(.02);follow(.02)}
 guidance();scenery();radar();renderer.render(scene,carCam)
 return {mode,phase:exam.phase,hp:exam.hp,health:exam.health,weapon:exam.weapon,pos:player.position.toArray(),flight:exam.flight,armed:exam.armed,calls:renderer.info.render.calls}
}
`
;(async()=>{
 const browser=await chromium.launch(browserOptions)
 try{
 const errors=[]
 async function open(mobile=false){
  const p=await browser.newPage({offline:true,isMobile:mobile,hasTouch:mobile,viewport:mobile?{width:390,height:844}:{width:1440,height:900}})
  p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  p.setDefaultTimeout(25000)
  await p.setContent(source.replace('requestAnimationFrame(playFrame)','').replace("if(location.hash==='#ride'",()=>hook+"if(location.hash==='#ride'"))
  await p.keyboard.press('Enter')
  return p
 }
 const p=await open()
 const snap=async(name,page=p)=>page.screenshot({path:path.join(shots,name+'.png')})
 const key=k=>p.keyboard.press(k),tick=n=>p.evaluate(n=>sim(n),n)
 await key('b');await snap('examBag')
 await p.locator('#rack button').nth(1).click()
 assert.equal((await tick(1)).mode,1)
 await key('Space');assert.ok((await tick(29)).pos[1]>5)
 assert.equal((await tick(50)).pos[1],0)
 await key('e');await p.keyboard.down('j');await p.keyboard.down('w')
 let state=await tick(135);console.log('flight',state);assert.ok(state.pos[1]>40)
 await snap('wings')
 await p.keyboard.up('j');await key('e');const cruise=state.pos[1];state=await tick(50);assert.ok(state.flight===2&&state.pos[1]<cruise-2)
 await p.keyboard.up('w');await key('q');await tick(49);await snap('examSummon')
 await tick(36)
 for(const [id,frame,name] of [[1,8,'examBlade'],[2,3,'examRifle'],[3,18,'examShell'],[4,7,'examThunder']]){
  await key(String(id));await tick(9)
  const before=(await tick(1)).hp
  await key('k');state=await tick(frame);console.log(name,state)
  await snap(name)
  if(id===3){await tick(11);await snap('examBlast')}
  state=await tick(50);assert.ok(state.hp<before,'No damage '+name)
 }
 await key('c');await key('e');await key('2');await tick(10);await snap('examFirst');await p.keyboard.down('k');state=await tick(450)
 await p.keyboard.up('k');console.log('finish',state);assert.equal(state.phase,'win');await snap('examWin')
 await key('q');state=await tick(1);assert.ok(state.flight===1,'airborne summon dropped the player')
 state=await tick(840);assert.equal(state.phase,'lose')
 await key('r');await key('v');state=await tick(845);assert.equal(state.health,100)
 await key('f');state=await tick(2);assert.equal(state.phase,'')
 const m=await open(true)
 await m.locator('#bagBtn').tap();await snap('examMobileBag',m)
 await m.locator('#summon').tap()
 await m.evaluate(()=>sim(90))
 await m.locator('#attackBtn').tap();await m.evaluate(()=>sim(10))
 await snap('examMobile',m)
 await m.setViewportSize({width:844,height:390})
 await m.waitForFunction(()=>innerWidth===844)
 await m.locator('#slots button').nth(2).tap()
 await m.locator('#attackBtn').tap()
 state=await m.evaluate(()=>sim(32))
 assert.ok(state.hp<1200)
 await snap('examLandscape',m)
 assert.deepEqual(errors,[])
 console.log('All examination checks passed')
 }finally{await browser.close()}
})()
