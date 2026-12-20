// Render the standalone file over file://, offline. Drive only its public
// controls and the browser's frame clock. The title strip is added to the
// video canvas, leaving all game geometry, lights and camera code untouched.
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const {once}=require('node:events'),{spawn}=require('node:child_process'),assert=require('node:assert/strict')
const {root,shots,chromium,browserOptions}=require('./tools.cjs')
const fps=24,per=72,output=path.join(shots,'少荃湖校区·实机航拍.mp4')
const shotsOnly=process.argv.includes('stills'),trial=process.argv.includes('trial')
const directory=path.join(__dirname,'渲染工具','imageio_ffmpeg','binaries')
const ffmpeg=path.join(directory,fs.readdirSync(directory).find(v=>v.endsWith('.exe')))
const tmp=path.join(__dirname,'.work',trial?'试录.mp4':'航拍制作中.mp4')
const latest=path.join(shots,'写实版实拍')
fs.mkdirSync(latest,{recursive:true})
;(async()=>{
 const browser=await chromium.launch(browserOptions)
 let proc,finished=false
 try{
  const p=await browser.newPage({viewport:{width:shotsOnly?1920:1280,height:shotsOnly?1080:720},offline:true,deviceScaleFactor:1})
  const issues=[]
  p.on('pageerror',e=>issues.push(e.message))
  p.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(0,200))})
  if(!shotsOnly)await p.addInitScript(()=>{
   const real=requestAnimationFrame.bind(window)
   window.requestAnimationFrame=f=>{
    if(f.name==='playFrame'){window.gameFrame=f;return 0}
    return real(f)
   }
  })
  await p.goto(pathToFileURL(path.join(root,'少荃湖骑行记·写实3D.html')).href)
  await p.waitForSelector('#ride.realism.choosing #artStyle[aria-pressed=true]',{timeout:60000})
  await p.evaluate(async()=>{await Promise.all([pondReady,emblemReady,inscriptionReady,document.fonts.ready])})
  const snap=async name=>p.screenshot({path:path.join(latest,name+'.png')})
  if(shotsOnly)await snap('00 · 模式选择')
  await p.locator('#seeCampus').click()
  const names=await p.locator('#tourSelect option').allTextContents()
  if(shotsOnly)await snap('航拍与游玩菜单')
  await p.locator('#photoHide').click()
  if(shotsOnly){
   for(let i=0;i<names.length;i++){
    if(i)await p.keyboard.press('ArrowRight')
    assert.equal(await p.locator('#tourSelect').inputValue(),String(i))
    await snap(names[i].replace('　',' · '))
   }
   await p.keyboard.press('h')
   await p.selectOption('#tourSelect','5');await p.click('#tourLand')
   await p.waitForSelector('#interact:visible:has-text("进入南食堂")')
   await snap('南食堂门口')
   await p.keyboard.press('i');await p.waitForSelector('#roomFloors:visible')
   await p.keyboard.press('n');await p.waitForFunction(()=>document.querySelector('#mission').textContent.includes('南二'))
   await snap('南二食堂')
   await p.keyboard.press('n');await p.waitForFunction(()=>document.querySelector('#mission').textContent.includes('岐黄'))
   await snap('岐黄社区')
   await p.keyboard.press('f');await p.keyboard.press('m')
   await p.fill('#spotQuery','至精楼');await snap('地图检索')
   await p.fill('#spotQuery','北食堂');await p.click('#warpRide')
   await p.waitForSelector('#interact:visible:has-text("进入北食堂")');await p.keyboard.press('i')
   await p.waitForSelector('#roomFloors:visible');await snap('北一食堂')
   for(const label of ['北二食堂','北三特色风味餐厅','地下超市']){
    await p.keyboard.press('n')
    await p.waitForFunction(s=>document.querySelector('#mission').textContent.includes(s),label)
    await snap(label)
   }
   await p.keyboard.down('w')
   try{await p.waitForSelector('#interact:visible:has-text("选购")',{timeout:20000})}
   finally{await p.keyboard.up('w')}
   await p.keyboard.press('i');await p.waitForSelector('#shopB1:visible')
   await snap('地超 · 柜台选购')
   await p.locator('#shopB1 .stockGrid button:visible').first().click()
   await p.waitForSelector('#shopB1 [role=status]:has-text("币")')
   await snap('地超 · 购买成功')
   assert.deepEqual(issues,[]);console.log('Offline captures',names.length,latest);return
  }
  await p.evaluate(()=>{
   window.videoTime=performance.now()
   const surface=renderer.domElement
   const out=document.createElement('canvas')
   out.width=1280;out.height=720
   const a=out.getContext('2d')
   document.querySelector('#tourAuto').click()
   window.frameBuffer=(i,n,fps,per)=>{
    if(i===0){
     const s=document.querySelector('#tourSelect')
     s.value=n;s.dispatchEvent(new Event('change'))
     document.querySelector('#tourAuto').click()
    }
    window.gameFrame(window.videoTime+=1000/fps)
    a.drawImage(surface,0,0,out.width,out.height)
    const fade=a.createLinearGradient(0,538,0,720)
    fade.addColorStop(0,'#06191e00');fade.addColorStop(1,'#06191ede')
    a.fillStyle=fade;a.fillRect(0,538,1280,182)
    a.textAlign='left';a.fillStyle='#ffdb8b'
    a.font='bold 15px Microsoft YaHei';a.fillText('安徽中医药大学   /   少荃湖校区',48,622)
    a.fillStyle='#fffef8';a.font='bold 33px Microsoft YaHei'
    a.fillText(document.querySelector('#flyover strong').textContent,46,673)
    a.textAlign='right';a.font='500 17px Microsoft YaHei';a.fillStyle='#f7f5ef'
    a.fillText('少荃湖骑行记   ·   写实版实机',1232,667)
    return out.toDataURL('image/jpeg',.938).split(',')[1]
   }
  })
  proc=spawn(ffmpeg,['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-an','-c:v','libx264','-preset','veryfast','-threads','4','-crf','17','-pix_fmt','yuv420p','-movflags','faststart',tmp],{windowsHide:true,stdio:['pipe','ignore','inherit']})
  const done=once(proc,'exit')
  const list=trial?[1]:[1,17,20,2,27,21,3,28,29,4,30,31,5,6,7,8,25,37,11,32,33,10,12,38,24,9,26,22,13,23,14,36,34,15,16,35,18,19,39]
  if(!trial)assert.deepEqual([...list].sort((a,b)=>a-b),names.map((_,i)=>i+1),'Update film order for new views')
  for(const id of list){
   for(let i=0;i<(trial?12:per);i++){
    const buf=await p.evaluate(([i,n,fps,per])=>frameBuffer(i,n,fps,per),[i,id-1,fps,per])
    if(!proc.stdin.write(Buffer.from(buf,'base64')))await once(proc.stdin,'drain')
   }
   assert.deepEqual(issues,[])
   console.log(new Date().toISOString(),names[id-1])
  }
  proc.stdin.end()
  assert.equal((await done)[0],0)
  if(!trial)fs.renameSync(tmp,output)
  finished=true
  console.log('MP4 ready',fs.statSync(trial?tmp:output).size)
 }finally{
  if(!finished&&proc&&proc.exitCode===null)proc.kill()
  await browser.close()
 }
})()

