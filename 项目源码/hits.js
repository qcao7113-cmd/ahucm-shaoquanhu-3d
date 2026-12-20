// A single trace resolves the closest physical contact. Fine scenery uses
// small spatial buckets, so an automatic weapon never traverses the full mesh.
function createHits({root,player,crowd,props,pads,vehicles,collapse,environment,knock,wet,clock,note,tone,hit,extras,changed,rooms}){
 const cells=new Map(),dirty=new Set(),damaged=new Map(),chips=[],size=18
 const ray=new T.Ray(),box=new T.Box3(),point=new V(),centre=new V(),delta=new V(),temp=new T.Object3D(),color=new T.Color()
 const key=(i,j)=>i*1024+j
 const id=v=>Math.floor(v/size)
 for(const o of sceneryObjects){
  const b=o.bounds
  if(!b||b.isEmpty()||b.max.y<.05)continue
  b.expandByScalar(.055)
  for(let i=id(b.min.x);i<=id(b.max.x);i++)for(let j=id(b.min.z);j<=id(b.max.z);j++){
   const n=key(i,j)
   if(!cells.has(n))cells.set(n,[])
   cells.get(n).push(o)
  }
 }
 const actors=[...crowd,...bystanders,...trunks,...flowerTrees]
 const mesh=new T.InstancedMesh(cube,new T.MeshStandardMaterial({roughness:.68}),360)
 mesh.frustumCulled=false;root.add(mesh);mesh.count=0
 const colors={wood:[0xd99c5e,0x975c30,0x593924],tree:[0x9ec659,0x385434,0xc9935a],glass:[0xe1f4f4,0x67c7df,0xb3becd],metal:[0xe6dcb8,0x6a8892,0xfcc466],hard:[0xc2b5a0,0x736357,0xe7dfca],car:[0x57737f,0x151f24,0xffb13a],water:[0x94e5f7,0xdaf5ff,0x5ec9ed],person:[0xc43f36,0xee7752,0x8d2632],road:[0xf38836,0xffecd0,0x414758]}
 colors.spirit=[0xd5afff,0xe94b4c,0xffbc57]
 let stamp=0
 function dynamic(){
  return rooms.active?rooms.targets:[...actors,...props,...pads,...vehicles.all,...extras()]
 }
 function fit(o,p,w,d,h,y=0){
  box.min.set(p.x-w,(p.y||0)+y,p.z-d)
  box.max.set(p.x+w,(p.y||0)+y+h,p.z+d)
  return box
 }
 function bounds(o){
  if(o.body&&o.body.aabb){
   const {lowerBound:u,upperBound:v}=o.body.aabb
   box.min.copy(u);box.max.copy(v);return box
  }
  if(o.bounds)return o.bounds
  if(o.npc||o.person)return fit(o,o.npc?o.p.position:o,o.fallen?1.46:.92,o.fallen?1.46:.87,o.fallen?1.5:o.npc?4.36:3.62)
  if(o.pink||o.tree)return fit(o,o,Math.max(.58,o.w),Math.max(.58,o.w),o.height*.76)
  if(o.kind==='pad')return fit(o,o,3.8,6.99,.155)
  return fit(o,o.o.position,o.r,o.depth||o.r,o.height||2.25)
 }
 const rev=new T.Ray(),p2=new V(),p3=new V()
 function trace(from,to){
  const stop=rooms.active?rooms.wallTrace(from,to):collapse.contact(from,to)
  let best=from.distanceTo(to),obj=stop
  if(best<.001)return stop
  ray.set(from,delta.subVectors(to,from).normalize())
  ++stamp
  function test(a){
   if(a._stamp===stamp||a.demolished||a.broken&&!a.body||a.indoor&&!rooms.active||a.fallen&&(a.tree||a.pink)||a.npc&&!a.p.visible||a.o&&!a.o.visible)return
   a._stamp=stamp
   let b=bounds(a),q
   if(!a.body&&(a.depth||a.kind==='pad')){
    const p=a.kind==='pad'?a:a.o.position,A=a.kind==='pad'?a.a:a.o.rotation.y
    rev.origin.copy(from).sub(p2.set(p.x,0,p.z)).applyAxisAngle(p3.set(0,1,0),-A)
    rev.direction.copy(ray.direction).applyAxisAngle(p3,-A)
    b.min.x-=p.x;b.max.x-=p.x;b.min.z-=p.z;b.max.z-=p.z
    if(rev.intersectBox(b,point))q=rev.origin.distanceTo(point)
   }else if(a.kind==='spirit'&&b.containsPoint(from))q=0
   else if(ray.intersectBox(b,point))q=from.distanceTo(point)
   if((a.pink||a.tree)&&!a.fallen){
    centre.set(a.x,a.height*.84,a.z)
    const t=ray.intersectSphere(new T.Sphere(centre,a.crown*.89),point)
    if(t)q=Math.min(q??Infinity,from.distanceTo(t))
   }
   if(q!==undefined&&q<best+.001){obj=a;best=q}
  }
  for(const a of dynamic())test(a)
  if(!rooms.active){
   for(let t=0;t<best+size;t+=size*.65){
    const x=id(from.x+ray.direction.x*t),z=id(from.z+ray.direction.z*t)
    for(let i=x-1;i<=x+1;i++)for(let j=z-1;j<=z+1;j++){
     const group=cells.get(key(i,j))
     if(group)for(const a of group)test(a)
    }
   }
  }
  if(obj&&obj!==stop)ray.at(best,to)
  return obj
 }
 function bits(p,kind,n=8,force=1){
  const palette=colors[kind]||colors.hard
  const h=rooms.active?rooms.floor:environment.floor(p.x,p.z)
  for(let i=0;i<n;i++){
   if(chips.length>=360)chips.shift()
   const f=(.55+Math.random()*.8)*force,s=(kind==='person'?.052:.12)*f
   const t=i*2.4+Math.random()
   chips.push({x:p.x,y:p.y+.11,z:p.z,dx:sin(t)*f*6,dz:cos(t)*f*6,dy:2+Math.random()*f*8,s,angle:t,h,
    wide:kind==='glass'?3:kind==='wood'?3.9:1.67,col:palette[i%3],life:.55+Math.random()*.84})
  }
 }
 function hide(a){
  a.demolished=true;dirty.add(a)
  if(a.p&&a.kind==='pad')a.p.visible=false
  if(a.o)a.o.visible=false
  for(const r of a.ranges||[]){
   const att=r.g.attributes.position
   r.original=att.array.slice(3*r.start,3*r.end)
   att.array.fill(0,3*r.start,3*r.end);att.addUpdateRange(3*r.start,3*(r.end-r.start));att.needsUpdate=true
  }
  if(a.tags)for(let m of a.tags)m.visible=false
  if(a.onBreak)a.onBreak()
  renderer.shadowMap.needsUpdate=true
 }
 function reset(){
  for(const a of dirty){
   if(a.p&&a.kind==='pad')a.p.visible=true
   if(a.o)a.o.visible=true
   if(a.tags)for(let m of a.tags)m.visible=true
   a.demolished=false
   for(const r of a.ranges||[]){
    if(!r.original)continue
    const att=r.g.attributes.position
    att.array.set(r.original,r.start*3);att.addUpdateRange(3*r.start,r.original.length);att.needsUpdate=true;r.original=null
   }
  }
  if(dirty.size)renderer.shadowMap.needsUpdate=true
  dirty.clear();damaged.clear();mesh.count=chips.length=0
 }
 function step(dt){
  let i=0
  for(const a of chips){
   if((a.life-=dt)<=0)continue
   a.dy-=dt*28;a.x+=dt*a.dx;a.y+=dt*a.dy;a.z+=dt*a.dz
   if(a.y<a.h+.055){a.y=a.h+.055;a.dy=Math.max(0,-a.dy*.33);a.dx*=.65;a.dz*=.65}
   const s=a.s*Math.min(1,4*a.life)
   temp.position.set(a.x,a.y,a.z);temp.rotation.set(a.life*9,a.angle,a.life*7)
   temp.scale.set(s*a.wide,s*.73,s);temp.updateMatrix()
   mesh.setMatrixAt(i,temp.matrix);mesh.setColorAt(i,color.setHex(a.col))
   chips[i++]=a
  }
  mesh.count=i
  if(i)mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
 }
 function kindOf(a){
  return a?.npc||a?.person?'person':a?.tree||a?.pink?'tree':a?.kind==='bus'||a?.kind==='ship'?'car':a?.kind||'hard'
 }
 function apply(a,p,w,level,burst){
  const v=delta.subVectors(p,player.position);v.y=0;v.normalize()
  const kind=kindOf(a)
  bits(p,kind,w===2?23:8,w===2?1.8:1)
  if(!a||a.demolished||a.broken&&!a.body)return
  hit()
  if(a.onHit){a.onHit(level,p,w);return}
  if(kind==='tree'||kind==='person'){
   if(!a.fallen){
    const hp=(damaged.get(a)??(kind==='person'?1:2))-level
    if(hp<=0){knock(a,v.x,v.z,w===2?43:19,true);damaged.delete(a)}
    else damaged.set(a,hp)
   }
   return
  }
  const owner=a.owner||a
  if(owner.ranges&&!owner.bounds){
   if(owner.demolished)return
   collapse.damage(a,p,[.36,.095,1,.56][w])
   return
  }
  if(a.kind==='road'){
   a.vx=v.x*18;a.vz=v.z*18;a.vy=7;a.spin=6;a.reset=clock()+9
  }
  if(a.o&&kind==='car')a.shake=.54
  const health=(damaged.get(a)??({road:3,metal:4,pad:2,wood:3,glass:2,car:7}[a.kind]||2))-level
  if(health>0){damaged.set(a,health);return}
  damaged.delete(a)
  bits(p,kind,26,2.3)
  if(kind==='car'){
   burst(p,0xff8736)
   if(!rooms.active&&!wet(p.x,p.z))environment.ignite(p)
  }
  if(a.kind==='bus'||a.kind==='car'&&a.o){
   const dir=p.clone().sub(player.position).setY(0).normalize()
   collapse.physics.overturn(a,p,dir)
   a.broken=clock()+18
  }
  else hide(a)
  changed(a)
  tone(kind==='glass'?1420:118,.095)
 }
 // Ranged and vehicle contacts share the same dirty-set snapshots. Restore
 // exact original positions and normals even if R is pressed mid-flight.
 const spin=new T.Quaternion(),local=new V()
 function launch(a,dir,speed){
  if(!a||a.demolished||!a.bounds||!a.ranges?.length)return
  const pivot=a.bounds.getCenter(new V())
  hide(a)
  const parts=a.ranges.map(r=>{
   const {normal:N,position:P}=r.g.attributes
   return {P,N,r,n:N.array.slice(r.start*3,r.end*3)}
  })
  collapse.physics.toss(a.bounds,dir,speed,(body,shrink)=>{
   if(body)spin.copy(body.quaternion)
   for(const {P,N,r,n} of parts){
    const i0=3*r.start,len=n.length
    if(!body){
     if(a.demolished)P.array.fill(0,i0,i0+len)
     N.array.set(n,i0)
    }else if(r.original){
     for(let i=0;i<len;i+=3){
      local.fromArray(r.original,i).sub(pivot).applyQuaternion(spin).multiplyScalar(shrink).add(body.position).toArray(P.array,i+i0)
      local.fromArray(n,i).applyQuaternion(spin).toArray(N.array,i+i0)
     }
    }
    for(const attr of [P,N]){attr.addUpdateRange(i0,len);attr.needsUpdate=true}
   }
  })
  bits(pivot,a.kind,16,1.8)
  damaged.delete(a);changed(a)
 }
 function ram(x,y,z,r,h,nx,nz,speed,nearby,touches){
  const dir={x:nx,z:nz,speed}
  const p=new V(x,y+Math.min(h*.5,2.89),z)
  const hit=new Set()
  for(const b of nearby){
   const owner=b.owner||b
   if(b.tree||b.fallen||owner.demolished||b.low>=y+h||y>=(b.top||b.height)||!touches(b,x,z,r))continue
   if(owner.bounds)hit.add(owner)
   else if(owner.ranges)collapse.damage(b,p,4,dir)
  }
  for(let i=id(x-r);i<=id(x+r);i++)for(let j=id(z-r);j<=id(z+r);j++){
   for(const a of cells.get(key(i,j))||[]){
    if(a.demolished||!a.ranges.length)continue
    const {min:u,max:v}=a.bounds
    if(v.y<y+.32||u.y>y+h||u.x>x+r||v.x<x-r||u.z>z+r||v.z<z-r)continue
    if((v.y-u.y)<.21&&Math.max(v.x-u.x,v.z-u.z)>8)continue
    const dx=clamp(x,u.x,v.x)-x,dz=clamp(z,u.z,v.z)-z
    if(dx*dx+dz*dz>r*r||dx*nx+dz*nz<-.12)continue
    hit.add(a)
   }
  }
  for(const a of hit)launch(a,dir,speed)
  for(const a of vehicles.all){
   if(a.broken||!a.o.visible)continue
   const q=a.o.position,A=a.o.rotation.y
   if(Math.abs((x-q.x)*cos(A)-(z-q.z)*sin(A))>r+a.r||
      Math.abs((x-q.x)*sin(A)+(z-q.z)*cos(A))>r+a.depth||q.y+a.height<y||q.y>y+h)continue
   collapse.physics.overturn(a,p,dir,speed)
   a.broken=clock()+18;bits(p,'car',25,2.4)
   damaged.delete(a);changed(a);tone(93,.18)
  }
  for(const a of extras())if(a.kind==='spirit'&&a.o.position.distanceTo(p)<r+2.28)a.onHit(12,p,2)
  if(hit.size)tone(132,.089)
 }
 function impact(a,p,w,ground,burst){
  const water=!rooms.active&&wet(p.x,p.z)&&p.y<=.9
  if(water&&!a){
   bits(p,'water',w===2?50:16,w===2?2.5:1.3)
   tone(293,.13);return
  }
  const strength=[3,1,9,5][w]
  if(a||ground)apply(a,p,w,strength,burst)
  if(w!==2)return
  // Direct blast and nearby smaller objects. The target building is counted once.
  const affected=new Set(dynamic())
  if(!rooms.active){
   for(let i=id(p.x-10);i<=id(p.x+10);i++)for(let j=id(p.z-10);j<=id(p.z+10);j++)
    for(const b of cells.get(key(i,j))||[])affected.add(b)
  }
  let count=0
  for(const b of affected){
   if(b===a||b.demolished||b.broken||b.fallen||b.npc&&!b.p.visible||b.onHit&&b.immobile)continue
   const q=bounds(b),dist=q.distanceToPoint(p)
   if(dist>8.4)continue
   const v=q.getCenter(new V())
   if(!rooms.active&&collapse.contact(p.clone().lerp(v,.08),v))continue
   apply(b,v,w,Math.max(1,9-dist*.8),burst)
   if(++count>=28)break
  }
 }
 return {trace,impact,step,reset,dirty,damaged,chips,bits,ram}
}
