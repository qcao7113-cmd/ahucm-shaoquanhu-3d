// Local deformation patches: the visual surface and collision height share
// a bowl profile. No extra terrain triangles are drawn before an explosion.
function createEnvironment({root,camera,decals,ground,outer,backdrop,wet,impulse,obstruct}){
 const limit=14,holes=[],fires=[],shards=[],scorch=[],groups=new T.Group()
 root.add(groups)
 const sockets={value:Array.from({length:limit},()=>new T.Vector3())},used={value:0}
 function cut(mat){
  const setup=mat.onBeforeCompile,cacheKey=mat.customProgramCacheKey()
  mat.customProgramCacheKey=()=>cacheKey+'-pit-v2'
  mat.onBeforeCompile=function(shader,renderer){
   setup.call(this,shader,renderer)
   shader.uniforms.holes=sockets;shader.uniforms.pitCount=used
   shader.vertexShader='varying vec2 patchCoord;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n patchCoord=(modelMatrix*vec4(position,1.0)).xz;')
   shader.fragmentShader='varying vec2 patchCoord;uniform vec3 holes[14];uniform int pitCount;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
   #include <clipping_planes_fragment>
   for(int i=0;i<14;++i){
    if(i>=pitCount)break;
    vec2 dp=patchCoord-holes[i].xy;
    if(dot(dp,dp)<holes[i].z)discard;
   }`)
  }
  mat.needsUpdate=true
 }
 for(const o of ground.children){
  if(!o.material.map)o.material=o.material.clone()
  cut(o.material)
 }
 for(const o of [outer,backdrop])cut(o.material)
 for(const m of [grateMat,lidMat,...decals])cut(m)
 function sync(){
  used.value=holes.length
  holes.forEach(({x,z,r},i)=>sockets.value[i].set(x,z,r*r))
  rebuild()
 }
 const profile=u=>u<.84?-2.5*(1-(u/.84)**2)**2:.41*sin(pi*(u-.84)/.16)
 function floor(x,z){
  let h=0
  for(const a of holes){
   const r=(x-a.x)**2+(z-a.z)**2
   if(r>=a.r*a.r)continue
   const y=profile(Math.sqrt(r)/a.r)*a.deep
   // A crater cuts through its neighbor's lip. Only retain the lowest bowl.
   h=y<0||h<0?Math.min(h,y):Math.max(h,y)
  }
  return h
 }
 // Share world grid vertices between overlapping blasts. The sparse mesh is
 // rebuilt on impact only, with a small overlap where it meets the road.
 const dirt=new T.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true,side:T.DoubleSide})
 const pit=new T.Mesh(new T.BufferGeometry(),dirt)
 pit.receiveShadow=true;pit.visible=false;groups.add(pit)
 function rebuild(){
  pit.visible=!!holes.length
  if(!holes.length)return
  const step=.4,vertices=new Map(),cells=new Set(),pos=[],colors=[],idx=[]
  const soil=new T.Color()
  function vertex(i,j){
   const key=i*8192+j
   if(vertices.has(key))return vertices.get(key)
   const x=i*step,z=j*step,h=floor(x,z),n=pos.length/3
   const noise=sin(i*51.71+j*78.22)*43057.545
   soil.setHex(h< -1.4?0x493228:h< -.35?0x714d3f:h<.03?0x9b6b47:0x885c3c)
   soil.multiplyScalar(.74+(noise-Math.floor(noise))*.5)
   colors.push(soil.r,soil.g,soil.b);pos.push(x,h+.038,z)
   vertices.set(key,n);return n
  }
  for(const {x,z,r} of holes){
   const d=r+step*.74
   for(let i=Math.floor((x-d)/step);i<=(x+d)/step;i++)
   for(let j=Math.floor((z-d)/step);j<=(z+d)/step;j++){
    const key=i*8192+j
    if(cells.has(key)||((i+.5)*step-x)**2+((j+.5)*step-z)**2>d*d)continue
    cells.add(key)
    const a=vertex(i,j),b=vertex(i+1,j),c=vertex(i+1,j+1),e=vertex(i,j+1)
    idx.push(a,e,b,b,e,c)
   }
  }
  pit.geometry.dispose();const g=pit.geometry=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals()
 }
 const rockGeo=new T.DodecahedronGeometry(1,0)
 const stone=new T.InstancedMesh(rockGeo,new T.MeshStandardMaterial({roughness:.99}),270)
 // The core, envelope and flickering silhouette share a single sprite atlas.
 const flameTexture=(()=>{
  const a=canvas(128,256)
  const flame=(x,y,w,h,c1,c2,c3,blur)=>{
   a.save();a.translate(x,y);a.scale(w,h)
   const g=a.createLinearGradient(0,0,0,-1)
   g.addColorStop(0,c1);g.addColorStop(.53,c2);g.addColorStop(1,c3)
   a.fillStyle=g;a.shadowBlur=blur;a.shadowColor=c2
   a.beginPath();a.moveTo(-.08,0)
   a.bezierCurveTo(-.9,-.07,-.98,-.21,-.72,-.4)
   a.bezierCurveTo(-.6,-.26,-.24,-.32,-.42,-.55)
   a.bezierCurveTo(-.54,-.74,.42,-.83,.1,-1)
   a.bezierCurveTo(.89,-.74,.14,-.51,.59,-.49)
   a.bezierCurveTo(.8,-.51,.64,-.65,.78,-.64)
   a.bezierCurveTo(.6,-.45,1.39,-.27,.71,-.08)
   a.quadraticCurveTo(.44,0,-.08,0);a.fill();a.restore()
  }
  flame(64,251,54,238,'#ff8c00ed','#ff4c10ce','#dc36110a',19)
  flame(60,252,46,202,'#fff178','#ff9917e0','#ff5e1c55',10)
  flame(63,250,33,155,'#fffbc7','#ffe64bdc','#ffb62344',8)
  flame(62,247,21,104,'#ffffff','#fffdb8','#ffec8866',6)
  const map=new T.CanvasTexture(a.canvas);map.colorSpace=T.SRGBColorSpace;return map
 })()
 const smoke=canvas(96,96),fog=smoke.createRadialGradient(48,48,0,48,48,48)
 fog.addColorStop(0,'#ffffff');fog.addColorStop(.53,'#ffffffaa');fog.addColorStop(1,'#ffffff00')
 smoke.fillStyle=fog;smoke.fillRect(0,0,96,96)
 const layer=(map,count,opacity=1)=>new T.InstancedMesh(plane,new T.MeshBasicMaterial({map,transparent:true,opacity,depthWrite:false,side:T.DoubleSide}),count)
 const spike=layer(flameTexture,220),ember=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),220)
 const ash=layer(new T.CanvasTexture(smoke.canvas),125,.38)
 ash.renderOrder=1;spike.renderOrder=2;ember.renderOrder=3
 const dummy=new T.Object3D(),color=new T.Color()
 for(const mesh of [stone,spike,ember,ash]){mesh.count=0;mesh.frustumCulled=false;groups.add(mesh)}
 function instance(mesh,hex,x,y,z,w,h,d,rx,ry,rz){
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d)
  dummy.rotation.set(rx,ry,rz,'YXZ');dummy.updateMatrix()
  mesh.setMatrixAt(mesh.count,dummy.matrix);mesh.setColorAt(mesh.count,color.setHex(hex));mesh.count++
 }
 function explode(p){
  const {x,z}=p
  impulse(x,z)
  if(wet(x,z)||obstruct(x,z)||x< -570||x>670||z< -620||z>620)return
  const near=holes.find(a=>(x-a.x)**2+(z-a.z)**2<6.5**2)
  if(near){
   near.deep=Math.min(1.58,near.deep+.17)
   near.r=Math.min(10.8,near.r+.6)
  }else{
   if(holes.length>=limit)holes.shift()
   holes.push({x,z,r:8.6,deep:1})
  }
  sync()
  for(let j=0;j<37;j++){
   const a=j*2.4,v=4+Math.random()*14
   if(shards.length>=270)shards.shift()
   shards.push({x:x+sin(a)*3,z:z+cos(a)*3,y:1,vx:v*sin(a),vz:v*cos(a),vy:6+Math.random()*18,
    size:.14+Math.random()*.46,c:[0x815239,0x563e34,0xc98f58,0x724f3d][j%4],age:0})
  }
 }
 const markGeo=new T.CircleGeometry(1,28),burn=new T.MeshBasicMaterial({color:0x372629,transparent:true,opacity:.57,depthWrite:false})
 cut(burn)
 function ignite(p){
  const {x,z}=p
  if(wet(x,z)||obstruct(x,z))return
  const current=fires.find(a=>(x-a.x)**2+(z-a.z)**2<24)
  if(current){current.life=9;return}
  if(fires.length>=9)fires.shift()
  fires.push({x,z,life:9,age:0})
  if(scorch.length>=15)groups.remove(scorch.shift())
  const o=new T.Mesh(markGeo,burn)
  o.rotation.x=-pi/2;o.position.set(x,floor(x,z)+.09,z);o.scale.set(4.9,4.3,1)
  scorch.push(o);groups.add(o)
 }
 function update(dt,t){
  if(!shards.length&&!fires.length&&!stone.count&&!spike.count&&!ash.count)return
  stone.count=spike.count=ember.count=ash.count=0
  let n=0
  for(const a of shards){
   if((a.age+=dt)>8)continue
   const v=a.size*Math.min(1,8-a.age)
   a.vy-=dt*34
   const x=a.x+a.vx*dt,z=a.z+a.vz*dt
   if(obstruct(x,z)){a.vx*=-.36;a.vz*=-.36}
   else {a.x=x;a.z=z}
   a.y+=a.vy*dt
   const ground=floor(a.x,a.z)+v*.61
   if(a.y<ground){
    a.y=ground;a.vy=a.vy< -2?-a.vy*.4:0
    a.vx=a.vx*.76+(floor(a.x-.5,a.z)-floor(a.x+.5,a.z))*dt*22
    a.vz=a.vz*.76+(floor(a.x,a.z-.5)-floor(a.x,a.z+.5))*dt*22
   }
   instance(stone,a.c,a.x,a.y,a.z,v,v*.69,v*.87,a.x,a.y,a.z)
   shards[n++]=a
  }
  shards.length=n
  n=0
  for(const f of fires){
   f.life-=dt;f.age+=dt
   if(f.life<=0)continue
   const s=Math.min(1,f.life/2,.35+f.age*2)
   const face=Math.atan2(camera.position.x-f.x,camera.position.z-f.z)
   for(let i=0;i<23;i++){
    const a=i*2.42,l=4.6*Math.sqrt(i/23)*s
    const x=f.x+sin(a)*l,z=f.z+cos(a)*l,y=floor(x,z)
    const h=(2.8+sin(i*4+t*12)*.65+sin(i*7+t*7)*.64)*s*(1-.37*i/23)
    const u=(t*.64+i*.347)%1
    instance(spike,0xffffff,x,y+h*.96,z,(2.7+.48*sin(i+t*9))*s,h*2.24,1,0,face,.15*cos(t*6+i)-.1)
    instance(ember,i%3?0xff9b2b:0xffe684,x+u*2+sin(t*4+i)*.53,y+u*9*s,z+cos(t*5+i)*.55,.081*s,.23*s,.081*s,0,face,-.35*sin(i+3*t))
    if(i%2===0){
     const u=(t*.49+i*.347)%1,r=(2.4+u*4.2)*s
     instance(ash,0x51444b,x+u*3,y+2+u*10,z,r,r,1,0,face,a+u)
    }
   }
   fires[n++]=f
  }
  fires.length=n
  for(const o of [stone,spike,ember,ash])if(o.count){o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true}
 }
 function reset(){
  pit.visible=false
  for(const o of scorch)groups.remove(o)
  fires.length=holes.length=shards.length=scorch.length=stone.count=spike.count=ember.count=ash.count=0;sync()
 }
 const burning=(x,z)=>fires.some(f=>(x-f.x)**2+(z-f.z)**2<30&&f.life>.45)
 return {clip:cut,explode,ignite,update,reset,holes,fires,shards,floor,burning}
}
