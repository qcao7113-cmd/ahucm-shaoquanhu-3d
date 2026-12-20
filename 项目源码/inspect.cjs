const fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const {chromium,shots,browserOptions}=require('./tools.cjs')
const read=f=>fs.readFileSync(path.join(__dirname,f))
const source=read('index.html').toString().replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>')
.replace('src="map.jpg"',()=> 'src="data:image/jpeg;base64,'+read('map.jpg').toString('base64')+'"')
.replace(/<script src="(.*?)"><\/script>/g,(_,f)=>'<script>\n'+read(f)+'\n</script>')
.replace('<body>','<body data-play>')
const hook=`
window.inspectGame=async function(){
 const p=player.position
 const tick=(n=1)=>{for(let i=0;i<n;i++){update(.02);follow(.02)}}
 const snap=async name=>{guidance();radar();scenery();renderer.render(scene,carCam);await window.snap(name)}
 const check=(a,s)=>{if(!a)throw Error(s+' '+JSON.stringify({p:p.toArray(),mode,view,yaw,lift,co:rooms.coins}))}
 lobby.key('Enter');tick(3)
 const report={doors:rooms.doors.length,objects:sceneryObjects.length,cars:streets.cars.length}
 <TEST>
 return report
}
`
;(async()=>{
 const browser=await chromium.launch(browserOptions)
 try{
 const p=await browser.newPage({viewport:{width:1440,height:860},hasTouch:process.argv[2]==='mobile',offline:true})
 const errors=[]
 p.on('pageerror',e=>{console.error(e.stack.slice(0,600));errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,900));errors.push(m.text())}else if(m.type()==='log')console.log(m.text())})
 const test=process.argv[2]?read(process.argv[2]+'.test').toString():''
 await p.exposeFunction('viewport',(width,height)=>p.setViewportSize({width,height}))
 await p.exposeFunction('snap',name=>p.screenshot({path:path.join(shots,name+'.png')}).then(()=>true))
 await p.setContent(source.replace('requestAnimationFrame(playFrame)','').replace("if(location.hash==='#ride'",()=>hook.replace('<TEST>',()=>test)+"if(location.hash==='#ride'"))
 assert.deepEqual(errors,[])
 console.log(await p.evaluate(()=>inspectGame()))
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
