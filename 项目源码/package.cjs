const fs=require('fs'),path=require('path'),url=require('url'),assert=require('node:assert/strict'),{chromium,root,shots,browserOptions}=require('./tools.cjs')
const {html,dedicated,deluxe}=require('./build.cjs')
const glb=fs.readFileSync(path.join(root,'少荃湖校区.glb'))
assert.equal(glb.readUInt32LE(0),0x46546c67);assert.equal(glb.readUInt32LE(8),glb.length)
const n=glb.readUInt32LE(12),doc=JSON.parse(glb.subarray(20,20+n).toString()),bin=glb.subarray(28+n)
assert.equal(bin.length,doc.buffers[0].byteLength)
for(const v of doc.bufferViews){assert(v.byteOffset%4===0&&v.byteOffset+v.byteLength<=bin.length)}
for(const im of doc.images)assert.equal(bin.readUInt32BE(doc.bufferViews[im.bufferView].byteOffset),0x89504e47)
function values(i){
 const a=doc.accessors[i],view=doc.bufferViews[a.bufferView],Type=({5123:Uint16Array,5125:Uint32Array,5126:Float32Array})[a.componentType]
 const u=new Type(bin.buffer,bin.byteOffset+view.byteOffset,view.byteLength/Type.BYTES_PER_ELEMENT)
 assert.equal(u.length,a.count*({VEC3:3,VEC2:2,SCALAR:1})[a.type])
 assert(u.every(Number.isFinite));return u
}
let triangles=0
for(const m of doc.meshes)for(const p of m.primitives){
 const count=doc.accessors[p.attributes.POSITION].count
 for(let a of Object.values(p.attributes)){assert.equal(doc.accessors[a].count,count);values(a)}
 const idx=values(p.indices);assert(idx.every(j=>j<count));triangles+=idx.length/3
}
console.log({triangles,nodes:doc.nodes.length,images:doc.images.length,glb:glb.length,html:fs.statSync(html).size})
;(async()=>{
 const browser=await chromium.launch(browserOptions)
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900},offline:true})
  await page.goto(url.pathToFileURL(html).href)
  let checks=await page.evaluate(()=>[items.length,$('#loading').hidden,$('dialog img').naturalWidth,renderer.info.render.triangles])
  // The viewer also draws a two-triangle drop shadow under the model.
  assert.deepEqual(checks,[44,true,1280,triangles+2])
  await page.screenshot({path:path.join(shots,'preview.png')})
  console.log('Offline render passed',checks)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,550))})
  await page.goto(url.pathToFileURL(dedicated).href)
  await page.waitForSelector('#ride.realism.choosing #artStyle[aria-pressed=true]',{timeout:45000})
  await page.screenshot({path:path.join(shots,'写实3D开场.png')})
  await page.locator('#launch').click()
  await page.waitForSelector('#ride.realism:not(.choosing) #mission')
  await page.screenshot({path:path.join(shots,'写实3D实机.png')})
  assert.deepEqual(errors,[])
  console.log('Dedicated game launch OK',Buffer.byteLength(deluxe))
 }finally{await browser.close()}
})()
