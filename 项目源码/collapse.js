// Animated, reversible damage for the game's building meshes.
// Ranges refer to the original merged buffers, including windows and lettering.
function createCollapse({root,walls,camera,near,touches,intact,floor,note,tone,changed,clip}){
 const physics=createFractureScene({root,walls})
 const hitBodies=new Map(),destroyed=[],moving=new Set(),debris=[],dust=[]
 const mesh=(geometry,material,limit)=>{
  const o=new T.InstancedMesh(geometry,material,limit)
  o.frustumCulled=false;o.count=0;root.add(o);return o
 }
 const rubble=mesh(cube,new T.MeshStandardMaterial({roughness:.96}),460)
 const mask=canvas(128,128),soft=mask.createRadialGradient(64,64,0,64,64,64)
 soft.addColorStop(0,'#fffffff8');soft.addColorStop(.48,'#ffffffe0');soft.addColorStop(1,'#ffffff00')
 mask.fillStyle=soft;mask.fillRect(0,0,128,128)
 const haze=mesh(plane,new T.MeshBasicMaterial({map:new T.CanvasTexture(mask.canvas),transparent:true,opacity:.64,depthWrite:false}),170)
 const temp=new T.Object3D(),tint=new T.Color()
 function put(o,c){
  temp.updateMatrix();o.setMatrixAt(o.count,temp.matrix)
  o.setColorAt(o.count,tint.setHex(c));o.count++
 }
 const fissure=(()=>{
  const c=canvas(384,384);c.translate(192,192)
  const g=c.createRadialGradient(0,0,6,0,0,164)
  g.addColorStop(0,'#171820fa');g.addColorStop(.32,'#2a2522e0');g.addColorStop(.6,'#715341ad');g.addColorStop(1,'#52413800')
  c.fillStyle=g;c.fillRect(-192,-192,384,384)
  for(let i=0;i<17;i++){
   c.rotate(pi*2/17);c.beginPath();c.moveTo(0,0)
   for(let j=1;j<=6;j++)c.lineTo(sin(i*29+j*5)*j*2.9,-(18+10*cos(i*17)**2)*j)
   c.strokeStyle='#fff4ca8c';c.lineWidth=6;c.stroke()
   c.strokeStyle='#211e20';c.lineWidth=3.6;c.stroke()
  }
  for(let i=0;i<110;i++){
   const a=i*2.4,r=10+Math.random()*109
   c.fillStyle=['#252329','#695d50','#9b8e76','#37343a'][i%4]
   const s=18*(1-r/126);c.fillRect(r*sin(a),r*cos(a),s,s*.8)
  }
  const mat=texture(c);mat.transparent=true;mat.depthWrite=false;return mat
 })()
 const gravel=(()=>{
  const c=canvas(512,512);c.fillStyle='#958976';c.fillRect(0,0,512,512)
  for(let i=0;i<4200;i++){
   const x=Math.random()*512,y=Math.random()*512
   c.fillStyle=['#d3c9b7','#555a5c','#736156','#bda787','#524a42'][i%5]
   c.fillRect(x,y,Math.random()*13+1,Math.random()*9+1)
  }
  const mat=texture(c);clip(mat);return mat
 })()
 const debrisColors=[0xe1d7c4,0x746e66,0x537989,0x434d59,0x91938f,0xece2cf]
 function fragments(x,y,z,n,big){
  for(let i=0;i<n;i++){
   const a=i*2.4,k=(big?2:1)*(.58+Math.random()*.84)
   const speed=big?4+Math.random()*8:7+Math.random()*15
   if(debris.length>=460)debris.shift()
   debris.push({x,y,z,vx:sin(a)*speed,vz:cos(a)*speed,vy:Math.random()*(big?9:15)+3,
    k,spin:(Math.random()-.5)*9,c:debrisColors[i%6],age:0,life:big?14:6})
  }
 }
 function puff(x,y,z,wide){
  const a=Math.random()*2*pi
  if(dust.length>=170)dust.shift()
  dust.push({x,y,z,vx:sin(a)*4,vz:cos(a)*4,vy:2+Math.random()*6,angle:a,r:wide?15:7,life:wide?2.7:1.5,age:0})
 }
 function contact(from,to){
  const count=Math.max(1,Math.ceil(from.distanceTo(to)/.58))
  for(let i=0;i<=count;i++){
   const u=i/count,x=from.x+(to.x-from.x)*u,y=from.y+(to.y-from.y)*u,z=from.z+(to.z-from.z)*u
   for(const b of near(x,z)){
    if(!(b.owner||b).ranges||!intact(b)||y>(b.top||b.height)+.28||y<(b.low||0)-.28||!touches(b,x,z,.2))continue
    to.set(x,y,z)
    return b
   }
  }
 }
 function scar(b,p,record){
  const s=sin(b.a),c=cos(b.a),dx=p.x-b.x,dz=p.z-b.z
  const u=dx*c-dz*s,v=dx*s+dz*c
  const side=b.w-Math.abs(u)<b.d-Math.abs(v)
  const height=b.top||b.height||3
  const o=new T.Mesh(plane,fissure),size=Math.max(.25,Math.min(2.4+record.hits*3,16,side?b.d*2:b.w*2,(height-(b.low||0))*.91))
  o.scale.set(size,size,1)
  if(p.y>=(b.top||b.height)-.35){
   o.rotation.x=-pi/2;o.position.set(p.x,(b.top||b.height)+.055,p.z)
  }else{
   const sign=Math.sign(side?u:v)||1
   const a=clamp(u,Math.min(0,-b.w+size/2),Math.max(0,b.w-size/2))
   const t=clamp(v,Math.min(0,-b.d+size/2),Math.max(0,b.d-size/2))
   const X=side?sign*(b.w+.15):a,Z=side?t:sign*(b.d+.15)
   o.position.set(b.x+X*c+Z*s,clamp(p.y,(b.low||0)+size*.5,height-size*.5),b.z-X*s+Z*c)
   o.rotation.y=b.a+(side?pi/2*sign:sign>0?0:pi)
  }
  o.rotateZ(record.hits*.92)
  root.add(o);record.marks.push(o)
  if(record.marks.length>9)root.remove(record.marks.shift())
 }
 // Each collapsed section keeps the original vertices until scene reset.
 function pose(b,t){
  for(const span of b.ranges){
   const v=span.g.attributes.position,first=span.start*3,len=(span.end-span.start)*3
   if(!span.base)span.base=v.array.slice(first,first+len)
   if(!t){v.array.set(span.base,first);span.base=null}
   else v.array.fill(0,first,first+len)
   v.addUpdateRange(first,len);v.needsUpdate=true
  }
 }
 function damage(w,p,power=1,ram){
  const b=w.owner||w
  if(b.demolished||moving.has(b))return
  const record=hitBodies.get(b)||{hits:0,marks:[],time:0,cloud:0}
  hitBodies.set(b,record)
  const max=b.floors<=3?2:b.floors>=8?4:3
  fragments(p.x,p.y,p.z,Math.ceil(32*power),false)
  for(let i=0;i<Math.ceil(8*power);i++)puff(p.x,p.y,p.z,false)
  record.hits+=power
  if(record.hits<max-.0001){
   scar(w.owner?w:b,p,record)
   if(power>=.3)note(b.name+'  ·  破损 '+Math.round(record.hits/max*100)+'%')
   return
  }
  moving.add(b);pose(b,1);physics.breakApart(b,p,ram)
  b.demolished=true;destroyed.push(b);changed(b)
  for(const o of record.marks)root.remove(o)
  for(const o of b.tags||[])o.visible=false
  note(b.name+(ram?' · 撞飞':' · 坍塌'));tone(53,.66);tone(82,.46,.23)
  renderer.shadowMap.needsUpdate=true
 }
 function update(dt){
  physics.update(dt)
  if(!moving.size&&!debris.length&&!dust.length&&!rubble.count&&!haze.count)return
  for(const b of moving){
   const r=hitBodies.get(b),t=Math.min(1,(r.time+=dt)/1.42)
   if(r.time>.52&&!r.rumble){tone(61,.44);r.rumble=true}
   while(r.cloud<t*54){
    const j=r.cloud++,a=j*2.4
    const u=sin(a)*b.w,v=cos(a)*b.d
    const x=b.x+u*cos(b.a)+v*sin(b.a),z=b.z-u*sin(b.a)+v*cos(b.a)
    const y=(.12+Math.random()*.65)*b.height*(1-t*t)
    if(j%2===0)fragments(x,y,z,4,true)
    if(j%2||t>.7)puff(x,y,z,true)
   }
   if(t===1){
    moving.delete(b)
    const o=r.foundation=new T.Mesh(plane,gravel)
    o.scale.set(b.w*2,b.d*2,1);o.rotation.set(-pi/2,b.a,0,'YXZ')
    o.position.set(b.x,.052,b.z);o.receiveShadow=true;root.add(o)
    renderer.shadowMap.needsUpdate=true
    tone(68,.25)
   }
  }
  rubble.count=haze.count=0
  for(const a of debris){
   if((a.age+=dt)>=a.life)continue
   const k=a.k*Math.min(1,a.life-a.age)
   a.vy-=dt*30;a.y+=a.vy*dt;a.x+=dt*a.vx;a.z+=dt*a.vz
   const h=floor(a.x,a.z)+.14*k
   if(a.y<h){
    a.y=h;a.vy=a.vy< -2?-a.vy*.29:0
    a.vx*=.78;a.vz*=.78;a.spin*=.82
   }
   temp.position.set(a.x,a.y,a.z)
   temp.rotation.set(a.spin*a.age,a.x*.69,-a.age*a.spin*.6)
   temp.scale.set(k*1.15,k*.28,k*.73);put(rubble,a.c)
   debris[rubble.count-1]=a
  }
  debris.length=rubble.count
  for(const a of dust){
   const k=(a.age+=dt)/a.life
   if(k>=1)continue
   temp.position.set(a.x+a.vx*a.age,a.y+a.vy*a.age,a.z+a.vz*a.age)
   temp.quaternion.copy(camera.quaternion);temp.rotateZ(a.angle+.54*k)
   temp.scale.setScalar(a.r*(.45+1.08*sin(k*2.12))*Math.min(1,3*(1-k)))
   put(haze,k<.15?0xa79077:k<.45?0xbeb09d:0xddd6c6)
   dust[haze.count-1]=a
  }
  dust.length=haze.count
  for(const m of [rubble,haze])if(m.count){m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true}
 }
 function reset(){
  physics.reset()
  for(const [b,record] of hitBodies){
   for(const o of record.marks)root.remove(o)
   if(record.foundation)root.remove(record.foundation)
   for(const o of b.tags||[])o.visible=true
   if(b.demolished||moving.has(b))pose(b,0)
   b.demolished=false
  }
  if(hitBodies.size)renderer.shadowMap.needsUpdate=true
  if(destroyed.length)changed()
  hitBodies.clear();moving.clear()
  destroyed.length=rubble.count=haze.count=debris.length=dust.length=0
 }
 return {physics,contact,damage,update,reset,destroyed,moving,hitBodies}
}
