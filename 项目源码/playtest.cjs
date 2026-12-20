const fs=require('fs'),path=require('path'),url=require('url'),{chromium,root,shots,browserOptions}=require('./tools.cjs'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch(browserOptions)
 try{
  if(process.argv.includes('routes')){
// Exercise the packaged game in memory; no test controls in the distributed HTML.
const source=fs.readFileSync(path.join(root,'少荃湖骑行记.html'),'utf8')
const hook=`window.exercise=()=>{
 const stats=[]
 function assert(v,msg){if(!v)throw Error(msg)}
 for(let m=0;m<3;m++){
   reset();changeRide(m);frozen=false;started=true
   const legs=[]
   for(let i=0;i<8;i++){
     update(.02);guidance()
     const path=nav.slice(),p=player.position
     assert(path.length>0,'No path: '+m+' '+targets[i][2]+' '+p.x+','+p.z)
     legs.push(path.length)
     for(let node of path){
       const x=p.x,z=p.z
       for(let k=1;k<=6;k++){
         p.x=x+(node.x-x)*k/6;p.z=z+(node.z-z)*k/6
         assert(!blocked(p.x,p.z,[1.25,.65,3.35][m]),'Obstruction: '+m+' '+targets[i][2]+' '+p.x+','+p.z)
       }
       update(.024)
       if(quest!==i||fin)break
     }
     assert(quest===i+1||fin,'Missing checkpoint '+i)
   }
   assert(fin&&$('#sbox h2').textContent==='八站打卡完成','Missing finish')
   stats.push(legs)
 }
 const tours=[]
 for(let m=0;m<3;m++){
   reset();resume();changeRide(m);guideOn(true)
   const ticks=[]
   for(let i=0;i<34000&&!fin&&assisted;i++){
    const now=quest;update(.02)
    if(now!==quest||fin)ticks.push([now,Math.round(rideTime)])
   }
   const p=player.position
   assert(fin,'Stuck '+[m,quest,p.x,p.z,yaw,pace,nav.length,nav[0]?.x,nav[0]?.z,nav[1]?.x,nav[1]?.z,npcBus.o.position.x,npcBus.o.position.z,JSON.stringify(ticks)])
   tours.push(ticks)
 }
 reset(true);resume();input.add('KeyW')
 const route=[[-60,178],[-113,127],[-113,-164],[-310,-164],[-310,306]]
 let pt=0,telemetry=[]
 for(let i=0;i<1502&&!fin;i++){
    const [x,z]=route[pt],p=player.position
    if(Math.hypot(x-p.x,z-p.z)<13&&pt<route.length-1)pt++
    const dy=Math.atan2(p.x-route[pt][0],p.z-route[pt][1])-yaw
    const turn=Math.atan2(sin(dy),cos(dy))
    input.delete('KeyA');input.delete('KeyD')
    if(Math.abs(turn)>.02)input.add(turn>0?'KeyA':'KeyD')
    update(.02)
    if(i%50===0)telemetry.push([i*.02,p.x,p.z,pace,chaseGap,npcBus.o.position.x,npcBus.o.position.z].map(Math.round))
 }
 const result=$('#sbox h2').textContent
 assert(fin&&result==='挑战成功','Chase '+result+' '+remaining+' '+pt+' '+player.position.x+','+player.position.z+JSON.stringify(telemetry))
 const p=player.position
 const tick=n=>{for(let j=0;j<n;j++)update(.02)}
 const start=(m=0,x=0,z=343)=>{reset();resume();changeRide(m);p.set(x,0,z);input.add('KeyW')}
 const clearance=Math.min(...trunks.map(b=>avenueClearance(b.x,b.z)-b.w))
 assert(clearance>5.8&&trunks.every(b=>openBends.every(([x,z])=>Math.hypot(x-b.x,z-b.z)>=23)),'Trees too near road')
 console.log('Trees:',trunks.length,'Min shoulder clearance:',clearance)
 const performanceCheck=[]
 for(const m of [0,2]){
  start(m);pace=m?25:32;tick(10)
  const cruise=pace;input.add('ShiftLeft');tick(25)
  const boosted=pace
  assert(boosted>cruise*1.3&&energy<.9,'Shift boost '+m)
  start(m,0,351);pace=cruise;input.add('KeyA');input.add('Space');tick(22)
  assert(slip>5&&driftTime>.4&&p.x<0,'Left drift '+[m,slip,driftTime,p.x,p.z])
  const slide=slip
  input.delete('KeyA');tick(3);input.delete('Space');tick(6)
  assert(boostTime>0&&pace>cruise&&Math.abs(slip)<slide*.3,'Slide exit '+m)
  performanceCheck.push([cruise,boosted,slide,pace].map(v=>+v.toFixed(2)))
  start(m,-60,268);pace=cruise;energy=.2;tick(21)
  assert(boostTime>1&&energy>.5&&pace>cruise,'pad '+m)
  input.add('Space');tick(48);assert(!boostTime&&!driftTime&&!pace,'brake '+m)
 }
 start(1,-60,268);input.add('ShiftLeft');tick(70)
 assert(!boostTime&&pace===15&&energy===1,'Running')
 const hits=[]
 for(const heavy of [false,true]){
  const item=props.find(b=>b.heavy===heavy),q=item.o.position
  start(0,item.x,item.z+5);pace=32;tick(7)
  assert(item.reset>gameT&&q.y>0&&q.z<item.z,'no impact '+[heavy,q.x,q.y,q.z,item.x,item.z])
  const impact=pace,v=Math.hypot(item.vx,item.vz)
  input.clear();p.set(0,0,343);pace=0;tick(100)
  assert(Math.hypot(item.vx,item.vz)<.1*v&&q.y<.1,'drag and bounce '+heavy)
  hits.push([impact,item.z-q.z].map(v=>+v.toFixed(2)))
  tick(510);assert(q.z===item.z&&q.y===0&&!item.reset,'respawn')
 }
 assert(hits[0][0]>hits[1][0]&&hits[0][1]>hits[1][1],'mass response')
 reset();assert(!boostTime&&!slip&&!driftTime&&energy===1&&props.every(b=>!b.reset),'reset')
 const blockedPads=pads.filter(b=>blocked(b.x,b.z,1.25)).map(b=>[b.x,b.z])
 const blockedProps=props.filter(b=>blocked(b.x,b.z,.5)).map(b=>[b.x,b.z])
 assert(!blockedPads.length&&!blockedProps.length,'Obstructed pads or props')
 reset(false,true);resume()
 const corners=[[-60,176],[-113,127],[-113,-164],[-310,-164],[-310,306],[-60,306],[-60,245]]
let corner=0
function steerLap(){
 const p=player.position
 const [x,z]=corners[corner]
 if(Math.hypot(x-p.x,z-p.z)<(corner===0?16:corner===1?12:20)&&corner<corners.length-1)corner++
 const dy=Math.atan2(p.x-corners[corner][0],p.z-corners[corner][1])-yaw
 const turn=Math.atan2(sin(dy),cos(dy))
 input.clear();input.add('KeyW')
 if(Math.abs(turn)>.02)input.add(turn>0?'KeyA':'KeyD')
 if(corner>=3&&Math.abs(turn)>.42&&pace>10)input.add('Space')
}
 const splits=[]
 for(let k=0;k<3500&&!fin;k++){
   const g=gateIndex;steerLap();update(.02)
   if(g!==gateIndex||fin)splits.push([g+1,+rideTime.toFixed(2)])
 }
 assert(fin&&gateIndex===9&&padCount>2&&slides>0,'West loop '+JSON.stringify([splits,p.x,p.z,corner,pace,padCount,slides]))
 return {legs:stats,tours:tours.map(t=>t.at(-1)[1]),chase:result,performanceCheck,hits,splits,padCount,slides}
};`
const sim=await browser.newPage({offline:true})
await sim.setContent(source.replace("if(location.hash==='#ride'",()=>hook+"if(location.hash==='#ride'"))
await sim.keyboard.press('Enter')
console.log(await sim.evaluate(()=>window.exercise()))
await sim.close()
  return
  }
  const p=await browser.newPage({viewport:{width:1440,height:900},offline:true})
  let errors=[]
  p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  p.setDefaultTimeout(13000)
  await p.goto(url.pathToFileURL(path.join(root,'少荃湖骑行记.html')).href)
  const snap=async f=>p.screenshot({path:path.join(shots,f+'.png')})
  const btn=async f=>p.locator(f).click()
  const key=async k=>p.keyboard.press(k)
  await p.waitForSelector('#lobby:not([hidden])')
  await snap('opening')
  await key('2');await key('Enter')
  const checkStart=async()=>{
   assert.equal(await p.locator('#mission').textContent(),'西环 · 林荫直道')
   assert.equal(await p.locator('#counter').textContent(),'1 / 10')
   assert.equal(await p.locator('#km').textContent(),'00')
   assert.ok(await p.locator('#ride.racing').isVisible())
   assert.ok(!await p.locator('#touchL').isVisible())
  }
  await checkStart();await snap('ride')
  await key('v')
  assert.equal(await p.locator('#invBtn').getAttribute('aria-pressed'),'true')
  await key('Escape');await snap('invincible')
  await btn('#invBtn');await btn('#resume')
  assert.equal(await p.locator('#invBtn').getAttribute('aria-pressed'),'false')
  await p.setViewportSize({width:680,height:820})
  await p.waitForFunction(()=>surface.clientWidth===680)
  await checkStart();await snap('rideNarrow')
  await p.setViewportSize({width:1440,height:900})
  await p.waitForFunction(()=>surface.clientWidth===1440)
  await p.keyboard.down('w')
  await p.waitForFunction(()=>$('#driveState').textContent.includes('加速毯')&&Number($('#km').textContent)===83)
  await snap('raceLive')
  await p.keyboard.up('w');await key('r')
  await p.waitForFunction(()=>$('#km').textContent==='00')
  await btn('#modeBtn');await key('1');await key('Enter')
  await p.waitForFunction(()=>$('#mission').textContent==='前往小草坪')
  await snap('southGate')
  await p.keyboard.down('w');await p.waitForFunction(()=>Number($('#km').textContent)>12)
  await p.keyboard.up('w');await key('c');await key('c');await p.waitForTimeout(1050)
  await snap('front')
  await key('f');assert.equal(await p.locator('#vehicle').textContent(),'步行')
  await key('f');assert.equal(await p.locator('#vehicle').textContent(),'校园巴士')
  await key('m');await snap('atlas');await key('m')
  await btn('#modeBtn');await key('3');await key('Enter');await p.keyboard.down('w')
  await p.waitForFunction(()=>$('#counter').textContent==='29 s')
  await p.keyboard.up('w')
  await snap('chase')
  await p.waitForSelector('#sheet:not([hidden])')
  assert.equal(await p.locator('#sbox h2').textContent(),'被巡逻员追上了')
  await btn('#resetRide');await btn('#modeBtn')
  await btn('#sandbox')
  assert.ok(await p.locator('nav').isVisible())
  await btn('#startRide')
  await key('2');await key('Enter')
  await p.waitForFunction(()=>$('#counter').textContent==='1 / 10')
  console.log('game',await p.evaluate(()=>[renderer.info.render,renderer.info.memory]))
  // Real multi-touch events on a phone-sized offline page.
  const phone=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:390,height:844},offline:true})
  phone.on('pageerror',e=>errors.push(e.message))
  const phoneSource=fs.readFileSync(path.join(root,'少荃湖骑行记.html'),'utf8')
  await phone.setContent(phoneSource.replace('requestAnimationFrame(playFrame)','').replace("if(location.hash==='#ride'",()=>`window.stepDrive=n=>{
    for(let i=0;i<n;i++)update(.02)
    follow(.04);guidance();radar();scenery();renderer.render(scene,carCam)
    return {burn,pace,slip,driftTime,boostTime,held:[...input],energy,assisted}
  };if(location.hash==='#ride'`))
  const phoneMode=async i=>{await phone.locator('.modeGrid button').nth(i).tap();await phone.locator('#launch').tap()}
  await phone.screenshot({path:path.join(shots,'openingMobile.png')})
  await phoneMode(1)
  assert.equal(await phone.locator('#mission').textContent(),'西环 · 林荫直道')
  await phone.screenshot({path:path.join(shots,'rideMobile.png')})
  await phone.locator('#pauseBtn').tap()
  await phone.locator('#invBtn').tap()
  assert.ok(await phone.locator('#ride.invincible').isVisible())
  await phone.locator('#resume').tap()
  await phone.locator('#pauseBtn').tap()
  await phone.locator('#invBtn').tap()
  await phone.locator('#resume').tap()
  await phone.locator('#modeBtn').tap();await phoneMode(0)
  const session=await phone.context().newCDPSession(phone)
  const press=async(type,ids)=>{
    const touchPoints=await phone.evaluate(ids=>ids.map(([id,key])=>{
      const b=document.querySelector('[data-drive="'+key+'"]').getBoundingClientRect()
      return {id,x:b.x+b.width/2,y:b.y+b.height/2}
    }),ids)
    await session.send('Input.dispatchTouchEvent',{type,touchPoints})
  }
  const advance=n=>phone.evaluate(n=>stepDrive(n),n)
  const turbo=[1,'ShiftLeft'],left=[2,'KeyA'],space=[3,'Space']
  await press('touchStart',[turbo])
  assert.ok((await advance(25)).burn)
  await press('touchEnd',[])
  await press('touchStart',[left,space])
  const turn=await advance(22)
  assert.ok(turn.driftTime>.39&&turn.slip>4,JSON.stringify(turn))
  await phone.screenshot({path:path.join(shots,'mobileDrift.png')})
  await press('touchEnd',[])
  const exit=await advance(3)
  assert.ok(!exit.held.length&&exit.boostTime>0)
  await phone.locator('#modeBtn').tap();await phoneMode(1)
  await advance(1)
  assert.ok(await phone.locator('.racing').isVisible())
  await phone.setViewportSize({width:844,height:390})
  await phone.waitForFunction(()=>innerWidth===844&&surface.clientWidth===844)
  await phone.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
  await advance(1)
  await phone.screenshot({path:path.join(shots,'mobileRace.png')})
  console.log('Touch test: turbo, two-finger drift, release, race passed')
  await phone.close()
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
