const {chromium,root,shots,browserOptions}=require('./tools.cjs'),fs=require('fs'),path=require('path'),url=require('url');
const assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch(browserOptions)
try{
const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
let errors=[]
page.on('pageerror',e=>errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,250))})
await page.goto(url.pathToFileURL(path.resolve(__dirname,'index.html')).href)
page.setDefaultTimeout(10000)
const snap=async name=>{await page.waitForFunction(()=>!flight&&!dirty);await page.screenshot({path:path.join(shots,name+'.png')})}
if(process.argv.includes('export')){
 await page.addScriptTag({path:path.join(__dirname,'export.js')})
 const glb=await page.evaluate(()=>makeGLB())
 fs.writeFileSync(path.join(root,'少荃湖校区.glb'),Buffer.from(glb.split(',')[1],'base64'))
 console.log('GLB exported')
}
await snap('preview')
if(process.argv.includes('seal')){
 for(const [x,y,z,a,file] of [[-45,22.51,377.41,.206,'南门校徽'],[0,45.65,51.8,0,'图书馆校徽']]){
  const png=await page.evaluate(async([x,y,z,a])=>{
   await emblemReady
   const eye=new T.PerspectiveCamera(35,1.6,.1,1400)
   eye.position.set(x+sin(a)*25,y+.5,z+cos(a)*25)
   eye.lookAt(x,y,z);renderer.render(scene,eye)
   return renderer.domElement.toDataURL('image/png')
  },[x,y,z,a])
  fs.writeFileSync(path.join(shots,file+'.png'),Buffer.from(png.split(',')[1],'base64'))
 }
 await page.evaluate(()=>render())
}
await page.click('#tour');await page.click('#pause');await snap('gate')
await page.click('#next');await snap('lawn')
await page.click('#next');await page.click('#next')
assert.equal(await page.locator('article h2').innerText(),'图书馆')
await page.click('#light');await snap('library')
await page.click('#places');await page.fill('input:not(#spotQuery)','北宿舍7')
await page.click('#list button')
assert.equal(await page.locator('article h2').innerText(),'北宿舍 7 栋')
await page.click('#map')
assert.ok(await page.evaluate(()=>$('dialog img').naturalWidth>0))
await page.click('#exit')
await page.click('#light')
await page.click('#top')
await snap('top')
await page.click('#home')
await page.setViewportSize({width:390,height:844})
await snap('mobile')
await page.click('#labels')
assert.equal(await page.locator('#labels').getAttribute('aria-pressed'),'false')
await page.mouse.move(200,410);await page.mouse.down();await page.mouse.move(260,420);await page.mouse.up()
await page.mouse.wheel(0,-160)
await page.waitForFunction(()=>!isHome&&pose.d<homePose().d)
console.log(await page.evaluate(()=>[items.length,renderer.info.render,renderer.info.memory]))
assert.deepEqual(errors,[])
}finally{await browser.close()}
})()
