// Render offline from the standalone game. The playback hook is never shipped.
const fs=require('fs'),path=require('path'),{chromium,browserOptions,root,shots}=require('./tools.cjs')
const movie=process.argv.includes('movie')
const pilotSource=fs.readFileSync(path.join(__dirname,'playtest.cjs'),'utf8').split('const corners=')[1].split(' const splits=[]')[0]
const hook=`
const corners=${pilotSource}
let frameNo=0
window.renderRide=(n,eve=false)=>{
 if(document.body.classList.contains('evening')!==eve){$('#light').click();gradient()}
 if(!race||frameNo>n){reset(false,true);resume();frameNo=corner=0}
 while(frameNo<n&&!fin){
  steerLap();update(.02);follow(.02)
  frameNo++
 }
 if(!n){update(0);follow(0)}
 guidance();scenery();radar()
 renderer.render(scene,carCam)
 return [frameNo,gateIndex,driftTime,boostTime,pace,player.position.x,player.position.z].map(v=>+v.toFixed(2))

}
`
async function shotsOf(page){
 for(const [n,evening,file] of [[0,false,'west'],[76,false,'boost'],[552,false,'drift'],[572,false,'sprint'],[913,true,'dusk'],[1682,true,'finish']]){
  console.log(file,await page.evaluate(([n,v])=>renderRide(n,v),[n,evening]))
  await page.screenshot({path:path.join(shots,file+'.png')})
 }
}

const {spawn}=require('child_process'),{once}=require('events')
async function film(page){
 const dir=path.join(__dirname,'渲染工具','imageio_ffmpeg','binaries')
 const ff=path.join(dir,fs.readdirSync(dir).find(f=>f.endsWith('.exe')))
 const proc=spawn(ff,['-loglevel','error','-y','-f','image2pipe','-framerate','25','-vcodec','mjpeg','-i','pipe:0','-vf','tpad=stop_mode=clone:stop_duration=2','-pix_fmt','yuv420p','-c:v','libx264','-preset','veryfast','-crf','17','-movflags','faststart',path.join(shots,'西环实录.mp4')],{stdio:['pipe','ignore','inherit'],windowsHide:true})
 const done=once(proc,'exit')
 try{
 for(let i=0;i<=841;i++){
  const state=await page.evaluate(n=>renderRide(n),i*2)
  const buf=await page.screenshot({type:'jpeg',quality:94})
  if(state[0]!==i*2)throw Error('Unexpected frame '+JSON.stringify(state))
  if(i%100===0)console.log('frame',i,buf.length)
  if(!proc.stdin.write(buf))await once(proc.stdin,'drain')
 }
 }finally{proc.stdin.end()}
 if((await done)[0])throw Error('encoding failed')
}
;(async()=>{
 const browser=await chromium.launch(browserOptions)
 try{
 const page=await browser.newPage({hasTouch:movie,offline:true,viewport:movie?{width:720,height:1280}:{width:1440,height:900}})
 page.on('pageerror',console.error)
 page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
 const source=fs.readFileSync(path.join(root,'少荃湖骑行记.html'),'utf8')
 await page.setContent(source.replace('requestAnimationFrame(playFrame)','').replace("if(location.hash==='#ride'",()=>hook+"if(location.hash==='#ride'"))
  await page.keyboard.press('2');await page.keyboard.press('Enter')
 await (movie?film(page):shotsOf(page))
 }finally{await browser.close()}
})()
