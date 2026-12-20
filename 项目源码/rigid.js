// The road controller and the ballistic queries use the same intact volumes as
// the rigid-body world. Allocate solver objects only for the first break.
function createFractureScene({root,walls}){
 const C=CANNON,MAX=276,slabs=[],cars=new Map(),staticBoxes=new Map()
 const world=new C.World({gravity:new C.Vec3(0,-32,0),allowSleep:true})
 world.broadphase=new C.SAPBroadphase(world)
 world.solver.iterations=7
 world.defaultContactMaterial.friction=.58
 world.defaultContactMaterial.restitution=.105
 const ground=new C.Body({mass:0,shape:new C.Plane()})
 ground.quaternion.setFromAxisAngle(new C.Vec3(1,0,0),-pi/2)
 world.addBody(ground)
 const up=new C.Vec3(0,1,0)
 function box(x,y,z,w,h,d,a,mass){
  const shape=new C.Box(new C.Vec3(w/2,h/2,d/2))
  const body=new C.Body({shape,mass,position:new C.Vec3(x,y,z),linearDamping:.14,angularDamping:.22,
    sleepSpeedLimit:1.35,sleepTimeLimit:.55})
  body.quaternion.setFromAxisAngle(up,a)
  world.addBody(body);return body
 }
 const c=canvas(256,128)
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 rect(0,0,256,128,'#fff5df')
 for(let j=0;j<2;j++){
  const x=12+j*123
  rect(x,12,108,87,'#32414c')
  for(let i=0;i<3;i++){
   rect(x+2+i*35,15,33,78,['#628c9f','#91b7c4','#7095a7'][i])
   rect(x+2+i*35,15,33,13,'#456275')
   rect(x+2+i*35,30,33,3,'#c9e0e5')
  }
  rect(x-2,101,112,8,'#bdb8ac')
 }
 rect(0,118,256,10,'#cfcbbd')
 const panel=new T.BoxGeometry()
 // Only the outer face carries glass. Broken edges and the back show concrete.
 for(let i=0;i<panel.attributes.uv.count;i++)if(panel.attributes.normal.getZ(i)<.9)panel.attributes.uv.setXY(i,.014,.94)
 const batch=(geometry,mat)=>{
  const m=new T.InstancedMesh(geometry,mat,MAX)
  m.count=0;m.frustumCulled=false;m.receiveShadow=true;root.add(m);return m
 }
 const faces=batch(panel,texture(c)),chunks=batch(cube,new T.MeshStandardMaterial({roughness:1}))
 const matrix=new T.Matrix4(),scale=new V(),color=new T.Color(),q=new T.Quaternion()
 function clearBody(){
  const old=slabs.shift();if(old)world.removeBody(old.body)
 }
 function solids(){
  if(!staticBoxes.size)for(const w of walls){
   if(!w.ranges||w.demolished)continue
   const low=w.low||0
   staticBoxes.set(w,box(w.x,(w.top+low)/2,w.z,w.w*2,w.top-low,w.d*2,w.a,0))
  }
 }
 // Toss the actual lamp / bike / street furniture mesh. The proxy shape
 // collides with the ground, other thrown objects, traffic and building slabs.
 const thrown=[]
 function discard(t){
  t.pose(null);world.removeBody(t.body)
 }
 function toss(bounds,dir,speed,pose){
  solids()
  if(thrown.length>=40)discard(thrown.shift())
  const c=bounds.getCenter(new V()),s=bounds.getSize(new V())
  const mass=clamp(Math.cbrt(s.x*s.y*s.z),.7,9.7)
  const body=box(c.x,Math.max(c.y,s.y*.5+.12),c.z,Math.max(.31,s.x*.86),Math.max(.31,s.y*.89),Math.max(.31,s.z*.86),0,mass)
  body.linearDamping=.26
  const v=clamp(19+speed*.72-mass*.67,16,56)
  const side=(Math.random()-.5)*8
  body.velocity.set(dir.x*v+dir.z*side,12+v*.27,dir.z*v-dir.x*side)
  const spin=clamp(5.7-mass*.4,1.57,5.1)
  body.angularVelocity.set(spin*dir.z,side*.31,-spin*dir.x)
  thrown.push({body,pose,age:0})
  world.broadphase.dirty=true
 }
 function updateProps(dt){
  let count=0
  for(const item of thrown){
   item.age+=dt
   if(item.age>=4.5){discard(item);continue}
   item.pose(item.body,Math.min(1,(4.5-item.age)*2))
   thrown[count++]=item
  }
  thrown.length=count
 }
 function overturn(a,p,dir,boost=0){
  solids()
  const q=a.o.position,h=a.height/2
  let body=cars.get(a)
  if(!body){
   a.origin={p:q.clone(),angle:a.o.rotation.y}
   body=box(q.x,h+.15,q.z,a.r*2,h*2,a.depth*2,a.o.rotation.y,42)
   cars.set(a,body);a.body=body
  }
  body.wakeUp()
  const yaw=a.origin.angle
  const side=Math.sign((p.x-body.position.x)*cos(yaw)-(p.z-body.position.z)*sin(yaw))||1
  body.velocity.set(7*dir.x-sin(yaw)*(a.v||0)*.3,12.6,7*dir.z-cos(yaw)*(a.v||0)*.3)
  body.angularVelocity.set(side*sin(yaw)*4.18+.17,.41,side*cos(yaw)*4.18+.26)
  if(boost){
   const v=clamp(20+boost*.76,22,57)
   body.velocity.set(v*dir.x,16+v*.26,v*dir.z)
   body.angularVelocity.set(dir.z*2.6+side*sin(yaw)*4.4,side*1.4,-dir.x*2.6+side*cos(yaw)*4.4)
  }
  world.broadphase.dirty=true
 }
 function repair(a){
  if(!cars.has(a))return
  world.removeBody(cars.get(a));cars.delete(a);a.body=null
  a.o.position.copy(a.origin.p);a.o.rotation.set(0,a.origin.angle,0)
 }
 function breakApart(b,impact,ram){
  solids()
  if(staticBoxes.has(b)){world.removeBody(staticBoxes.get(b));staticBoxes.delete(b)}
  const w=b.w*2-1.35,d=b.d*2-1.35,h=b.top,f=b.floors
  function fragment(u,y,v,W,H,D,angle,isPanel,hex){
   const a=b.a,x=b.x+cos(a)*u+sin(a)*v,z=b.z-sin(a)*u+cos(a)*v
   const dx=x-impact.x,dz=z-impact.z,dist=Math.hypot(dx,y-impact.y,dz)||1
   const mass=Math.max(1,Math.cbrt(W*H*D)*2.1)
   const body=box(x,y,z,W,H,D,a+angle,mass)
   const boost=Math.max(0,1-dist/26),jitter=()=>Math.random()-.5
   const out=(isPanel?2.2:1.1)+boost*7
   body.velocity.set(dx/dist*boost*15+sin(a+angle)*out+jitter()*3,boost*10-y*.08+Math.random()*2,dz/dist*boost*15+cos(a+angle)*out+jitter()*3)
   body.angularVelocity.set(jitter()*2.4,jitter()*1.4,jitter()*2.4)
   if(ram){
    const thrust=(.56+.42*boost+Math.random()*.37)*clamp(20+ram.speed*.74,20,54)
    body.velocity.x+=ram.x*thrust
    body.velocity.y+=thrust*(.24+Math.random()*.37)
    body.velocity.z+=ram.z*thrust
    body.angularVelocity.x+=ram.z*1.41
    body.angularVelocity.z-=ram.x*1.41
   }
   const item={body,W,H,D,mesh:isPanel?faces:chunks,hex,time:0,ttl:8+Math.random()*5}
   slabs.push(item);if(slabs.length>MAX)clearBody()
  }
  if(b.special){
   const members=b.name==='南门门楣'?b.boxes:[b,...b.boxes]
   for(const piece of members){
    const width=piece.w*2,depth=piece.d*2,H=piece.top-piece.low
    const cols=Math.ceil(width/6.2),rows=Math.ceil(depth/6.2),levels=Math.ceil(H/4.4)
    const a=piece.a-b.a
    const x=piece.x-b.x,z=piece.z-b.z,du=x*cos(b.a)-z*sin(b.a),dv=x*sin(b.a)+z*cos(b.a)
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)for(let k=0;k<levels;k++){
     const u=width*((i+.5)/cols-.5),v=depth*((j+.5)/rows-.5)
     fragment(du+cos(a)*u+sin(a)*v,piece.low+(k+.5)*H/levels,dv-sin(a)*u+cos(a)*v,
      width/cols*.96,H/levels*.97,depth/rows*.95,a,false,b.name.includes('伸缩')?0x45545d:b.name.includes('亭')?0x905840:k===levels-1?0x606d70:0xd9cdb3)
    }
   }
   world.broadphase.dirty=true
   return
  }
  const floors=Math.min(6,f),storey=(h-1.25)/floors
  for(let side=0;side<4;side++){
   const a=side*pi/2,width=side%2?d-1.8:w,offset=(side%2?w:d)*.5-.48
   const n=clamp(Math.round(width/9),1,8)
   for(let j=0;j<n;j++)for(let k=0;k<floors;k++){
    const t=width*((j+.5)/n-.5)
    fragment(t*cos(a)+offset*sin(a),.13+(k+.5)*storey,-t*sin(a)+offset*cos(a),
     width/n-.14,storey-.13,.8,a,true,[0xfffdf6,0xefece7,0xd9d9d2][(k+j)%3])
   }
  }
  const cols=clamp(Math.ceil(w/13),1,7),rows=clamp(Math.ceil(d/11),1,6)
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
   fragment(w*((i+.5)/cols-.5),h-.53,d*((j+.5)/rows-.5),w/cols-.15,1.03,d/rows-.15,0,false,[0x808889,0x737a7b,0x616d71][(i+j)%3])
  }
  for(const k of [-1,1])for(const l of [-1,1])fragment(k*(w*.5-2),h*.47,l*(d*.5-2),1.4,h*.9,1.4,0,false,0xe3d4bd)
  world.broadphase.dirty=true
 }
 // Sweep a short capsule through the active oriented boxes. Contact impulses
 // go to the actual slab at the contact point, so off-centre hits spin it.
 const delta=new V(),closest=new V(),inverse=new T.Quaternion(),direction=new V()
 const impulse=new C.Vec3(),offset=new C.Vec3(),bodyVelocity=new C.Vec3()
 function interact(p,r,h,vx,vz,dt,motor,canMove){
  if(!slabs.length||!dt)return 0
  let force=0
  const radius=Math.min(r,h*.47)
  for(const slab of slabs){
   if(slab.ttl-slab.time<1)continue
   const {body,W,H,D}=slab,b=body.position
   const range=body.boundingRadius+radius
   if(Math.abs(p.x-b.x)>range||Math.abs(p.z-b.z)>range||p.y+h<b.y-range||p.y>b.y+range)continue
   q.copy(body.quaternion);inverse.copy(q).conjugate()
   const n=Math.max(1,Math.ceil((h-2*radius)/Math.max(.6,radius*1.5)))
   for(let j=0;j<=n;j++){
    const y=p.y+radius+(h-2*radius)*j/n+.13
    delta.set(p.x-b.x,y-b.y,p.z-b.z).applyQuaternion(inverse)
    closest.set(clamp(delta.x,-W*.5,W*.5),clamp(delta.y,-H*.5,H*.5),clamp(delta.z,-D*.5,D*.5))
    delta.sub(closest)
    const d=delta.length()
    if(d>=radius||d<.0001)continue
    direction.copy(delta).multiplyScalar(1/d).applyQuaternion(q)
    const nx=direction.x,nz=direction.z
    if(Math.abs(direction.y)>.86)continue
    closest.applyQuaternion(q);offset.set(closest.x,closest.y,closest.z)
    body.angularVelocity.cross(offset,bodyVelocity)
    bodyVelocity.vadd(body.velocity,bodyVelocity)
    const approach=(bodyVelocity.x-vx)*nx+(bodyVelocity.z-vz)*nz
    const closing=clamp(approach+(radius-d)*9,0,motor?45:16)
    const mass=motor?28:4.6,power=closing/(body.invMass+1/mass)
    if(closing>.03){
     impulse.set(-nx*power,Math.max(0,-direction.y*.35)*power,-nz*power)
     body.wakeUp();body.applyImpulse(impulse,offset)
     force=Math.max(force,power/mass)
    }
    const correction=Math.min(.56,(radius-d)*(motor?.24:.74)+Math.max(0,approach)*dt*.23)
    const px=p.x+nx*correction,pz=p.z+nz*correction
    if(canMove(px,pz)){p.x=px;p.z=pz}
    break
   }
  }
  return force
 }
 function debrisNear(x,z,r){
  for(const s of slabs){
   if(s.ttl-s.time<1)continue
   const a=s.body.aabb
   if(a.lowerBound.y<4&&a.upperBound.y>.5&&x>=a.lowerBound.x-r&&x<=a.upperBound.x+r&&z>=a.lowerBound.z-r&&z<=a.upperBound.z+r)return true
  }
  return false
 }
 function update(dt){
  if(!slabs.length&&!cars.size&&!thrown.length)return
  // Solver time is independent of browser refresh, including slow frames.
  if(dt>0)world.step(1/60,dt,4)
  updateProps(dt)
  for(const [a,b] of cars){
   a.o.quaternion.copy(b.quaternion)
   a.o.position.set(0,-a.height/2,0).applyQuaternion(a.o.quaternion).add(b.position)
  }
  faces.count=chunks.count=0
  let used=0
  for(const p of slabs){
   const {mesh,body,W,H,D}=p
   p.time+=dt
   if(p.time>p.ttl){world.removeBody(body);continue}
   const shrink=Math.min(1,(p.ttl-p.time)*.65)
   matrix.compose(body.position,q.copy(body.quaternion),scale.set(W*shrink,H*shrink,D*shrink))
   mesh.setMatrixAt(mesh.count,matrix)
   mesh.setColorAt(mesh.count,color.setHex(p.hex));mesh.count++
   slabs[used++]=p
  }
  slabs.length=used
  for(const m of [faces,chunks])if(m.count)m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
 }
 function reset(){
  for(const item of thrown)discard(item)
  thrown.length=0
  for(const a of cars.keys())repair(a)
  while(slabs.length)clearBody()
  for(const o of staticBoxes.values())world.removeBody(o)
  staticBoxes.clear();faces.count=chunks.count=0
  world.accumulator=0
 }
 return {update,reset,breakApart,thrown,toss,slabs,world,interact,debrisNear,overturn,repair,cars}
}

