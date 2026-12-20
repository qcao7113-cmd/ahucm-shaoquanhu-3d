// 少荃湖校园 | x 向东，z 向南。坐标按导览图估计。
const T=THREE, pi=Math.PI, sin=Math.sin, cos=Math.cos, V=T.Vector3
const scene=new T.Scene(), model=new T.Group(), camera=new T.PerspectiveCamera(29,1,0.6,6000)
scene.add(model)
const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
document.getElementById('stage').append(renderer.domElement)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
const hemi=new T.HemisphereLight(0xfffdf4,0xd6e2e9,1.83),sun=new T.DirectionalLight(0xfff0d7,2.24)
sun.position.set(-390,625,320)
sun.castShadow=true
sun.shadow.mapSize.set(4096,4096)
Object.assign(sun.shadow.camera,{left:-612,right:612,top:540,bottom:-540,near:100,far:1650})
sun.shadow.normalBias=.28
sun.shadow.bias=-.00013
sun.shadow.radius=2
scene.add(hemi,sun)
renderer.shadowMap.needsUpdate=true
let seed=18251
function random(){return (seed=seed*16807%2147483647)/2147483647}
const pick=a=>a[Math.floor(random()*a.length)]
const items=[], parts=[], materials=new Map(), shapes=new Map(), solids=[], trunks=[]
// Additional solid boxes on the roofs and outside the main footprint. Use the
// final transform, so angled wings and the same geometry in both views agree.
function structureBox(b,o){
 if(!b||b.special||o.fineDetail||o.geometry!==cube)return
 const {x,y,z}=o.position,w=o.scale.x/2,d=o.scale.z/2,h=o.scale.y/2
 if(!b.boxes)b.boxes=[]
 const a=o.rotation.y,angle=a-b.a,c=cos(b.a),s=sin(b.a)
 const u=Math.abs((x-b.x)*c-(z-b.z)*s)+Math.abs(cos(angle))*w+Math.abs(sin(angle))*d
 const v=Math.abs((x-b.x)*s+(z-b.z)*c)+Math.abs(sin(angle))*w+Math.abs(cos(angle))*d
 if(y+h<=b.top+.05&&u<=b.w+.16&&v<=b.d+.16)return
 if(o.rotation.x||o.rotation.z){
  // Only the solid tilted equipment above a roof is walkable. Window
  // sashes, handrails and diagonal beams do not become floating floors.
  const rx=o.rotation.x,rz=o.rotation.z
  if(y<=b.top||Math.min(w,d)<1.55||Math.max(Math.abs(rx),Math.abs(rz))>.45||rx&&rz)return
  const up=cos(rx)*cos(rz),dx=Math.tan(rz),dz=-Math.tan(rx)
  const side=w*cos(rz)+h*Math.abs(sin(rz)),depth=d*cos(rx)+h*Math.abs(sin(rx))
  const high=Math.abs(w*sin(rz))+Math.abs(d*sin(rx))+h*up
  b.boxes.push({x,z,a,w:side,d:depth,low:y-high,top:y+high,owner:b,
   tilt:{base:y+h/up,dx,dz,co:cos(a),si:sin(a)}})
  return
 }
 if(y+h<.36)return
 b.boxes.push({x,z,a,w,d,low:y-h,top:y+h,owner:b})
}
function structureRange(b,g,start,count){
  if(!b)return
  const prev=b.ranges.at(-1)
  if(prev&&prev.g===g&&prev.end===start)prev.end+=count
  else b.ranges.push({g,start,end:start+count})
}
// Retain each interactive object's vertex span when merging the landmark.
const bystanders=[],flowerTrees=[],gateSections=[],sceneryObjects=[]
// Save vertex spans, even across multiple material batches. Destructible props
// cost no extra draw calls until the player actually hits one.
function markProp(first,name,kind='hard',group=part){
 const object={name,kind,ranges:[],bounds:new T.Box3()}
 for(let i=first;i<group.children.length;i++)if(!group.children[i].actor&&!group.children[i].structure)group.children[i].prop=object
 return object
}
function collectProp(m,g,P,start,end,place){
 if(m.actor||m.structure||place==='地形沙盘'||m.geometry===plane&&m.rotation.x===-pi/2&&m.position.y<.09)return
 const obj=m.prop||{name:place,kind:'hard',ranges:[],bounds:new T.Box3()}
 if(!obj.ranges.length)sceneryObjects.push(obj)
 structureRange(obj,g,start,end-start)
 const v=new V()
 for(let i=start;i<end;i++)obj.bounds.expandByPoint(v.fromArray(P,i*3))
}
function makeGate(name,x,z,w,d,top,low=0,a=0){
 const b={name,x,z,w,d,top,low,a,height:top,floors:3,ranges:[],boxes:[],special:true}
 gateSections.push(b)
 part.structure=b
 return b
}
function markActor(first,actor){
 for(let i=first;i<part.children.length;i++)part.children[i].actor=actor
 return actor
}
let part
function section(name,x,z,h,span,category,note,short,az=.18,el=.52){
  part=new T.Group();part.name=name;model.add(part);parts.push(part)
  if(category){
    let info={name,x,z,h,span,category,note,short,az,el,group:part,id:items.length}
    items.push(info);part.userData.location=info.id
  }
  return part
}
function material(color){
  if(typeof color==='object')return color
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.88}))
  return materials.get(color)
}
function geom(key,build){
  if(!shapes.has(key)) shapes.set(key,build())
  return shapes.get(key)
}
function draw(g,col,x,y,z,w=1,h=1,d=1,ry=0,rx=0,rz=0){
  const mesh=new T.Mesh(g,material(col))
  mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.rotation.set(rx,ry,rz,'YXZ')
  mesh.castShadow=mesh.receiveShadow=true
  if(part.structure)mesh.structure=part.structure
  part.add(mesh)
  return mesh
}
const cube=new T.BoxGeometry(),ball=new T.DodecahedronGeometry(1),plane=new T.PlaneGeometry()
function box(x,y,z,w,h,d,c,ry=0,rx=0,rz=0){return draw(cube,c,x,y,z,w,h,d,ry,rx,rz)}
function oval(x,y,z,w,h,d,c,ry=0){return draw(ball,c,x,y,z,w,h,d,ry)}
function cy(x,y,z,r,h,c,top=1,n=12){
  return draw(geom('c'+top+'-'+n,()=>new T.CylinderGeometry(top,1,1,n)),c,x,y,z,r,h,r)
}
function beam(x,z,X,Z,y,h,w,c){
  return box((x+X)/2,y,(z+Z)/2,Math.hypot(X-x,Z-z)+.04,h,w,c,-Math.atan2(Z-z,X-x))
}
function canvas(w,h){
  let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')
}
function texture(ctx){
  const map=new T.CanvasTexture(ctx.canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  return new T.MeshStandardMaterial({map,roughness:1})
}
function sign(text,x,y,z,w,h,fg,bg,ry=0){
  const ctx=canvas(Math.ceil(128*w/h),128)
  ctx.fillStyle=bg;ctx.fillRect(0,0,ctx.canvas.width,128)
  ctx.font='bold 92px STKaiti, KaiTi, Microsoft YaHei, sans-serif';ctx.textAlign='center'
  ctx.fillStyle=fg;ctx.textBaseline='middle';ctx.fillText(text,ctx.canvas.width/2,68,ctx.canvas.width*.95)
  const m=draw(plane,texture(ctx),x,y,z,w,h,1,ry);m.castShadow=false
}
const cream=0xf8eed6,white=0xfffcf1,stone=0xd7d1bf,roof=0x52626b,dark=0x344650,blue=0x427285,pale=0x86acb7,brick=0xac6d53,wood=0x995536
// Paved grounds and planted beds share one high resolution surface.
// Ground-level details use the same world coordinates and export with the main mesh.
function rod(x,y,z,X,Y,Z,r,c,sides=6){
 const vec=new V(X-x,Y-y,Z-z)
 const m=cy((x+X)/2,(y+Y)/2,(z+Z)/2,r,vec.length(),c,1,sides)
 m.quaternion.setFromUnitVectors(new V(0,1,0),vec.normalize())
 return m
}
function meshSurface(verts,c){
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 g.computeVertexNormals()
 return draw(g,c,0,0,0)
}
function ink(txt,x,y,z,w,h,col='#192553',rotation=0,font='KaiTi,STKaiti,serif'){
 const a=canvas(Math.min(4096,Math.ceil(w*144/h)),144)
 a.fillStyle=col;a.font='bold 121px '+font;a.textAlign='center';a.textBaseline='middle'
 a.fillText(txt,a.canvas.width/2,76,a.canvas.width*.99)
 let m=texture(a);m.alphaTest=.46;m.side=T.DoubleSide
 draw(plane,m,x,y,z,w,h,1,rotation).castShadow=false
}
// Sample the roundel directly from the university's official artwork once.
const seal=document.querySelector('header .mark'),crestMaterial=texture(seal.getContext('2d'))
crestMaterial.alphaTest=.46
const emblemReady=new Promise((resolve,reject)=>{
 const source=new Image()
 source.onload=()=>{
  const ctx=seal.getContext('2d')
  ctx.save();ctx.beginPath();ctx.arc(141,141,140,0,2*pi);ctx.clip()
  ctx.drawImage(source,143,72,282,282,0,0,282,282);ctx.restore()
  crestMaterial.map.needsUpdate=true
  for(const c of document.querySelectorAll('.campusSeal'))c.getContext('2d').drawImage(seal,0,0)
  if(typeof render==='function'&&!document.body.classList.contains('playing'))render()
  resolve()
 }
 source.onerror=()=>reject(Error('校徽图样读取失败'))
 source.src=universityEmblem
})
function crest(x,y,z,r,a=0){
 draw(plane,crestMaterial,x,y,z,r*2,r*2,1,a).castShadow=false
}
function bed(x,z,w,d,color=0x558446,y=0){
 box(x,y+.35,z,w,.7,d,stone)
 box(x,y+.89,z,w-.42,.64,d-.3,0x608348)
 for(let j=0;j<Math.ceil(w/2);j++)oval(x-w*.5+1+j*1.98,y+1.15+random()*.21,z,1.26,.77+random()*.45,d*.57,color,random()*.14)
}
function seat(x,z,a=0){
 if(avenueClearance(x,z)<3.6)return
 const first=part.children.length
 const p=(u,v)=>[x+cos(a)*u+sin(a)*v,z+cos(a)*v-sin(a)*u]
 for(let k of [-1,1]){
  let [X,Z]=p(k*2,0)
  box(X,.61,Z,.29,1.22,1.66,dark,a)
 }
 for(let j=0;j<4;j++){
  let [X,Z]=p(0,j*.49-.74)
  box(X,1.29,Z,5.6,.2,.41,0xb17749,a)
 }
 for(let j=0;j<3;j++){
  let [X,Z]=p(0,-.85-j*.085)
  box(X,1.78+j*.37,Z,5.6,.31,.18,0x995430,a)
 }
 markProp(first,'长椅','wood')
}
function student(x,z,a=0,jacket=0x257f91,s=1){
 // All pieces are untextured to retain a single contiguous, reversible pose.
 const first=part.children.length,i=bystanders.length
 const co=cos(a),si=sin(a),skin=[0xd9a37d,0xe6b593,0xbb8567,0xe7bd9e][i%4]
 const hair=[0x271e1b,0x2a272c,0x41302c][i%3],pants=[0x293740,0x48434b,0x374553,0x242f33][i%4]
 const bag=[0x344458,0x734e38,0x464034,0x384641][i%4],shoe=i%3===1?0x434950:0xe8e1cd
 s*=1.06+.055*cos(8*i)
 const world=(u,h,v)=>[x+s*(u*co+v*si),h*s,z+s*(v*co-u*si)]
 const soft=(u,h,v,w,dy,d,c,n=6)=>draw(geom('softstudent'+n,()=>new T.SphereGeometry(1,n,n-2)),c,...world(u,h,v),w*s,dy*s,d*s,a)
 const link=(p,q,r,c,ratio=1)=>{
  const one=new V(...world(...p)),two=new V(...world(...q)),span=two.clone().sub(one)
  const o=draw(geom('student-link'+ratio,()=>new T.CylinderGeometry(ratio,1,1,7)),c,...one.lerp(two,.5).toArray(),r*s,span.length(),r*s)
  o.quaternion.setFromUnitVectors(new V(0,1,0),span.normalize())
  return o
 }
 const step=.1+.173*(sin(i*4)+1)*.5
 const phone=i%5===1,pony=i%3===1,hasBag=i%5!==4
 soft(0,1.55,0,.435,.271,.303,pants)
 const torso=draw(geom('student-jacket',()=>new T.LatheGeometry(
  [[0,1.474],[.416,1.483],[.448,1.578],[.397,1.88],[.466,2.26],[.5,2.425],[.452,2.524],[.211,2.599],[0,2.61]].map(v=>new T.Vector2(...v)),10
 )),jacket,x,0,z,s,s,s*.696,a)
 torso.rotation.x=.034
 soft(0,2.513,-.118,.351,.174,.271,jacket)
 link([0,2.52,.072],[0,2.794,.065],.149,skin,.91)
 link([0,1.55,.366],[0,2.517,.414],.013,0xcac9ba)
 for(const k of [-1,1]){
  const z1=step*k,u=k*.213
  link([u,1.546,0],[u,.874,.081+z1*.51],.201,pants,.8)
  soft(u,.874,.081+z1*.51,.163,.17,.159,pants)
  link([u,.88,.081+z1*.51],[u,.178,z1],.157,pants,.81)
  soft(u,.15,z1+.091,.162,.142,.31,shoe)
  soft(u,.072,z1+.091,.174,.065,.327,0xd6d3cb)
  const elbow=[k*.584,1.901,-z1*.47-.083],wrist=phone&&k===1?[.269,2.08,.488]:[k*.55,1.423,.111-z1]
  soft(k*.426,2.368,.076,.172,.203,.202,jacket)
  link([k*.432,2.38,.074],elbow,.173,jacket,.84)
  soft(...elbow,.148,.151,.149,jacket)
  link(elbow,wrist,.148,jacket,.72)
  soft(wrist[0],wrist[1]-(phone&&k===1?0:.08),wrist[2]+.043,.094,.14,.119,skin)
  if(hasBag){
   link([k*.273,2.553,-.119],[k*.31,2.323,.357],.049,bag)
   link([k*.31,2.323,.357],[k*.376,1.794,.191],.039,bag)
   link([k*.273,2.553,-.119],[k*.26,2.21,-.401],.049,bag)
  }
 }
 if(phone)box(...world(.24,2.17,.577),.208*s,.337*s,.038*s,0x272832,a,-.34)
 if(hasBag){
  soft(0,1.989,-.32,.406,.523,.221,bag,8)
  soft(0,1.879,-.483,.338,.278,.117,bag)
  link([-.26,2.002,-.56],[.26,2.002,-.56],.02,0xd6c3a2)
 }
 soft(0,2.967,.098,.263,.348,.273,skin,10)
 soft(0,2.848,.139,.23,.234,.244,skin,8)
 soft(0,2.912,.374,.047,.079,.047,skin)
 soft(0,2.79,.366,.075,.012,.011,0x894f44)
 soft(0,3.102,.037,.289,.277,.312,hair,9)
 soft(0,2.946,-.046,.265,.274,.212,hair)
 soft(.061,3.137,.231,.237,.132,.16,hair,7).rotation.z=pony?-.22:.14
 if(pony){
  soft(0,3.107,-.238,.146,.158,.133,hair)
  soft(0,2.844,-.29,.132,.316,.119,hair).rotation.x=.16
 }
 for(let k of [-1,1]){
  soft(k*.233,3.026,.147,.065,.176,.151,hair)
  soft(k*.252,2.917,.048,.053,.089,.061,skin)
  soft(k*.098,2.958,.351,.035,.02,.017,0x30231e)
  soft(k*.102,3.014,.343,.063,.012,.015,hair).rotation.z=-.086*k
 }
 bystanders.push(markActor(first,{x,z,person:true}))
}
const lanternLocations=[]
function lantern(x,z,k=1,banner=false){
 const first=part.children.length
 lanternLocations.push([x+1.78*k,7,z])
 const c=0x384744
 cy(x,4.3,z,.17,8.6,c);cy(x,.68,z,.38,1.36,c,.7,8)
 box(x+k*.9,8.1,z,2.68,.2,.28,c)
 if(banner){
  for(let j of [-1,1]){
   box(x+j*1.25,5.21,z,2.12,4.9,.12,0xb64239)
   for(let i=0;i<4;i++)ink((j<0?'至精至诚':'惟是惟新')[i],x+j*1.25,6.91-i*1.11,z+.08,1.05,1.05,'#fff2d2')
  }
 }
 let X=x+1.78*k
 cy(X,6.98,z,.66,1.57,0xffeeaf,1,4)
 for(let n of [6.16,7.8])box(X,n,z,1.42,.16,1.42,c)
 for(let t of [-1,1])for(let i of [-1,1])box(X+t*.49,7,z+i*.49,.09,1.72,.09,c)
 markProp(first,'宫灯','glass')
}
function blossom(x,z,r=1){
 if(avenueClearance(x,z)<4.2)return
 const first=part.children.length
 cy(x,2.4*r,z,.42*r,4.8*r,0x604232,.58,7)
 const pink=random()>.45
 for(let j=0;j<6;j++){
  let a=j*2.4,X=x+cos(a)*2.8*r,Z=z+sin(a)*2.8*r,H=(5.4+random()*2.8)*r
  rod(x,2.75*r,z,X,H,Z,.16*r,0x644430)
  oval(X,H,Z,2.84*r,2.22*r,2.84*r,pink?pick([0xfaafbb,0xffd6cf,0xf4b5c9]):pick([0xfff0dd,0xfbe7e1,0xf6d7d5]),a)
 }
 flowerTrees.push(markActor(first,{x,z,w:.42*r,pink:true,bloom:pink,crown:5.45*r,height:8.1*r}))

}
function bike(x,z,c){
 const first=part.children.length
 const tire=geom('tire',()=>new T.TorusGeometry(.76,.073,4,16))
 for(let k of [-1,1]){
  draw(tire,0x384149,x+k*1.29,.79,z)
  for(let i=0;i<3;i++){
   const a=i*pi/3
   rod(x+k*1.29+.76*cos(a),.79+.76*sin(a),z,x+k*1.29-.76*cos(a),.79-.76*sin(a),z,.024,stone,4)
  }
 }
 const f=(u,v,U,W,col=c)=>rod(x+u,v,z,x+U,W,z,.073,col)
 f(-1.29,.8,-.26,.66);f(-1.29,.8,-.57,1.84);f(-.26,.66,-.62,2.18);f(-.26,.66,.91,1.82);f(-.57,1.84,.91,1.82);f(1.29,.79,.71,2.44,dark)
 box(x-.65,2.19,z,.72,.17,.45,dark)
 box(x+.71,2.45,z,.14,.14,1,dark)
 box(x+1.41,1.97,z,.69,.55,.83,roof)
 markProp(first,'自行车','metal')
}
function racks(x,z,n){
 rect(x,z+(n-1)*.81,7,n*1.64+1.6,'#b3b9b3')
 for(let k=0;k<n;k++)if(k%6!==3)bike(x+random()*.71,z+k*1.62,pick([0xf3b928,0x168fb9,0x379475]))
}

section('校园基座与道路')
const ctx=canvas(4096,4096), size=858
ctx.scale(4096/size,4096/size);ctx.translate(379,429)
ctx.fillStyle='#accd80';ctx.fillRect(-379,-429,858,858)
function rect(x,z,w,d,c,r=0){
  ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x-w/2,z-d/2,w,d,r);ctx.fill()
}
function line(p,w,c,dash=[],close=false){
  ctx.beginPath();ctx.lineJoin='round';ctx.lineCap='round';ctx.setLineDash(dash)
  p.forEach(([x,z],i)=>i?ctx.lineTo(x,z):ctx.moveTo(x,z));if(close)ctx.closePath()
  ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke();ctx.setLineDash([])
}
function ellipse(x,z,w,d,c){
  ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,z,w,d,0,0,2*pi);ctx.fill()
}
const roadEdges=[],openBends=[]
function road(p,w=12,major=false){
 if(!major)for(let i=1;i<p.length;i++){
  const [x,z]=p[i-1],[X,Z]=p[i]
  roadEdges.push({x,z,dx:X-x,dz:Z-z,half:w/2})
  openBends.push([x,z],[X,Z])
 }
  line(p,w+5,'#dfdac8');line(p,w+1.2,'#faf4df');line(p,w,major?'#899599':'#adb2af')
  if(major)line(p,.42,'#fff7d9',[5,6])
}
function walk(p,w=4){line(p,w+.65,'#99ad77');line(p,w,'#eee1c7')}
function plaza(x,z,w,d){
  rect(x,z,w,d,'#e4decc',2)
  for(let i=-w/2;i<w/2;i+=5)rect(x+i,z,.14,d,'#c4bfae')
  for(let i=-d/2;i<d/2;i+=5)rect(x,z+i,w,.14,'#c4bfae')
}
for(let i=0;i<3000;i++)ellipse(random()*858-379,random()*858-429,random()*14+2,random()*10+2,pick(['#f7e89018','#639f5518','#80b65319']))
for(let i=0;i<28;i++) rect(40,283+i*4,746,4,i%2?'#bed98266':'#d3dd8033')
road([[-349,-404],[449,-404],[449,404],[-349,404],[-349,-404]],25,true)
for(let z of [-404,404])road([[-380,z],[480,z]],25,true)
for(let x of [-349,449])road([[x,-429],[x,429]],25,true)
road([[-310,-363],[404,-363],[404,263],[388,278],[183,278],[150,306],[-297,306],[-310,294],[-310,-363]])
road([[-310,-164],[382,-164]],11)
road([[-349,16],[-127,16],[-104,-3],[135,-3],[162,16],[449,16]],13)
road([[-214,-363],[-214,-164]],9)
road([[83,-363],[83,-164]],9)
road([[-113,-164],[-113,127],[-60,174],[-60,306]],11)
road([[98,-164],[98,-54],[145,-27],[162,16],[162,81],[57,162],[57,306]],11)
road([[-310,173],[-135,173],[-108,197],[-60,197]],9)
road([[208,-363],[208,-162],[249,-79],[249,16],[250,148],[181,221],[181,278]],10)
road([[334,16],[334,187],[362,278]],9)
road([[57,275],[163,275],[249,184],[334,184]],8)
road([[-60,174],[-60,135],[57,135],[57,162]],14)
road([[-60,306],[-60,361],[-45,379],[-45,404]],12)
road([[57,306],[42,326],[42,359],[43,379],[43,404]],12)
plaza(0,96,165,58);plaza(0,372,53.12,38.51);plaza(0,222,37,85)
walk([[0,122],[0,368]],12)
for(let k of [-1,1]){
  walk([[k*40,135],[k*40,306]],4)
  walk([[k*21,303],[k*21,367]],4)
  walk([[k*55,199],[k*40,210],[0,210]],5)
  walk([[k*54,250],[k*40,241],[0,241]],5)
  for(let j=0;j<4;j++)rect(k*(28+j*3),225,2.7,138,j%2?'#97bb61':'#adcb6e')
}
for(let j=0;j<9;j++){
  rect(-16+j*4,135,2.25,12,'#fff9e6')
  rect(-16+j*4,306,2.25,10,'#fff9e6')
  for(let x of [-310,404])rect(x,7+j*2.4,10,1.4,'#fff9e6')
}
for(let p of [[[-310,103],[-116,103]],[[85,-286],[-212,-286]],[[83,-232],[-215,-232]],[[100,-87],[211,-87]],[[244,91],[335,91]],[[248,144],[335,144]],[[-312,-31],[-122,-31]],[[57,243],[178,243]]])walk(p,5)
for(let x of [-349,449])for(let i=0;i<2;i++)line([[x-10+i*20,-390],[x-10+i*20,390]],.4,'#f8f8ea')
for(let z of [404,-404])for(let i=0;i<2;i++)line([[-333,z-10+i*20],[433,z-10+i*20]],.4,'#f8f8ea')

// Athletics oval, football pitch and courts
section('北区球场',185,-287,3,130,'运动休闲','北食堂和田径场之间的网球、羽毛球和排球场。',null,.17,1.04)
function netCourt(x,z,w,d,kind){
 const hi=kind===0?2.03:kind===1?2.86:3.47
 rect(x,z,w+4,d+6,'#5d927b',1)
 rect(x,z,w,d,['#4880a2','#619bb0','#538ea3'][kind])
 outline(x,z,w,d);outline(x,z,w*.78,d)
 outline(x,z,w,d*(kind===0?.53:kind===1?.76:.31))
 if(kind<2)rect(x,z,.27,d*(kind===0?.53:1),'#fffde8')
 const first=part.children.length
 for(let k of [-1,1])cy(x+k*(w/2+.64),hi/2,z,.14,hi,0xf2ede2)
 box(x,hi,z,w+1.49,.115,.11,white)
 for(let i=1;i<8;i++)box(x,hi-i*.215,z,w+1.2,.035,.04,0x334b4b)
 for(let i=0;i<=w*2;i++)box(x+(i/2-w/2)*1.05,hi-.75,z,.037,1.55,.04,0x344b49)
 markProp(first,['网球网','羽毛球网','排球网'][kind],'metal')
}
netCourt(191,-318,17,36,0)
netCourt(225,-330,13,22,1)
netCourt(225,-300,13,22,1)
netCourt(191,-271,16,31,2)
for(let x of [184,198,221,229])for(let z of [-346,-287])if(avenueClearance(x,z)>3){
 cy(x,5.44,z,.14,10.88,roof)
 box(x,10.91,z,2.33,.82,.38,cream)
}
section('东侧田径场',308,-227,7,290,'运动休闲','跑道围绕足球场，西侧设看台，南侧连接篮球场。','田径场',-.45,.91)
function ring(x,y,r,w=0.4,c='#fff8e1'){
  ctx.beginPath();ctx.arc(x,y,r,0,pi*2);ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()
}
function outline(x,y,w,h,c='#fff8e1',weight=.45){
  ctx.strokeStyle=c;ctx.lineWidth=weight;ctx.strokeRect(x-w/2,y-h/2,w,h)
}
const fx=311,fz=-228
rect(fx,fz,154,249,'#e7dabb',76);rect(fx,fz,149,244,'#cb624e',74.5)
for(let i=0;i<9;i++){
  let r=73-i*2.48
  ctx.beginPath();ctx.roundRect(fx-r,fz-47.5-r,r*2,95+r*2,r);ctx.strokeStyle='#ffe8c5';ctx.lineWidth=.42;ctx.stroke()
}
rect(fx,fz,105,200,'#de9776',52)
rect(fx,fz,102,150,'#619d57')
for(let j=0;j<12;j++)rect(fx,fz-68.75+j*12.5,101,12.5,j%2?'#68ac62':'#75b86b')
outline(fx,fz,92,139);rect(fx,fz,92,.48,'#fffde8');ring(fx,fz,12);ellipse(fx,fz,.6,.6,'#ffffff')
for(let k of [-1,1]){
  outline(fx,fz+59*k,49,21);outline(fx,fz+65.75*k,23,7.5)
  ctx.beginPath();ctx.arc(fx,fz+55*k,11,(k>0?1.2:.2)*pi,(k>0?1.8:.8)*pi);ctx.stroke()
  const goalStart=part.children.length
  for(let i of [-1,1])box(fx+i*5,1.8,fz+69.5*k,.38,3.6,.38,white)
  box(fx,3.6,fz+69.5*k,10.5,.35,.38,white)
  const zGoal=fz+69.5*k
  for(let i=-1;i<=1;i+=2){
   rod(fx+i*5,3.6,zGoal,fx+i*5,3.39,zGoal+2.95*k,.12,white)
   rod(fx+i*5,3.39,zGoal+2.95*k,fx+i*5,.14,zGoal+3.63*k,.102,white)
  }
  for(let i=0;i<=16;i++){
   let x=fx-5+i*.625
   rod(x,3.54,zGoal,x,3.39,zGoal+2.95*k,.029,white,4)
   rod(x,3.39,zGoal+2.95*k,x,.14,zGoal+3.63*k,.029,white,4)
  }
  for(let i=0;i<=6;i++)box(fx,.14+i*.54,zGoal+(3.63-i*.113)*k,10,.055,.056,white)

  markProp(goalStart,'足球门','metal')
  for(let j=0;j<9;j++)rect(fx+k*63,fz+37-2*j,20,.4,'#fff7e6')
  for(let j of [-1,1]){
    const lightStart=part.children.length
    let a=fx+k*78,b=fz+82*j
    cy(a,13,b,.65,26,stone,.65)
    box(a,26,b,9,3,1,dark)
    for(let i=-2;i<=2;i++)box(a+i*1.67,26,b-j*.62,1.37,2,.25,white)
    cy(a,23.61,b,2.13,.22,roof,1,14)
    for(let i=0;i<11;i++)box(a+.57,2.26+i*1.71,b,.36,.095,.96,stone)
    markProp(lightStart,'球场灯塔','metal')
  }
}
// Reference 087, 089 and 095. The press box, seats and roof move with one structure.
function buildGrandstand(){
 const body=part.structure={x:229,z:fz,w:8.85,d:49.5,a:0,low:0,top:3.48,height:19,boxes:[],ranges:[],floors:3,name:'田径场看台'}
 solids.push(body)
 const steel=0xc2c1b7,cement=0x9c9896,edge=0x676f72
 box(229,1.74,fz,17.7,3.48,99,cement)
 box(229,3.48,fz,18,.28,99.3,stone)
 box(222.5,6,fz,5,5,39.7,0xeae4d8)
 box(225,8.53,fz,10,.29,40,edge)
 ink('至 精 至 诚          惟 是 惟 新',225.04,6.37,fz,29,2.42,'#243048',pi/2)
 crest(225.09,6.37,fz,1.46,pi/2)
 for(const side of [-1,1]){
  const z=t=>fz+side*t
  box(238,1.73,z(19.45),.19,3.43,3.7,0x2a3236)
  box(237.91,3.68,z(34.8),.2,.28,28,0x60605d)
  for(let j=0;j<=14;j++)box(238,4.33,z(21+j*2),.095,1.39,.095,steel)
  for(let i=0;i<3;i++)box(238,3.85+i*.49,z(35),.09,.09,28,steel)
  for(let j=0;j<9;j++){
   const x=236.32-j*1.72,y=4.09+j*.574
   box(x,(3.58+y)/2,z(35.2),1.76,y-3.58,28.2,0xb3ada6)
   for(let i=0;i<21;i++){
    if(i===8||i===9||i===17)continue
    const v=z(22.2+i*1.27)
    const c=i<17?(side>0?0x3277a1:0x4076a5):0xd4ccc6
    box(x,y+.19,v,.97,.32,1.09,c)
    box(x-.51,y+.43,v,.16,.62,1.09,c,0,0,.13)
   }
  }
  for(let j=0;j<11;j++){
   const h=(j+1)*.327
   box(239.52,h/2,z(5.1+j*.955),3.42,h,.97,cement)
  }
  for(let j=0;j<3;j++)rod(241, .61+j*.5,z(4.8),241,4.01+j*.5,z(15.15),.056,steel)
  for(let j of [0,5,10])box(241.03,1+j*.327,z(5.1+j*.955),.1,1.54,.11,steel)
  box(229,6.21,z(49.38),18.2,.43,.53,edge,0,0,-.31)
 }
 for(let i=-2;i<=2;i++){
  const z=fz+16*i
  const canopy=[]
  for(let q=0;q<4;q++){
   const coords=(t,d)=>{
    const u=t*2-1, a=q*pi/2
    return [231+d*9.96*(cos(a)-u*sin(a)),16.86+3.73*(1-d)**1.71+.26*d**3*u*u,z+d*8*(sin(a)+u*cos(a))]
   }
   for(let j=0;j<8;j++)for(let k=0;k<6;k++){
    const A=coords(j/8,k/6),B=coords((j+1)/8,k/6),C=coords(j/8,(k+1)/6),D=coords((j+1)/8,(k+1)/6)
    if(k)canopy.push(...A,...B,...C,...C,...B,...A)
    canopy.push(...C,...B,...D,...D,...B,...C)
    if(j===0)rod(...A,...C,.052,0xe4e4d8,4)
   }
  }
  meshSurface(canopy,0xfffdf5)
  cy(231,20.64,z,.085,.78,white)
  for(let k of [-1,1]){
   rod(224,23.64,z+8*k,231,20.72,z,.053,white)
   for(let v of [15.88,16.89])box(231+9.97*k,v,z,.15,.16,16,steel)
  }
  box(224,22.78,z,.14,.12,16.15,steel)
 }
 for(let j=0;j<6;j++){
  const z=fz-40+j*16
  cy(224,13.68,z,.223,20.64,white,.73,10)
  for(let y of [15.8,16.96])box(231,y,z,20,.16,.14,steel)
  for(let l=0;l<14;l++)rod(221+l*1.43,15.83+l%2*1.1,z,222.43+l*1.43,16.93-l%2*1.1,z,.064,steel,4)
  rod(224,23.64,z,241,17.13,z,.053,white)
  rod(224,13.29,z,228,15.82,z,.121,white)
 }
 part.structure=null
}
buildGrandstand()
section('篮球场',323,-53,4,184,'运动休闲','位于田径场南边，靠近东门。',null,.1,1.1)
rect(324,-56,138,90,'#718f9d',3)
for(let i=0;i<5;i++)for(let k=0;k<2;k++){
  let x=268+27*i,z=-76+k*41
  rect(x,z,24,38,'#659dc0');rect(x,z,20,34,'#4886ae');outline(x,z,20,34)
  rect(x,z,20,.34,'#ffffff');ring(x,z,3.4)
  for(let j of [-1,1]){
    const hoopStart=part.children.length
    rect(x,z+j*13.5,6.2,7,'#d68866');outline(x,z+j*13.5,6.2,7)
    ring(x,z+j*10,3.1);box(x,2,z+j*18,.37,4,.37,white);box(x,4,z+j*16.6,2.5,1.45,.24,white)
    draw(geom('basketRing',()=>new T.TorusGeometry(.59,.071,5,16)),0xe66029,x,3.62,z+j*15.78,1,1,1,0,pi/2)
    box(x,3.68,z+j*17.35,.19,.25,1.48,roof)
    box(x,4.16,z+j*16.45,1.18,.69,.05,0xe66029)
    box(x,4.16,z+j*16.41,1,.55,.055,white)
    for(let t=0;t<8;t++){
     const angle=t*pi/4
     rod(x+.56*cos(angle),3.61,z+j*15.78+.56*sin(angle),x+.36*cos(angle+.45),2.93,z+j*15.78+.36*sin(angle+.45),.023,white,4)
    }
    markProp(hoopStart,'篮球架','metal')
  }
}
for(let i=0;i<=14;i++)for(let j of [-1,1])box(256+i*9.72,2.1,-56+j*45,.27,4.2,.27,roof)
for(let j of [-1,1])box(324,4.2,-56+j*45,136,.22,.22,roof)
// Pond beside the library
section('一鉴塘',109,36,4,126,'运动休闲','图书馆东侧的人工湖，南岸有文化石与亲水木平台。题字和石形参考校友返校照片。','一鉴塘',.32,.72)
let pond=new T.Shape()
pond.moveTo(82,40);pond.bezierCurveTo(67,70,112,77,130,54);pond.bezierCurveTo(151,28,115,-8,96,7);pond.bezierCurveTo(79,15,89,24,82,40)
const pondPts=pond.getPoints(42).map(p=>[p.x,p.y])
line(pondPts,10,'#7aa567',[],true);line(pondPts,5,'#f2e5c7',[],true)
ctx.beginPath();pondPts.forEach(([x,z])=>ctx.lineTo(x,z));ctx.closePath()
const water=ctx.createLinearGradient(80,10,125,61)
water.addColorStop(0,'#358889');water.addColorStop(.65,'#60bcb8');water.addColorStop(1,'#99d5cc');ctx.fillStyle=water;ctx.fill()
ctx.save();ctx.clip()
for(let j=0;j<240;j++)rect(79+random()*70,random()*72,random()*5,.26,'#defcf88c')
ctx.restore()
for(let i=0;i<18;i++){
 const u=124+i*.66,v=54-i*1.38
 box(u,.136,v,6,.27,1.46,[0x966b4a,0x936748,0x875e40][i%3],-.446)
}
const pondReady=makePondWalk()
campusGardens()
// 两块草坪分别建模，留出西南小草坪的完整草面。
function grass(x,z,w,d){
 rect(x,z,w+5,d+5,'#e6dfca',5)
 const g=ctx.createLinearGradient(x-w/2,z-d/2,x+w/2,z+d/2)
 g.addColorStop(0,'#74aa51');g.addColorStop(.43,'#9dca58');g.addColorStop(1,'#91bd53')
 rect(x,z,w,d,g,4)
 ctx.save();ctx.clip()
 for(let i=0;i<d;i+=8)rect(x,z-d/2+i,w,4,'#f9e77424')
 for(let i=0;i<6500;i++){
   rect(x+(random()-.5)*w,z+(random()-.5)*d,random()*1.2,.34,pick(['#39622f30','#faf59c47']))
 }
 ctx.restore()
}
section('大草坪',285,306,6,246,'运动休闲','活动中心东侧的大草坪。圆形步道和白色帐篷参考学校风光相册。','大草坪',.21,.82)
grass(287,326,218,84)
rect(292,285,201,19,'#90bd52',3)
ctx.beginPath();ctx.ellipse(290,318,62,38,0,0,pi*2);ctx.strokeStyle='#e1d6b9';ctx.lineWidth=3.2;ctx.stroke()
for(let k of [-1,1]){
 walk([[290+k*62,318],[290+k*107,318]],3)
 walk([[290+k*40,347],[290+k*58,368]],2.8)
}
walk([[290,280],[290,274]],3)
ctx.save()
ctx.translate(290,318);ctx.font='bold 12px KaiTi';ctx.textAlign='center';ctx.fillStyle='#c5c04a';ctx.fillText('大 医 精 诚',0,4)
ctx.restore()
for(let [x,z] of [[217,345],[236,294]]){
 const first=part.children.length,verts=[]
 for(let i=0;i<4;i++){
  let a=i*pi/2,px=x+cos(a)*10,pz=z+sin(a)*10
  for(let j=1;j<=12;j++){
   const point=t=>[px+(x+cos(a+pi/2)*10-px)*t,1+4*sin(t*pi),pz+(z+sin(a+pi/2)*10-pz)*t]
   verts.push(x,10,z,...point(j/12),...point((j-1)/12))
  }
  rod(px,0,pz,px,1,pz,.15,dark)
 }
 meshSurface(verts,white);cy(x,5,z,.2,10,stone)
 const tent=markProp(first,'草坪帐篷','metal')
 tent.collider={x,z,w:5,d:5,a:0,height:10,owner:tent}
 seat(x,z-3)
}
const communitySign=part.children.length
for(let k of [-1,1])box(203+k*10,5,301,.75,10,.8,0xbc3332)
box(203,10,301,21,.85,.85,0xbc3332)
box(203,1.2,301,21,.8,.8,0xbc3332)
sign('“一站式” 岐黄社区',197.45,9.02,301.51,9.81,1.33,'#fffdf3','#ac2334')
sign('大学生劳动教育基地',208.46,2.19,301.53,9.47,1.31,'#fffdf3','#ac2334')
const communityBoard=markProp(communitySign,'社区标牌','metal')
communityBoard.collider={x:203,z:301,w:10,d:.65,a:0,height:10,owner:communityBoard}
section('小草坪',-184,344,9,192,'校园地标','从龙子湖路面向南门，左手边就是小草坪。白色字母和红心立在草坪南侧，北侧隔路是公共教学楼 B 区。','小草坪',-.22,.75)
grass(-182,345,185,48)
walk([[-279,315],[-279,372],[-78,372],[-78,315]],3.6)
for(let k of [-1,1]){
 let x=-182+98*k
 for(let j=0;j<3;j++){
  blossom(x+k*6,328+j*16,.95)
  seat(x,329+j*16,-k*pi/2)
 }
}
for(let j=0;j<6;j++)lantern(-268+j*35,368.5,j%2?1:-1)
for(let j=0;j<4;j++)seat(-253+j*46,321)

// Freestanding letters. Profiles face south towards Longzihu Road.
function lawnLetter(index,profile,cutout){
 const first=part.children.length,px=-218+index*12
 box(px,.55,355,12.02,1.1,4.1,0xf6f1e2)
 const shape=new T.Shape()
 function trace(path,pts){
  pts.forEach(([a,b],i)=>i?path.lineTo(a,b):path.moveTo(a,b));path.closePath()
 }
 if(profile)trace(shape,profile)
 else{
  shape.moveTo(0,0)
  shape.bezierCurveTo(-1.8,2.1,-5.6,4.5,-5.6,7.3)
  shape.bezierCurveTo(-5.6,10.7,-2,11.6,0,8.6)
  shape.bezierCurveTo(2,11.6,5.6,10.7,5.6,7.3)
  shape.bezierCurveTo(5.6,4.5,1.8,2.1,0,0)
 }
 if(cutout){let h=new T.Path();trace(h,cutout);shape.holes.push(h)}
 const mesh=new T.ExtrudeGeometry(shape,{depth:1.56,bevelThickness:.16,bevelSize:.14,bevelSegments:2,curveSegments:9})
 draw(mesh,index===1?0xe53137:0xfffdf3,px,1.12,354.22)
 const letter=markProp(first,'草坪纪念字')
 letter.collider={x:px,z:355,w:6,d:2.16,a:0,height:11,owner:letter}
}
lawnLetter(0,[[-1.4,0],[-1.4,10],[1.4,10],[1.4,0]])
lawnLetter(1)
lawnLetter(2,[[-5,0],[-1.61,10],[1.61,10],[5,0],[2.24,0],[1.56,2.28],[-1.56,2.28],[-2.24,0]],[[-1.16,4.12],[1.16,4.12],[0,7.9]])
lawnLetter(3,[[-4.35,0],[-4.35,10],[-1.9,10],[-1.9,6.32],[1.9,6.32],[1.9,10],[4.35,10],[4.35,0],[1.9,0],[1.9,4.12],[-1.9,4.12],[-1.9,0]])
const arcPoints=(r,cy,start,end,n)=>Array.from({length:n+1},(_,i)=>[r*cos(start+(end-start)*i/n),cy+r*sin(start+(end-start)*i/n)])
lawnLetter(4,[[-4.4,10],...arcPoints(4.4,4.4,pi,2*pi,16),[4.4,10],[2,10],...arcPoints(2,4.4,0,-pi,16),[-2,10]])
lawnLetter(5,[...arcPoints(5,5,.66,2*pi-.66,28),...arcPoints(2.68,5,2*pi-.66,.66,28)])
lawnLetter(6,[[-5,0],[-5,10],[-1.95,10],[0,4.34],[1.95,10],[5,10],[5,0],[2.71,0],[2.71,6.43],[.77,.9],[-.77,.9],[-2.71,6.43],[-2.71,0]])
for(let [x,z] of [[-236,343],[-120,337],[-153,351],[-228,361],[-112,361]]){
 student(x,z,random()*pi,0x2c648e);student(x+2.7,z+.5,-.56,0xeb9e56)
}
for(let x of [-265,-106]){
 bed(x,361,14,3,0xc64d49)
 bed(x,357,11,3,0xeabb55)
}

// Facades have recessed panes, floor bands, pilasters and parapets.
const panes=new Map()
function facade(count,n,type){
  const key=[count,n,type].join(',')
  if(panes.has(key))return panes.get(key)
  const a=canvas(count*64,n*56)
  function fill(x,y,w,h,c){a.fillStyle=c;a.fillRect(x,y,w,h)}
  const glass=type==='glass',dorm=type==='dorm'
  for(let j=0;j<n;j++)for(let i=0;i<count;i++){
    const x=i*64,y=j*56
    fill(x,y,64,56,glass?'#284451':dorm?'#f2e0c6':'#ece8db')
    let u=glass?2:dorm?9:5,v=glass?2:6
    fill(x+u-2,y+v-2,68-u*2,glass?56:39,'#374f5b')
    for(let k=0;k<3;k++){
      let step=(64-2*u)/3
      fill(x+u+k*step,y+v,step-1.6,glass?50:34,pick(glass?['#3f7083','#43768b','#558292','#4f7a90']:['#6996a4','#7ca8b6','#568299','#89adba','#608896']))
      fill(x+u+k*step,y+v,step-1.6,9,'#1c354652')
      fill(x+u+k*step,y+v+10,step-1.6,1.7,'#c9dde3')
    }
    if(!glass){
      fill(x,y+43,64,3,'#c3bbaa');fill(x,y+46,64,3,'#fff8e7')
      if(dorm){fill(x+4,y+29,56,3,'#fdf7dc');for(let l=0;l<10;l++)fill(x+4+l*6,y+30,1,13,'#ede7ce')}
    }
  }
  let mat=texture(a);panes.set(key,mat);return mat
}
function block(x,z,w,d,n=5,type='stone',entry=false){
  const body=part.structure={x,z,w:w/2+1,d:d/2+1,a:0,height:n*5.05+6,top:n*5.05+3.05,low:0,boxes:[],ranges:[],floors:n,name:part.name}
  solids.push(body)
  let H=n*5.05+1.6, c=type==='dorm'?0xece5d7:type==='glass'?dark:cream
  rect(x,z,w+9,d+9,'#d8d6bf',3)
  for(let i=5;i>0;i--)rect(x,z,w+i*2,d+i*2,'#303c3420',i*.7)
  box(x,H/2,z,w,H,d,c)
  box(x,.88,z,w+1,1.76,d+1,roof)
  for(let j=0;j<4;j++){
    let a=j*pi/2, s=sin(a),t=cos(a),len=j%2?d:w, dep=j%2?w:d
    const point=(u,f)=>[x+s*(dep/2+f)+t*u,z+t*(dep/2+f)-s*u]
    let [x1,z1]=point(0,.055),count=Math.max(1,Math.round((len-2)/6))
    draw(plane,facade(count,n,type),x1,(H+1.55)/2,z1,len-2,H-1.55,1,a).castShadow=false
    const every=type==='dorm'?2:3
    for(let i=0;i<=count;i+=every){
      const [X,Z]=point((len-2)*(i/count-.5),.28)
      box(X,H/2,Z,type==='dorm'?1.28:.86,H,.64,type==='glass'?roof:type==='dorm'?0xe3dbcb:white,a)
    }
    if(type==='dorm'||type==='glass')for(let l=1;l<n;l++){
      let [X,Z]=point(0,.47)
      box(X,1.52+l*5.05,Z,len,.47,1.18,type==='glass'?dark:cream,a)
    }
  }
  box(x,H+.48,z,w+2.1,1,d+2.1,roof)
  box(x,H+1.06,z,w+.8,.35,d+.8,stone)
  box(x,H+1.29,z,w-2,.32,d-2,0x889597)
  if(w>31&&d>14){
    box(x-w*.29,H+2.5,z,8,2.3,7,stone);box(x-w*.29,H+3.8,z,8.5,.44,7.5,roof)
    for(let i=0;i<3;i++)box(x+w*.24+i*3.2,H+1.85,z,2.4,.85,4,0xb8c2bf)
  }
  if(type==='dorm'){
    for(let k of [-1,1]){
      box(x+k*(w/2-3),H/2,z+d/2+.3,5.6,H,1.13,cream)
      for(let j=0;j<n;j++)box(x+k*(w/2-3),j*5.05+4,z+d/2+.95,2.27,3.18,.32,blue)
    }
    for(let i=-Math.floor(w/15);i<=Math.floor(w/15);i++)for(let j=0;j<n;j++){
      box(x+i*6.6,2.68+j*5.05,z-d/2-1.03,2.36,1.23,1.24,stone)
      box(x+i*6.6,2.68+j*5.05,z-d/2-1.68,1.98,.88,.09,0x677b7b)
    }
  }
  if(entry){
    let b=z+d/2
    box(x,4.7,b+.75,13,9.4,1.3,blue)
    for(let a of [-6,6])box(x+a,4.9,b+2,1.1,9.8,4,white)
    for(let a of [-3,0,3])box(x+a,4.4,b+1.52,.24,8.8,.26,white)
    box(x,9.7,b+2,15,.75,6,dark)
    for(let i=0;i<3;i++)box(x,.36+i*.45,b+5-i,16,.7,2,stone)
    // Signs and foyer details sit just outside the wall, including on angled blocks.
    const label=part.name.replace(/ /g,'')
    if(!['西门','东门'].includes(label)){
     const span=Math.max(9,Math.min(20,label.length*1.76+.8))
     box(x,10.9,b+4.76,span+.45,2.3,.29,0x223d46)
     sign(label,x,10.9,b+4.94,span,2.08,'#ffefc7','#244a4b')
    }
    for(let k of [-1,1]){
     const u=x+k*1.5
     box(u,5,b+1.56,2.7,6.95,.17,0x477183)
     for(let q of [-1,1])box(u+q*1.34,5,b+1.71,.11,7.02,.11,stone)
     box(u,8.41,b+1.71,2.76,.15,.13,stone)
     box(u,4.2,b+1.68,2.65,.24,.06,0xe0d8b3)
     box(x+k*.46,4.23,b+1.98,.115,1.65,.12,0xe8cc92)
     for(let t of [-1,1])box(x+k*.46,4.23+t*.7,b+1.82,.105,.09,.34,0xe8cc92)
     rod(x+k*7,1.51,b+6,x+k*7,2.89,b+2.52,.085,dark)
     for(let t of [0,1])box(x+k*7,.82+t*.72,b+6-t*3.48,.135,1.5,.135,dark)
     box(x+k*4.5,9.16,b+3.72,1.17,.25,.66,0xffefb2)
    }
  }
}
function courtyard(x,z,w,d,n=5){
  block(x,z-d/2+9,w,18,n)
  for(let k of [-1,1])block(x+k*(w/2-9),z,18,d-18,n-1)
  block(x,z+d/2-10,w,20,n,'stone',true)
  walk([[x-w/2+12,z],[x+w/2-12,z]],3)
  ellipse(x,z,6,6,'#709849')
}
section('图书馆',0,-11,61,250,'校园地标','中轴线上的主楼。朝南的玻璃立面正对广场，东侧是水景，北侧是药园。','图书馆',.24,.40)
plaza(0,-9,150,148)
block(0,-68,122,24,7)
block(0,-30,88,15,5,'glass')
for(let k of [-1,1]){
  block(k*51,-9,26,105,9,'glass')
  box(k*51,48.2,-9,30,1.5,109,roof)
  for(let i=-5;i<=5;i++) box(k*51+i*2.37,49,-9,.28,.26,105,0x9aa7ac)
  for(let i=-3;i<=3;i++){
    box(k*64.8,24,-10+i*13,1.8,48,2,cream)
    box(k*37.8,24,-10+i*13,1.4,48,1.5,stone)
  }
}
block(0,34,129,30,10,'glass')
const libMain=part.structure
// The 2026 alumni photograph shows five narrow vertical slots on each
// stepped return, a recessed curtain wall and raised end caps.
function libraryCurtain(){
 const a=canvas(1536,896)
 for(let i=0;i<32;i++)for(let j=0;j<6;j++){
  const x=i*48,y=j*149
  const u=(sin(27*i+9*j)+1)/2
  const g=a.createLinearGradient(x,y,x+14,y+149)
  g.addColorStop(0,'#314a5d');g.addColorStop(.11,'#51798d')
  g.addColorStop(.52,u>.68?'#6899b0':'#578ca3');g.addColorStop(1,'#44677f')
  a.fillStyle=g;a.fillRect(x,y,48,149)
  a.fillStyle='#243c50';a.fillRect(x,y,48,22)
  for(let t of [24,55,118])a.fillRect(x,y+t,48,2.7)
  a.fillStyle='#193343';a.fillRect(x,y,2.91,149)
  a.fillStyle='#e0ebed63';a.fillRect(x+3,y+26,1.22,123)
  if(u>.86){a.fillStyle='#c9d9db55';a.fillRect(x+3,y+58,44,35)}
 }
 const m=texture(a);panes.set('library-shaft',m)
 const panel=draw(plane,m,0,34.59,50.02,63.54,37.92)
 panel.castShadow=false
}
libraryCurtain()
for(let k of [-1,1]){
  box(k*48.25,28.9,38,32.49,57.8,25.6,0x394455)
  box(k*56.97,30.14,39,16.02,60.28,36.7,white)
  for(let i=0;i<6;i++)box(k*(20+7*i),5.2,55,2,10.4,2.3,white)
  box(k*57.24,60.31,39,17.57,.76,37.77,0x303f4e)
  box(k*57.24,60.77,39,15.78,.18,36.36,0x89989e)
}
box(0,7.75,53.9,129.5,15.5,9.5,0xf4ede3)
box(0,15.6,53.9,100,.5,10,navyLib())
function navyLib(){return 0x364857}
for(let k of [-1,1]){
 for(let i=0;i<6;i++){
  const x=k*(27.74+i*4.22)
  box(x,7.77,58.74,1.76,10.86,.21,0x46535b)
  box(x+k*.72,7.77,58.98,.26,10.9,.59,0xece3d7)
 }
 for(let j=0;j<5;j++){
  const x=k*(32.53+j*3.737),front=52.21+j*1.135,top=55.1+j*1.09
  box(x,(top+15.53)*.5,45.85,3.82,top-15.53,(front-45.85)*2,0x476275)
  box(x-k*.68,(top+15.53)*.5,front+.15,2.46,top-15.53,1.66,0xf8f3ea)
  for(let i=0;i<14;i++)box(x+1.15*k,16.75+2.92*i,front+.19,1.43,i%2?.137:.57,.41,0x314356)
  box(x,top+.19,38.44,3.95,.71,(front-36.94)*2,0x2a3d46)
  box(x,top+.63,38.44,3.9,.16,(front-37.48)*2,0x849296)
 }
 for(let i=0;i<21;i++)box(k*57.12,16.94+i*2.13,57.389,15.55,.034,.046,0xdcd7cd).fineDetail=true
 for(let i=-2;i<=2;i++)box(k*57.05+2.78*i,37.62,57.387,.036,44.48,.04,0xe4ded4).fineDetail=true
 box(k*20.84,31.67,51.32,6.12,31.66,4,0xf3ecdf)
 box(k*20.84,47.73,51.32,6.7,.38,4.48,navyLib())
}
box(0,8.22,58.85,40,9.81,.57,0x223542)
for(let j=-7;j<=7;j++){
 box(j*2.62,8,59.32,.18,8.41,.38,0x252f3a)
 if(j%3===0){
  box(j*2.62,8,59.56,.093,1.42,.15,0xcab78f)
  box(j*2.62,10.6,59.41,2.33,.125,.081,0xfff8df)
 }
}
for(let j of [-19,-6.7,6.7,19]){
 box(j,8.53,60.8,1.82,8.91,5.17,white)
 box(j,12.97,60.93,1.94,.51,5.31,navyLib())
}
for(let j of [-1,0,1]){
 const y=j===0?12.29:11.5
 box(12.37*j,y,60.64,12.82,.61,6.04,0x354351)
 box(12.37*j,y-.45,62.22,12.77,.23,3.01,0x919797)
 for(let i of [-1,1])box(12.37*j+i*3.82,y-.59,61.44,1.03,.12,1.55,0xfff6de)
}
ink('图 书 馆',0,14.2,59.13,11.8,3.41)
sign('开卷有益　博览群书',0,10.32,59.68,11.51,1.06,'#e3724f','#182b33')
for(let j=0;j<18;j++){
 const z=76.24-j*.95,y=.3+j*.25
 box(0,y/2,z,42,y,.95,0xb6b6b0).fineDetail=true
 box(0,y-.027,z+.428,42,.064,.09,0xe3e2da).fineDetail=true
 libMain.boxes.push({x:0,z,w:21,d:.476,top:y,low:0,a:0,stair:true,owner:libMain})
 for(let i=-5;i<=5;i++)box(i*3.73,y+.002,z,.023,.009,.93,0x827d75).fineDetail=true
}
for(let k of [-1,1]){
 for(let x of [8,21])box(x*k,2.7,67.5,1,1.1,17.95,cream,0,.25)
 for(let j=0;j<4;j++){
  box(k*39,.53+j*.49,74-j*3.18,35,1.1+j*.98,3.29,stone)
  bed(k*39,74-j*3.18,34,2.72,[0x79a744,0xc34532,0xabcb51,0x9f3648][j],1+j*.98)
 }
}
libMain.porch={x:0,z:69.34,nx:0,nz:1,stairs:true}
crest(0,45.65,51.8,4.24)
box(0,54,34,74,1.3,35,roof)
for(let i=-3;i<=3;i++){
 let x=i*8.36
 ink('安徽中医药大学'[i+3],x,58.14,49.59,7.89,7.86,'#243248')
 for(let j of [-2,2])rod(x+j,54,48.9,x+j,60.3,48.9,.09,roof)
}
for(let i=-14;i<=14;i++)box(i*2.37,54.8,34,1.69,.35,31,0x89999c)
for(let j=-16;j<=16;j++){
 const x=j*1.986
 box(x,34.56,50.117,.112,37.25,.29,0x263844).fineDetail=true
 for(let i=0;i<6;i++){
  if(j===16||Math.abs(Math.abs(x+1)-20.84)<4.21)continue
  const y=17.86+i*6.31
  if((i*31+j*17+300)%12===0){
   box(x+.99,y+1.51,50.57,1.82,2.33,.12,0x77a2b3,0,-.35)
   box(x+.99,y+.41,50.99,1.84,.137,.15,0x283846)
  }
 }
}
for(let i=0;i<7;i++){
 const y=15.58+i*6.31
 box(0,y,50.136,63.62,.71,.24,0x253d50).fineDetail=true
 if(i<6)box(0,y+3.24,50.19,63.61,.115,.18,0x223746).fineDetail=true
}
box(0,53.25,50.76,48,1.17,3.8,0x283d49)
const wing=campusEnvelope()
const courts=[]
function quad(x,z,w,d,n,title,tower='',style='college'){
 // Set the ends between the two main ranges, leaving the courtyard physically open.
 const depth=Math.min(19,d*.24),end=Math.min(17,w*.245)
 wing(x,z-d/2+depth/2,w,depth,n,{title,style,core:true})
 const zhi=title==='中西医结合学院'
 for(const k of [-1,1])wing(x+k*(w-end)/2,z,end,d-2*depth,n-(style==='gallery'?1:0),{style:zhi&&k===-1?'zhiCore':'gallery',rhythm:k+1,tallStair:style==='gallery'&&k===1})
 wing(x,z+d/2-depth/2,w,depth,n,{style,entry:0,title,tower,core:true,entranceX:title==='中西医结合学院'?-11:0})
 const dx=(w-2*end)*.5-1,dz=(d-2*depth)*.5-1
 rect(x,z,dx*2,dz*2,'#d6ccbc')
 walk([[x-dx,z],[x+dx,z]],3)
 walk([[x,z-dz],[x,z+dz]],3)
 for(let k of [-1,1])for(let t of [-1,1]){
  rect(x+dx*k*.51,z+dz*t*.51,dx-2.64,dz-2.64,'#779657',1)
  courts.push([x+dx*k*.51,z+dz*t*.51,dx-2.64,dz-2.64])
 }
}
section('公共教学楼 A 区',-217,97,33,225,'教学科研','至诚楼 A 区。中部教学翼横贯两侧连廊，划分出两处内院。','公共教学楼',.38,.72)
quad(-217,96,155,116,5,'公共教学楼 A 区','至诚楼','gallery')
wing(-217,94,120,17,4,{style:'gallery'})
section('公共教学楼 B 区',-169,240,32,180,'教学科研','至诚楼 B 区。长条南翼望向小草坪，折向东侧的教室围合小庭院。',null,.3,.69)
wing(-172,275,127,25,4,{style:'gallery',entry:0,title:'公共教学楼 B 区',tower:'至诚楼',core:true})
wing(-123,231,26,62,4,{style:'gallery'})
wing(-168,212,64,20,5,{style:'gallery',tallStair:true})
section('人体科学馆',-272,260,33,118,'教学科研','在公共教学楼 B 区西侧，靠近西侧环路。')
wing(-272,261,44,33,5,{style:'labs',entry:0,title:'人体科学馆'})
section('药学院',-210,-108,36,221,'教学科研','惟新楼。实验楼位于药园以西，东西两翼由实验室和连廊围合。','药学院',.34,.68)
wing(-211,-135,149,23,5,{style:'labs',entry:2,title:'药学院',tower:'惟新楼',core:true})
wing(-268,-93,28,60,5,{style:'labs'})
wing(-181,-76,101,24,5,{style:'labs',entry:0,title:'药学院',tower:'惟新楼'})
wing(-141,-105,20,35,4,{style:'gallery'})
wing(-232,-91,20,54,4,{style:'gallery'})
section('人文与国际教育交流学院',-240,-31,25,165,'教学科研','惟新楼西南侧，入口靠近西门。')
wing(-243,-32,98,28,4,{entry:0,title:'人文与国际教育交流学院',core:true})
wing(-282,-55,17,17,4,{style:'gallery'})
section('护理学院',163,-134,33,157,'教学科研','惟是楼北翼。东临田径场，西侧为药园，隔路与北食堂相望。')
wing(161,-135,103,23,5,{entry:0,title:'护理学院',tower:'惟是楼',core:true})
section('医药经济管理学院',147,-76,30,139,'教学科研','惟是楼西侧，邻近图书馆和药园。')
wing(121,-100,21,46,4,{style:'gallery'})
wing(147,-66,76,22,5,{entry:0,title:'医药经济管理学院',style:'administration'})
section('马克思主义学院',216,-85,30,121,'教学科研','惟是楼东侧，邻近运动区。')
wing(212,-88,62,22,5,{entry:0,title:'马克思主义学院',angle:pi/2,rhythm:1})
section('医药信息工程学院',199,-24,33,143,'教学科研','惟是楼南翼，篮球场西侧。')
wing(198,-24,76,22,5,{style:'labs',entry:0,title:'医药信息工程学院',tower:'惟是楼'})
section('中西医结合学院',203,66,34,144,'教学科研','至精楼北区，东门内主路南侧。沿院墙可通往针灸推拿学院。',null,.3,.7)
quad(203,69,62,72,5,'中西医结合学院','至精楼','labs')
wing.westElevation(solids.slice(-4))
section('中医学院',118,204,33,162,'教学科研','至精楼南翼，华佗像以东。院内梯间与屋面连廊围合，东北侧接针灸推拿学院。','中医学院',.27,.66)
quad(118,201,92,78,5,'中医学院','','college')
section('针灸推拿学院',188,139,22,126,'教学科研','至精楼中段。斜向门廊正对池塘一侧的弯道，转角连到南北两组院落。',null,-2.54,.46)
wing(189,141,60,19,3,{style:'acupuncture',angle:.63,entry:2,title:'针灸推拿学院',step:6.13})
wing(158.6,158.3,18,14.5,3,{angle:0,style:'gallery',step:6.13})
section('体育健康学院',222.4,114.8,21,94,'教学科研','至精楼东侧，与针灸推拿学院相接。正门朝向东侧道路，室内展出运动训练器材。',null,1.2,.48)
wing(222.4,114.8,24,19.6,3,{angle:0,style:'gallery',step:6.13,entry:1,title:'体育健康学院'})
box(209.75,16.54,114.98,1.6,2.72,16.57,0xf5ecdc)
ink('体育健康学院',208.89,16.58,114.98,13.18,2.13,'#b78036',-pi/2)
section('研究生院',212,166,21,110,'教学科研','在针灸推拿学院东南侧，面向大草坪方向。',null,-.54,.64)
wing(207,165,54,17,3,{angle:.64,entry:0,title:'研究生院',style:'administration'})
section('大学生活动中心',117,343,27,151,'校园地标','从南门向东可见并排的两个厅体，南立面设高窗和竖向立柱。','大学生活动中心')
for(let k of [-1,1]){
  wing(117+k*23.5,342,46.9,50,4,{style:'arts',entry:k===-1?3:-1,title:'大学生活动中心'})
}
for(let [i,x,z] of [[1,23,-204],[2,-108,-204],[3,-262,-204],[4,-262,-268],[5,-262,-322],[6,-157,-323],[7,-44,-318]]){
  let w=i<3?95:i===7?92:76
  // 104/149 establish two heights. Exact floor counts by building unverified.
  const levels=i>=6?18:11
  section('北宿舍 '+i+' 栋',x,z,levels*4.94+4,i>=6?209:166,'生活服务','北区学生公寓 '+i+' 栋。'+(i<=3?'南侧临近药园和教学区。':'靠近北侧环路。')+'楼层按实景相对高度估算。',i===2?'北区宿舍':null)
  wing(x,z,w,23,levels,{style:'northDorm',number:i,entry:0,title:'北区 '+i+' 栋'})
}
section('北食堂',143,-208,26,162,'生活服务','北区宿舍东侧，广场沿大台阶进入北一食堂。左侧通往 B1 地下超市；上楼有北二食堂、北三特色风味餐厅。','北食堂',-.48,.44)
wing(150,-213,71,64,3,{style:'northHall',entry:0,title:'北食堂',base:3.84})
wing(108.6,-222.5,11.6,43,3,{style:'hallWest',step:6.43,eaves:false,base:3.84})
wing(112.4,-193,13.7,19,3,{angle:-.56,style:'hallCorner',step:6.43,eaves:false,base:3.84})
section('校医院',139,-316,21,112,'生活服务','北侧环路旁，位于北食堂以北。')
wing(139,-316,68,26,3,{style:'administration',entry:0,title:'校医院'})
box(139,18,-301,2,8,1,0xd24536);box(139,18,-301,8,2,1.1,0xd24536)
section('太极花园',-91,-262,6,128,'运动休闲','坐落在北区宿舍之间，中心采用太极图案。')
ellipse(-91,-262,21,21,'#ede3cc');ellipse(-91,-262,17,17,'#354e46')
ctx.beginPath();ctx.arc(-91,-262,17,-pi/2,pi/2);ctx.fillStyle='#fff6dd';ctx.fill()
for(let j of [-1,1]){
 ellipse(-91,-262+j*8.5,8.55,8.55,j>0?'#354e46':'#fff6dd')
 ellipse(-91,-262+j*8.5,2.35,2.35,j<0?'#354e46':'#fff6dd')
}
walk([[-200,-261],[-114,-261]],4);walk([[-69,-261],[81,-261]],4)
walk([[-91,-230],[-91,-242]],4);walk([[-91,-282],[-91,-302]],4)
for(let k of [-1,1]){
 for(let s of [-1,1]){
  const x=-91+k*42,z=-262+s*13
  rect(x,z,37,17.8,'#94b067',4)
  rect(x,z,30,12,'#709355',3)
  border(x,z-4,26,1.74,0x8c483d)
  border(x,z+4,26,1.74)
  seat(x,z-s*10,s===1?pi:0)
 }
 for(let v of [-1,1])lantern(-91+k*21,-262+v*14,k)
}
for(const [x,z,turn] of [[35,-321,0],[-259,-236,0],[392,101,pi/2]]){
 const first=part.children.length
 const p=(a,b)=>[x+a*cos(turn)+b*sin(turn),z+b*cos(turn)-a*sin(turn)]
 const form=(u,y,v,w,h,d,c)=>{const [X,Z]=p(u,v);return box(X,y,Z,w,h,d,c,turn)}
 for(let j=-2;j<=2;j++){
  form(j*8.21,2.77,-2.62,.23,5.56,.26,0x546367)
  form(j*8.21,5.31,0,.19,.22,7.55,0xa9b8b8).rotation.x=.12
  if(j===2)continue
  form(j*8.21+4.1,5.47,0,8.19,.18,7.48,0x729098).rotation.x=.12
  for(let i=0;i<4;i++){
   const u=j*8.21+1.11+i*2.01
   form(u,2.39,-2.67,1.04,.67,.48,0xd8d5bd)
   form(u,2.47,-2.39,.72,.22,.12,0x305b54)
   form(u,1.33,-2.42,.055,1.49,.047,0x293841)
   form(u,1.08,.65,.86,.68,2.72,[0x438985,0xd9972d,0xb7c1b4,0x475967][i])
   form(u,1.59,1.04,.98,.38,1.34,0x303b44)
   form(u,1.92,-.59,.17,1.82,.21,roof)
   form(u,2.78,-.59,1.46,.16,.15,dark)
   for(const k of [-1,1])form(u,.55,.58+k*1.21,.38,1.08,1.12,0x303632)
  }
 }
 const [u,v]=p(0,3.69)
 sign('电动自行车充电区',u,4.79,v,14.1,1.36,'#fffaef','#275651',turn)
 const shelter=markProp(first,'电动车棚','metal')
 shelter.collider={x,z,w:16.62,d:3.11,a:turn,low:0,top:5.6,height:5.6,owner:shelter}
}
section('南食堂',293,95,23,160,'生活服务','南区三层食堂，位于四栋南区学生公寓西侧，设有岐黄社区综合服务中心。','南食堂',-.72,.54)
wing(292,94,56,107,3,{style:'southHall',entry:3,title:'南食堂'})
for(let i=1;i<=4;i++){
 let z=53+(i-1)*60,x=i===4?378:368
 section('南宿舍 '+i+' 栋',x,z,63,149,'生活服务','东侧环路旁的南区学生公寓 '+i+' 栋，共 12 层。',i===3?'南区宿舍':null)
 wing(x,z,43,24,12,{style:'southDorm',entry:0,number:i,title:'南区 '+i+' 栋'})
}
section('南门',0,377,32,184,'校园地标','面向龙子湖路。校门横梁上有中英文校名，门前是校训石，进门后沿中轴可到华佗像和图书馆。','南门',.045,.146)
const gz=x=>369+.00233*x*x
function arch(y0,y1,depth,c){
 const geo=new T.BufferGeometry(),points=[],indices=[]
 for(let i=0;i<=152;i++){
   let x=i-76,dy=.00048*x*x
   points.push(x,y0+dy,gz(x)+depth,x,y1+dy,gz(x)+depth,x,y1+dy,gz(x)-depth,x,y0+dy,gz(x)-depth)
   if(i===152)break
   for(let j=0;j<4;j++){
     const a=i*4+j,b=i*4+(j+1)%4
     indices.push(a,a+4,b,b,a+4,b+4)
   }
 }
 indices.push(0,1,2,0,2,3,608,610,609,608,611,610)
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setIndex(indices)
 const g=geo.toNonIndexed();g.computeVertexNormals()
 draw(g,c,0,0,0)
}
const navy=0x203954
const southFrame=makeGate('南门门楣',0,372,76,4,28.2,16.14)
// The beam follows the real curve. Its middle is high enough for vehicles.
for(let j=-7;j<=7;j++){
 const x=j*10.1,dy=.00048*x*x
 southFrame.boxes.push({x,z:gz(x),a:-Math.atan(.00466*x),w:5.35,d:3.86,top:28.3+dy,low:16.12+dy,height:28.3+dy,owner:southFrame})
}
arch(16.8,26.6,3.41,0xeae4d8)
arch(26.6,27.9,3.84,navy)
arch(16.15,16.8,3.55,navy)
arch(27.9,28.29,3.95,0x597689)
for(let y of [19.4,22,24.6])arch(y,y+.055,3.435,0xc8c4bd)
for(let j=-24;j<=24;j++){
 let x=j*3.1
 box(x,21.68+.00048*x*x,gz(x)+3.45,.053,9.8,.05,0xcac7c1)
}
for(let [i,s] of [...'安徽中医药大学'].entries()){
 let x=(i-3)*10.65
 ink(s,x,22.89+.00048*x*x,gz(x)+3.7,5.75,5.65,'#151942',-Math.atan(.00466*x))
}
;['A N H U I','U N I V E R S I T Y','O F','C H I N E S E','M E D I C I N E'].forEach((s,i)=>{
 let x=[-23,-10,.5,9.5,22.95][i]
 ink(s,x,18.62+.00048*x*x,gz(x)+3.68,[8.4,16.1,3,11.6,12.83][i],1.41,'#142246',-Math.atan(.00466*x),'Arial')
})
crest(-45,22.51,gz(-45)+3.69,3.71,.206)
for(let k of [-1,1]){
  part.structure=southFrame
  for(let u of [15,19,23]){
    let x=k*u
    southFrame.boxes.push({x,z:gz(x),a:-Math.atan(.00466*x),w:1.23,d:2.81,top:16.7,low:0,height:16.7,owner:southFrame})
    box(x,8.26,gz(x),2.29,16.55,5.4,white,-Math.atan(.00466*x))
    box(x,1.32,gz(x),2.45,2.64,5.6,roof)
  }
  const x=k*65.5,ang=-k*.294
  makeGate(k<0?'南门西门房':'南门东门房',x,gz(x),11,3.5,19,0,ang)
  box(x,9.44,gz(x),21.85,18.9,6.5,0xf2eade,ang)
  box(x,.9,gz(x),22,1.8,6.86,0x888d8f,ang)
  for(let j of [-3.36,0,3.36]){
    const X=x+j*cos(ang)+3.31*sin(ang),Z=gz(x)-j*sin(ang)+3.31*cos(ang)
    box(X,8.93,Z,2.27,13.86,.18,navy,ang)
    for(let l=0;l<6;l++)box(X+sin(ang)*.14,3.14+l*2.3,Z+cos(ang)*.14,1.89,2.08,.1,blue,ang)
  }
  for(let y=2;y<=17;y+=2.45)box(x+sin(ang)*3.28,y,gz(x)+cos(ang)*3.28,21.74,.06,.05,stone,ang)
  if(k<0){
   const q=(u,z)=>[x+u*cos(ang)+z*sin(ang),gz(x)-u*sin(ang)+z*cos(ang)]
   const [X,Z]=q(6.46,3.42)
   box(X,8.74,Z,2.55,13.43,.25,white,ang)
   const [U,W]=q(6.46,3.57)
   for(let [i,ch] of [...'安徽中医药大学'].entries())ink(ch,U,14.05-i*1.77,W,1.67,1.72,'#191d2c',ang)
  }
  // Open traffic lanes on the sides, colonnades beyond the two gatehouses.
  // The centre folding gate is a separate breakable object.
  const shade=makeGate(k<0?'南门西连廊':'南门东连廊',k*91.29,382.33,17.61,4.1,14.89,12.03,-k*.174)
  const at=(u,t)=>[k*(91.29+u*cos(.174)-t*sin(.174)),382.33+u*sin(.174)+t*cos(.174)]
  function slabAt(u,h,t,w,H,d,c){
   const [X,Z]=at(u,t)
   box(X,h,Z,w,H,d,c,-k*.174)
  }
  slabAt(0,13.42,0,35.4,2.82,7.8,0xf3f1eb)
  slabAt(0,14.97,0,35.72,.37,8.08,navy)
  slabAt(0,12.06,0,35.34,.39,7.99,0x525e61)
  for(let j=-8;j<=8;j++)slabAt(j*2,13.41,3.93,.049,2.53,.082,0xc2bfb5)
  for(const u of [-12.85,-9.45,11.16,14.56]){
   const [X,Z]=at(u,0)
   shade.boxes.push({x:X,z:Z,w:.99,d:2.81,a:-k*.174,low:0,top:12.29,owner:shade})
   slabAt(u,6.11,0,1.96,12.22,5.46,0xf2eee4)
   slabAt(u,.47,0,2.09,.94,5.61,0x928e87)
  }
  part.structure=null
  // Island rails run parallel to each driveway; no barrier spans a lane.
  for(const lane of [26.96,54.1]){
   const first=part.children.length
   for(let j=0;j<7;j++)box(k*lane,1.13,376.7+j*2.21,.17,2.26,.16,white)
   for(const y of [.47,2.06])box(k*lane,y,383.41,.18,.16,13.52,white)
   box(k*lane,.18,383.41,.85,.36,13.96,0xa6a69c)
   markProp(first,'金属护栏','metal')
  }
  for(let i=0;i<3;i++)student(k*(11-i*2.34),373+i*2.2,.29,pick([0xa44338,0x284a72,0xffbf70]))
}
makeGate('南门伸缩门',0,369.26,13.69,.77,3.89)
for(let i=0;i<24;i++){
 const x=-13.48+i*1.12
 box(x,1.95,gz(x),.16,3.9,.41,0x475456)
 for(let k of [-1,1])rod(x,.49,gz(x)+k*.18,x+1.12,3.42,gz(x+1.12)+k*.18,.072,0x8f9998,5)
 if(i%2===0)oval(x,.32,gz(x),.33,.33,.4,0x243036)
}
for(let k of [-1,1]){
 box(k*.48,2,369,1.06,3.94,1.11,0x384545)
 box(k*.48,3.14,369.62,.7,.39,.17,0xc34629)
}
makeGate('校训石',0,382.7,18.43,2.02,5.21)
// Granite relief follows the tapered face. The UV surface is the stone itself.
const slab=canvas(2048,288),heights=canvas(2048,288),slabMat=texture(slab)
slabMat.bumpMap=new T.CanvasTexture(heights.canvas);slabMat.bumpScale=.26
slab.fillStyle='#b9ab98';slab.fillRect(0,0,2048,288)
const inscriptionReady=Promise.all([[gate_rock,slab,slabMat.map],[gate_grain,heights,slabMat.bumpMap]].map(([url,c,map])=>new Promise((yes,no)=>{
 const im=new Image()
 im.onload=()=>{c.drawImage(im,0,0);map.needsUpdate=true;yes()}
 im.onerror=no;im.src=url
})))
const rock=new T.BoxGeometry(48,7.04,5.78,102,17,7),rp=rock.attributes.position
for(let i=0;i<rp.count;i++){
 const x=rp.getX(i),y=rp.getY(i),z=rp.getZ(i),u=x/24,v=y/3.52
 const peak=Math.max(0,v)**5,edge=(Math.abs(v)**6+Math.abs(u)**9)
 const ridges=.22*sin(1.63*x+z)+.13*sin(x*.55-.65*z)+.085*cos(x*5.33)
 const grain=sin(x*4.3+y*14.1+z)
 rp.setXYZ(i,x*(1-y*.014)-u*(.31+sin(y*2.2+z)*.18)*edge,
  y+peak*(.19*sin(x*.66)+.1*grain-.64*Math.abs(u)**8)+.056*ridges,
  z+(.052+.75*edge)*ridges+.017*grain-z*.059*edge)
}
rock.computeVertexNormals()
const stoneIndices=rock.index.array
const frontFace=rock.groups[4]
function splitStone(face){
 const g=new T.BufferGeometry()
 for(let name of ['position','normal','uv'])g.setAttribute(name,rock.attributes[name])
 const idx=[]
 for(let k=0;k<stoneIndices.length;k++)if((k>=frontFace.start&&k<frontFace.start+frontFace.count)===face)idx.push(stoneIndices[k])
 g.setIndex(idx);return g
}
draw(splitStone(false),0xb8ab97,0,2.69,382.7,.75,.738,.695)
draw(splitStone(true),slabMat,0,2.69,382.7,.75,.738,.695)
part.structure=null
const gateGarden=part.children.length
oval(0,.17,389.12,10.21,.51,3.11,0x929086)
oval(0,.56,389.12,9.97,.64,3,0x65733b)
for(let i=0;i<121;i++){
 const a=i*2.399963,r=Math.sqrt(i/121)
 oval(9.45*r*sin(a),1.06-r*.43,389.12+2.56*r*cos(a),.94,.59,.55,i%4?0x637037:0x8d5333)
}
markProp(gateGarden,'南门花坛','wood')
section('华佗像',0,222,23,97,'校园地标','位于南门与图书馆之间的中轴绿地内，两侧是林荫步道。','华佗像',.33,.27)
makeGate('华佗像',0,222,4.4,3.74,22.3)
for(let i=0;i<4;i++)box(0,.3+i*.56,222,15-i*1.8,.6,14-i*1.8,stone)
box(0,4.88,222,8.21,5.12,6.61,0x202933)
for(let [y,w,d] of [[2.32,9.1,7.65],[2.66,8.74,7.22],[7.38,8.81,7.28],[7.63,8.36,6.83]])box(0,y,222,w,.24,d,0x273236)
ink('华　佗',0,4.88,225.34,5.86,2.58,'#ebc177')
bronzePhysician()
for(let [name,x,roadName] of [['西门',-325,'相山路'],['东门',418,'烈山路']]){
  section(name,x,16,12,96,'校园地标','连接'+roadName+'与校园东西向主路。',null,x<0?-1.45:1.45,.43)
  const portal=makeGate(name+'门楣',x,16,3.5,13,11.15,9.8)
  for(let k of [-1,1])portal.boxes.push({x,z:16+k*10,w:3,d:1.3,top:10,low:0,a:0,height:10,owner:portal})
  for(let k of [-1,1])box(x,5,16+k*10,6,10,2.6,cream)
  box(x,10.5,16,7,1.3,26,dark)
  block(x,38,10,12,1,'glass')
}

section('湖畔双檐亭',135,16,19,87,'运动休闲','亭边有石径、花树和水面。亭子的形制参考学校春景相册，位置按沙盘空间安排。','湖畔双檐亭',-.78,.34)
const px=135,pz=16
const pavilion=makeGate('湖畔双檐亭',px,pz,9.34,9.65,2.33)
pavilion.height=19
for(const [w,low,top] of [[10.2,9.56,13.1],[6.8,13,17.2],[2.6,17.2,21.13]])pavilion.boxes.push({x:px,z:pz,w,d:w,a:0,low,top,height:top,owner:pavilion})
cy(px,1,pz,10.8,2,0xb7b29e,1,8)
cy(px,2.13,pz,11.4,.42,stone,1,8)
for(let i=0;i<6;i++){
 let a=i*pi/3,b=a+pi/3,X=px+cos(a)*8,Z=pz+sin(a)*8,U=px+cos(b)*8,W=pz+sin(b)*8
 pavilion.boxes.push({x:X,z:Z,w:.52,d:.52,a:0,low:2.33,top:10,height:10,owner:pavilion})
 cy(X,6,Z,.51,8,0x753b2c)
 cy(X,2.91,Z,.7,1.1,stone)
 beam(X,Z,U,W,9.55,.86,.8,wood)
 if(i!==1&&i!==4){
   for(let y of [2.95,4.6])beam(X,Z,U,W,y,.39,.54,wood)
   for(let j=1;j<8;j++)cy(X+(U-X)*j/8,3.78,Z+(W-Z)*j/8,.14,1.71,wood)
 }
}
for(let i=0;i<6;i++){
 const a=i*pi/3,b=a+pi/3
 const point=(ang,r,y)=>[px+cos(ang)*r,y,pz+sin(ang)*r]
 for(const [r,y] of [[4.52,12.71],[4.56,14.64],[7.95,9.38],[7.87,8.99]]){
  const [x,,z]=point(a,r,y),[u,,v]=point(b,r,y)
  beam(x,z,u,v,y,.27,.32,0x653827)
 }
 const [sx,,sz]=point(a,4.48,0)
 cy(sx,13.22,sz,.282,3.75,0x693629)
 for(let k of [-1,1]){
  const main=point(a,8,8.04),other=point(a+k*pi/3,8,9.39)
  const last=main.map((p,j)=>j===1?9.39:p*.76+other[j]*.24)
  rod(...main,...last,.178,wood)
  rod(...point(a,4.48,13.51),...point(a+k*.245,4.48,14.68),.126,0x895035)
 }
 for(let j=0;j<3;j++){
  const [x,,z]=point(a,8.09+j*.31,0)
  box(x,9.05+j*.34,z,1.38+j*.38,.23,.72,0x7c4532,-a)
 }
}
for(let [r,H] of [[12,10],[8.9,15]]){
 for(let i=0;i<6;i++){
  const a=i*pi/3,b=a+pi/3,pts=[]
  function pt(t,f){
   const h=H+5.7*(1-f)**2+2.81*f**2.5*(2*t-1)**4
   return [px+r*f*((1-t)*cos(a)+t*cos(b)),h,pz+r*f*((1-t)*sin(a)+t*sin(b))]
  }
  for(let j=0;j<14;j++)for(let k=0;k<5;k++){
    const p=pt(j/14,k/5),q=pt((j+1)/14,k/5),u=pt(j/14,(k+1)/5),v=pt((j+1)/14,(k+1)/5)
    pts.push(...p,...q,...u,...u,...q,...v,...p,...u,...q,...u,...v,...q)
    if(k===4)rod(...u,...v,.185,0x758087)
    if(j===0||k>=2||j%2===0)rod(...p,...u,j===0?.22:.067,0x667076)
    if(k===4)cy(v[0],v[1]-.165,v[2],.105,.31,0x3b494c,1,6)
  }
  meshSurface(pts,0x354851)
 }
}
cy(px,21,pz,.72,3.6,roof,.05)
for(let i=0;i<4;i++)box(px,.24+i*.58,pz+14-i,5,.55,1.08,stone)
part.structure=null
for(let [x,z] of [[147,32],[119,1],[125,79],[79,48],[153,2],[90,2]])blossom(x,z,1.25)
for(let i=0;i<20;i++){
 let a=random()*2*pi,x=108+sin(a)*18,z=35+cos(a)*22
 cy(x,.14,z,1.1,.18,0x498659,1,7)
 if(i%3===1){
  cy(x,.42,z,.043,.71,0x638447)
  for(let j=0;j<8;j++){
   const angle=j*pi*.25
   oval(x+sin(angle)*.36,.79,z+cos(angle)*.36,.172,.37,.33,j%2?0xd87691:0xffccce,angle).rotation.x=.84
  }
  oval(x,.82,z,.28,.14,.28,0xf5cc73)
 }
}
section('街景与校园生活')
// Street paint follows the driveable route. Keep crossings and all of the
// entrances readable from both the rider and aerial camera.
function stripes(x,z,a,count=8){
 ctx.save();ctx.translate(x,z);ctx.rotate(a)
 for(let i=0;i<count;i++)rect((i-(count-1)/2)*1.29,0,.7,5.36,'#f9f6df')
 rect(0,4.25,(count-1)*1.3,.43,'#fdfae7')
 ctx.restore()
}
for(let [x,z,a] of [[-60,289,0],[57,289,0],[-216,306,pi/2],[162,65,0],[177,16,pi/2],[151,-164,pi/2],[250,90,0],[334,69,0],[-210,-164,pi/2],[58,-164,pi/2],[-113,3,0],[139,99,.91]])stripes(x,z,a)
for(let [x,z,d,a] of [[-60,227,102,0],[57,227,102,0],[250,83,102,0],[334,96,124,0],[-113,62,100,0],[162,48,44,0],[109.5,121.5,116,.913]]) {
 ctx.save();ctx.translate(x,z);ctx.rotate(a)
 line([[0,-d/2],[0,d/2]],.39,'#f8cf63',[5,6])
 for(let k of [-1,1])line([[k*4.56,-d/2],[k*4.56,d/2]],.24,'#fffadd')
 ctx.restore()
}
ctx.save();ctx.translate(166.3,110.5);ctx.rotate(-.63)
plaza(0,2,49.3,27.1)
for(let k of [-1,1])rect(k*23.7,2,1.52,26.8,'#beb5a6')
ctx.restore()
line([[169,111],[154,105],[145,104]],5.2,'#d9d5c6')
line([[161,104],[159,98],[156,95]],4.5,'#d9d5c6')
// Curving path and planting island to the west of the acupuncture entrance.
const arcGarden=new T.CatmullRomCurve3([[64,147],[78,125],[86,107],[106,94],[130,81],[143,64],[148,44],[151,28]].map(([x,z])=>new V(x,0,z)))
const gardenWalk=arcGarden.getPoints(66).map(v=>[v.x,v.z])
line(gardenWalk,6.21,'#967f68')
line(gardenWalk,5.61,'#e0b173')
line([[72,135],[65,116],[57,110]],4.46,'#dfb470')
line([[129,81],[122,74],[113,68]],4.23,'#e3b879')
line([[97,100],[92,82],[82,67]],4.41,'#e3b879')
for(let i=2;i<63;i++){
 const [x,z]=gardenWalk[i], [u,v]=gardenWalk[i+1],r=Math.hypot(v-z,u-x)
 const X=-(v-z)/r,Z=(u-x)/r
 if(i%3===0)beam(x-X*2.88,z-Z*2.88,x+X*2.88,z+Z*2.88,.08,.06,.088,0xbb9d72)
 if(i<10||i>56)continue
 const first=part.children.length
 beam(x+X*4,z+Z*4,u+X*4,v+Z*4,.31,.58,.47,0xb7b1a6)
 for(let j=0;j<3;j++){
  const t=5.6+j*1.8,px=x+X*t,pz=z+Z*t
  if(avenueClearance(px,pz)<3.4)continue
  const c=[0x45653f,0x627831,0x844742,0x76944a,0x955943,0x58703a]
  oval(px,.63,pz,1.84,.57+random()*.87,1.65,c[(Math.floor(i/6)+j)%6],i)
 }
 markProp(first,'药园花境','wood')
}
for(let [x,z,w,d] of [[116,150,67,4.6],[116,251,95,4.63],[163,-107,62,4],[141,-42,49,4],[191,-3,53,3.62],[346,136,4,202],[286,31,66,4],[326,93,4,104],[138,-257,80,4],[-183,-51,68,4]]){
 rect(x,z,w,d,'#ddd3bb',1)
}
for(const b of solids){
 if(!b.porch)continue
 const {x,z,nx,nz}=b.porch
 const go=(u,v)=>[x+nx*v+nz*u,z+nz*v-nx*u]
 const road=roadEdges.find(e=>{
  const u=x-e.x,v=z-e.z
  const t=(u*e.dx+v*e.dz)/(e.dx*e.dx+e.dz*e.dz)
  return t>=0&&t<=1&&Math.hypot(u-e.dx*t,v-e.dz*t)<23
 })
 if(road){
  const k=road.dx*nz-road.dz*nx
  const L=(road.dx*(road.z-z)-road.dz*(road.x-x))/k
  if(L>road.half&&L<24)walk([go(0,-1),go(0,L-road.half-1.5)],6.2)
 }
}
// Low planted borders break up façades without introducing roadside trunks.
function border(x,z,w,d,c=0x507739){
 const i=part.children.length
 box(x,.19,z,w+.49,.38,d+.47,0xb5b2a4)
 box(x,.72,z,w,.87,d,c)
 const n=Math.ceil(Math.max(w,d)/1.72)
 for(let j=0;j<n;j++){
  const t=(j+.5)/n-.5
  oval(x+(w>d?t*w:0),1.07+.17*sin(j*18),z+(d>w?t*d:0),w>d?1.28:w*.64,.51+random()*.32,d>w?1.2:d*.62,
   j%4?c:c===0x923d36?0xb04d41:0x658235,j*.48)
 }
 markProp(i,'绿篱','wood')
}
for(let [x,z,w,d] of [[94,154,21,2.1],[118,154,20,2],[147,142,10,2],[140,120,2,12],[125,136,10,2.2],
 [98,245,15,2.65],[142,245,19,2.6],[125,-114,15,2],[192,-116,19,2],[136,-171,8,2],[172,-171,16,2.6],
 [258,57,2,17],[257,119,2.1,16],[304,154,21,2.2],[-196,292,18,2.7],[-148,292,19,2.7],
 [-206,-52,19,2.3],[-150,-53,18,2],[-258,159,26,2],[-165,159,32,2],[215,-4,16,2],[174,-4,16,2]]){
 border(x,z,w,d,x%2?0x923d36:0x506d36)
}
for(let [x,z,w,d] of courts){
 if(w<4||d<4||Math.abs(z-94)<14)continue
 border(x,z,Math.min(w-1,11),2.38,0x648040)
}
for(let [x,z,a] of [[115,140,.64],[100,146,.64],[137,128,.64],[149,112,-.94],[141,115,.35],[113,-102,.4],[184,-103,.3],[306,157,0],[174,-175,0]])seat(x,z,a)
for(let [x,z] of [[105,135],[122,127],[139,115],[111,143],[144,128],[183,-45],[164,149],[342,92],[257,111]])lantern(x,z,1)
for(let [x,z] of [[146,121],[182,-111],[304,153],[134,-175]]){
 const first=part.children.length
 for(let j=0;j<4;j++){
  const u=x+(j-1.5)*1.43
  box(u,1,z,1.31,2,1.45,[0x42805f,0x32557a,0x666562,0x973a2f][j])
  box(u,2.11,z,1.38,.23,1.52,0x34434a)
  box(u,1.47,z+.74,.92,.31,.04,0x15282c)
  box(u,.93,z+.74,.51,.44,.05,0xdddcc6)
 }
 markProp(first,'分类垃圾箱','metal')
}
// Surface detail visible at pedestrian height. Detail randomness is independent of planting.
let detailSeed=89055
function detailRand(){return (detailSeed=detailSeed*48271%2147483647)/2147483647}
const grate=canvas(240,132)
grate.fillStyle='#626963';grate.fillRect(0,0,240,132)
grate.fillStyle='#303e42'
for(let j=0;j<10;j++)for(let i=0;i<2;i++)grate.fillRect(8+j*23,8+62*i,15,53)
const grateMat=texture(grate)
const cover=canvas(256,256)
cover.fillStyle='#616766';cover.beginPath();cover.arc(128,128,125,0,2*pi);cover.fill()
cover.lineWidth=5;cover.strokeStyle='#313c3d'
for(let r of [122,110,101,58]){cover.beginPath();cover.arc(128,128,r,0,2*pi);cover.stroke()}
cover.translate(128,128)
for(let k=0;k<24;k++){cover.rotate(pi/12);cover.strokeRect(0,66,8,28)}
cover.fillStyle='#ddd6c1';cover.font='bold 38px Microsoft YaHei';cover.textAlign='center';cover.fillText('雨水',0,13)
const lidMat=texture(cover);lidMat.alphaTest=.45
for(const [x,z,dx,dz,count] of [[-277,306,31,0,14],[-310,-332,0,32,20],[-113,-129,0,30,9],[-60,182,0,32,6],[57,174,0,32,6],[-292,-164,32,0,16],[184,16,32,0,7],[404,-330,0,31,19]]){
 for(let i=0;i<count;i++){
  const u=x+i*dx,v=z+i*dz
  if(i%3===1)draw(plane,lidMat,u+(dx?0:2.6),.056,v+(dx?2.6:0),2.4,2.4,1,0,-pi/2).castShadow=false
  for(let k of [-1,1]){
   let ax=u+(dx?0:k*5.1),az=v+(dx?k*5.1:0)
   draw(plane,grateMat,ax,.051,az,2.35,1.02,1,dx?0:pi/2,-pi/2).castShadow=false
  }
 }
}
for(const [x,z,w,d] of [[0,270,12,50],[0,168,12,48],[0,337,12,44],[-40,220,4,160],[40,220,4,160]]){
 for(let j=0;j<=d;j+=2.5)rect(x,z-d/2+j,w,.105,'#796c554d')
 for(let j=0;j<=w;j+=2)rect(x-w/2+j,z,.105,d,'#81766443')
}
for(const [x,z,w,d] of [[0,306,480,10],[-60,257,9,158],[57,241,9,184],[-113,-10,9,226],[0,235,12,150]]){
 for(let i=0;i<3500;i++){
  rect(x+(detailRand()-.5)*w,z+(detailRand()-.5)*d,detailRand()*.42,.19,detailRand()<.5?'#ffffff25':'#463a2c1f')
 }
}
const board=canvas(720,304)
board.fillStyle='#f7f4e7';board.fillRect(0,0,720,304)
board.fillStyle='#1d554c';board.fillRect(0,0,720,56)
board.fillStyle='#ffefc4';board.textAlign='center';board.font='bold 33px Microsoft YaHei';board.fillText('少 荃 湖    ·    校 园 公 告 栏',360,41)
for(let i=0;i<4;i++){
 const x=13+i*177
 board.fillStyle=['#d5e7ec','#ebd7c6','#d3e7d3','#efdfb6'][i];board.fillRect(x,72,161,218)
 board.fillStyle=['#2c6176','#bd593d','#29715a','#9c652f'][i]
 board.font='bold 22px Microsoft YaHei'
 board.fillText(['读书分享会','杏林讲堂','百草图鉴','社团招新'][i],x+80,111)
 board.beginPath();board.arc(x+80,169,33,0,2*pi);board.fill()
 board.fillStyle='#fffbea';board.font='bold 38px KaiTi';board.fillText('读知草新'[i],x+80,182)
 board.fillStyle='#253f4370'
 for(let j=0;j<5;j++)board.fillRect(x+17,222+j*10,j===4?75:126,4)
}
const boardMat=texture(board)
const boardLocations=[[-87,295],[-242,295],[84,293],[40,113],[-71,-174],[279,159],[111,-174]]
for(let [x,z] of boardLocations){
 const start=part.children.length
 for(let k of [-1,1])box(x+k*5.9,4,z,.46,8,.54,dark)
 box(x,5.36,z,12.21,5.46,.56,0x285451)
 box(x,8.32,z,13.14,.35,2.8,0x244d46,0,.13)
 for(let k of [-1,1])draw(plane,boardMat,x,5.36,z+k*.3,11.64,4.91,1,k===1?0:pi)
 for(let j=0;j<2;j++){
  box(x+8.3+j*1.69,1.32,z,1.61,2.63,1.58,j?0x396a89:0x35715a)
  box(x+8.3+j*1.69,2.65,z,1.74,.21,1.66,0x49544d)
  box(x+8.3+j*1.69,2.14,z+.8,1.21,.44,.05,0x182c30)
  box(x+8.3+j*1.69,1.11,z+.8,.76,.61,.05,white)
 }
 const object=markProp(start,'校园公告栏','metal')
 object.collider={x:x+2,z,w:8.83,d:.88,a:0,height:8.5,owner:object}
}
for(let i=0;i<800;i++){
 const treeLine=i%3===0?(-279+detailRand()*172):((i%2?-1:1)*(8+detailRand()*13))
 const z=i%3===0?311+detailRand()*11:143+detailRand()*157
 const x=treeLine,q=detailRand()*pi
 draw(plane,[0xecc593,0xcc8749,0xf4b6af,0xe6b066,0x9ea64b][i%5],x,.078,z,.28+detailRand()*.45,.27,1,q,-pi/2).castShadow=false
}
for(let [x,z,n] of [[-301,65,10],[-98,209,11],[259,132,8],[92,-257,9],[336,-121,8],[-83,81,11],[79,109,6]])racks(x,z,n)
for(let [x,z] of [[-66,91],[67,91],[58,107],[-56,108],[-268,19],[-252,19],[178,19],[242,18],[-181,-171],[186,-165],[-178,297],[3,318],[7,342],[276,142],[221,-240],[113,-171]]){
 student(x,z,.41,0x5083b4)
 student(x+3.2,z+2.9,2.81,pick([0xca634c,0xffd374,0x7a577b]))
}
for(let x of [-85,85]){
 for(let z of [158,195,234,277])blossom(x,z,1.17)
}
for(let k of [-1,1]){
 for(let j=0;j<5;j++){
   let x=k*18,z=156+j*32
   blossom(x,z,1)
   lantern(k*12,z+13,-k,j%2===0)
   seat(k*11,z-2,-k*pi/2)
 }
 for(let i=0;i<7;i++)blossom(k*(31+i*6),87+4*sin(i),.8)
 for(let z=34;z<275;z+=41)if(k<0||z>125||z<65)lantern(k<0?-122:259,z,k)
}
for(let j=0;j<18;j++)lantern(-287+j*37,-156,j%2?1:-1)
for(let k of [-1,1])for(let i=0;i<6;i++){
 let x=k*(i*9+13)
 bed(x,126,8,3,i%2?0xb84a3f:0xf2bb40)
}
for(let [x,z,txt] of [[-27,322,'小草坪  ←'],[32,322,'大草坪  →'],[-21,143,'图书馆  ↑'],[215,23,'田径场  ↑'],[-155,23,'教学楼  ↓'],[31,-173,'北食堂  →']]){
 box(x,3.2,z,.52,6.4,.55,dark)
 box(x,6,z,10,2.88,.51,0x154e44)
 sign(txt,x,6,z+.27,9.6,2.62,'#fff9df','#154e44')
}
for(let z of [-164,16,306])for(let i=-298;i<394;i+=8){
 if(z===306&&i>151)break
 if(z===-164&&i>205)break
 if(z===16&&i>-120&&i<158)continue
 rect(i,z,4.5,.34,'#fff2bf')
}
section('行道树与绿篱')
const greens=[0x4e884b,0x649742,0x81a947,0x669d55,0x3c7851,0x98b953,0x529555,0x8ba64c,0x407857,0xb1c354,0xe5a043]
// Reserve the entire road shoulder and corner sight lines before generating geometry or shadows.
function avenueClearance(x,z){
 let gap=Infinity
 for(const e of roadEdges){
  const dx=x-e.x,dz=z-e.z,t=Math.max(0,Math.min(1,(dx*e.dx+dz*e.dz)/(e.dx*e.dx+e.dz*e.dz)))
  gap=Math.min(gap,Math.hypot(dx-t*e.dx,dz-t*e.dz)-e.half)
 }
 return gap
}
function tree(x,z,s=1,kind=0){
 if(x>411&&x<434&&z< -88&&z> -348)return
 if(x>130&&x<170&&z> -127&&z< -91||x>115&&x<186&&z> -182&&z< -156)return
 if(Math.abs(x)<117&&z>366&&z<397)return
 const gap=avenueClearance(x,z)
 if(solids.some(b=>{
  for(const door of [b.porch,b.market])if(door&&Math.hypot(door.x-x,door.z-z)<13.1)return true
  const dx=x-b.x,dz=z-b.z
  return Math.abs(dx*cos(b.a)-dz*sin(b.a))<b.w+1.65&&Math.abs(dx*sin(b.a)+dz*cos(b.a))<b.d+1.65
 }))return
 if(gap<6.8||openBends.some(([u,v])=>(x-u)**2+(z-v)**2<23**2))return
 if(gap<14)s*=.8
  const first=part.children.length
  cy(x,1.41,z,.68*s,2.82,0xf2ebd2,.86,6)
  let h=s*(9+5*random()),r=s*(4.7+random()*2.1),c=pick(greens)
  for(let i=3;i>0;i--)ellipse(x,z,r*.5+i*r*.3,r*.5+i*r*.3,'#24491926')
  cy(x,h*.33,z,.65*s,h*.64,0x715438,.67,6)
  const needle=kind===1||random()<.22
  if(needle){
    let a=pick([0x276748,0x4e8247,0x387654,0x517c43])
    cy(x,h*.73,z,r*.92,h*.97,a,.04,8)
    cy(x,h*1.04,z,r*.71,h*.95,a,.015,8)
  }else{
    oval(x,h*.78,z,r,h*.56,r*.94,c,random()*pi)
    if(s>1.02)oval(x+r*.52,h*.62,z+r*.4,r*.66,r*.77,r*.72,c)
  }
  trunks.push(markActor(first,{x,z,w:.64*s,d:.64*s,a:0,tree:true,needle,crown:r,height:h}))
}
function row(x,z,X,Z,step=12,s=1,k=0){
  const rim=Math.abs(z)>=375&&Math.abs(Z)>=375||x===X&&(x===420||x===-326)
  let n=Math.max(1,Math.round(Math.hypot(X-x,Z-z)/(step*(rim?1.35:2.2))))
  for(let i=0;i<=n;i++)tree(x+(X-x)*i/n+random()*1.7,z+(Z-z)*i/n+random()*1.7,s*(.9+random()*.2),k)
}
for(let x of [-326,420]){
  row(x,-378,x,-2,9,1.19);row(x,53,x,379,10,1.14)
}
row(-312,-380,409,-380,10,1.21)
row(-320,380,-256,380,9,1);row(-248,380,-120,380,10,.43);row(-114,380,-91,380,9,.96);row(116,380,412,380,9,1.15)
row(-301,-351,393,-351,11,.84);row(-299,-346,-299,-175,11,.86)
row(393,-351,393,1,10,.91);row(-298,38,-298,296,10,.79)
row(-295,316,-79,316,12,.89);row(180,283,387,283,11,.75)
row(182,376,400,376,10,.76)
for(let x of [-225,-202,70,95,197,220])row(x,-346,x,-177,14,.73)
for(let z of [-180,-150]){row(-290,z,-127,z,11,.77);row(-98,z,83,z,10,.72)}
row(-96,-131,-96,115,13,.84)
for(let x of [-43,40,-29,28])row(x,154,x,290,13,Math.abs(x)>=40?.88:.64,Math.abs(x)<40?1:0)
for(let x of [-76,73]){
  row(x,156,x,289,10,.82)
  row(x,315,x,357,11,.86)
}
for(let x of [-32,32])row(x,321,x,350,10,.67,1)
for(let z of [2,30]){
 row(-294,z,-130,z,12,.91);row(173,z,327,z,11,.72)
}
for(let z of [-290,-232])row(-205,z,-130,z,12,.75)
row(-284,157,-131,157,10,.75)
row(-283,291,-91,291,11,.81)
row(259,165,321,165,10,.84)
row(345,35,345,170,10,.84)
row(394,41,394,239,10,.78,1)
row(89,-137,89,-22,11,.76)
row(83,89,146,49,11,.86)
row(72,118,149,67,10,.84)
for(const [x,z] of [[83,148],[93,149],[107,144],[120,136],[135,125],[143,137],[140,149],[150,118],[138,110],
 [120,-111],[127,-114],[188,-112],[186,-91],[149,-81],[133,-105],[182,-106],[167,-41],[121,-36],[154,-36],
 [200,116],[217,111],[227,118],[237,64],[239,81],[241,104],[296,161],[309,162],[343,94],[346,161],
 [-166,-45],[-153,-46],[-221,-55],[-190,-111],[-202,-108],[-247,-74],[278,212],[290,213],[307,213],[322,213],
 [-272,124],[-259,121],[-186,124],[-173,124],[-272,71],[-182,71],[120,215],[127,189],[101,183],[110,186]]){
 tree(x,z,.76+random()*.15)
}
row(168,251,236,172,12,1)
row(219,-163,241,-106,11,.83)
row(261,-3,380,-3,11,.89)
for(let k of [-1,1]){
  row(k*25,70,k*66,70,8,.58)
  for(let i=0;i<2;i++)box(k*(33+i*3),1,221,2,2,133,0x63903d)
  for(let j=0;j<6;j++){
    let z=159+j*26
    cy(k*48,4,z,.22,8,dark);oval(k*48,8.5,z,.87,.99,.87,white)
    box(k*39,1,z,1.7,.65,6,wood)
  }
}
for(let i=0;i<55;i++){
 let x=pick([-369,469]),z=random()*820-410
 if(Math.abs(z)<390)tree(x,z,.68)
}
for(let i=0;i<22;i++){
 let x=pick([-349,449]),z=random()*700-350
 if(Math.abs(z-16)<20)continue
 let c=pick([0xf8f2ee,0x376584,0xb64232,0xc2d5de,0x374251])
 box(x+4,1.18,z,3.6,1.64,7.3,c)
 box(x+4,2.4,z,3.15,1.42,4.56,blue);box(x+4,3.11,z,3.2,.28,3.8,c)
}
section('地形沙盘')
ctx.fillStyle='#ffffffad';ctx.textAlign='center';ctx.font='bold 7px Microsoft YaHei'
for(let [x,z,a,s] of [[-114,411,0,'龙  子  湖  路'],[50,-398,0,'东  方  大  道'],[-343,105,-pi/2,'相   山   路'],[443,105,pi/2,'烈   山   路']]){
 ctx.save();ctx.translate(x,z);ctx.rotate(a);ctx.fillText(s,0,0);ctx.restore()
}
const lawn=draw(plane,texture(ctx),50,.01,0,size,size,1,0,-pi/2)
lawn.castShadow=false
box(50,-3.5,0,size,7,size,0xe6e3ca)
box(50,-9,0,size-1,4,size-1,0x829986)
box(50,-15,0,size-4,8,size-4,0xe8e6d8)
const shade=canvas(512,512)
shade.filter='blur(10px)';shade.fillStyle='#1c463ca8';shade.fillRect(56,56,400,400)
const contact=new T.Mesh(plane,new T.MeshBasicMaterial({map:new T.CanvasTexture(shade.canvas),transparent:true,depthWrite:false}))
contact.position.set(60,-23,-6);contact.scale.set(1097,1097,1);contact.rotation.x=-pi/2
scene.add(contact)
// Merge opaque meshes within each landmark, retaining per-building selection and export.
const painted=new T.MeshStandardMaterial({vertexColors:true,roughness:.94})
const shoots=new T.MeshStandardMaterial({vertexColors:true,roughness:.91,side:T.DoubleSide})
for(let p of parts){
 const buckets=new Map()
 for(let m of p.children){
   let key=m.material.map?m.material:m.geometry.attributes.color?shoots:painted
   if(!buckets.has(key))buckets.set(key,[])
   buckets.get(key).push(m)
 }
 p.clear()
 for(const [mat,meshes] of buckets){
   let count=0,idxCount=0
   for(let m of meshes){count+=m.geometry.attributes.position.count;idxCount+=m.geometry.index?.count||m.geometry.attributes.position.count}
   const P=new Float32Array(count*3),N=new Float32Array(P.length),A=new Float32Array(count*(mat.vertexColors?3:2)),I=count>65535?new Uint32Array(idxCount):new Uint16Array(idxCount)
   let i=0,b=0,v=new V(),nm=new T.Matrix3()
   const g=new T.BufferGeometry()
   for(let m of meshes){
     m.updateMatrix();nm.getNormalMatrix(m.matrix)
     let {position,normal,uv}=m.geometry.attributes,id=m.geometry.index
     const first=i
     structureBox(m.structure,m)
     structureRange(m.structure,g,i,position.count)
     if(m.actor){
       const a=m.actor
       a.g=g;a.start??=i*3;a.end=(i+position.count)*3
     }
     for(let j=0;j<(id?id.count:position.count);j++)I[b++]=i+(id?id.getX(j):j)
     for(let j=0;j<position.count;j++,i++){
       v.fromBufferAttribute(position,j).applyMatrix4(m.matrix).toArray(P,i*3)
       v.fromBufferAttribute(normal,j).applyNormalMatrix(nm).toArray(N,i*3)
       if(mat===shoots)v.fromBufferAttribute(m.geometry.attributes.color,j).toArray(A,i*3)
       else if(mat===painted)m.material.color.toArray(A,i*3)
       else {A[i*2]=uv.getX(j);A[i*2+1]=uv.getY(j)}
     }
     collectProp(m,g,P,first,i,p.name)
   }

   g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3))
   g.setAttribute(mat.vertexColors?'color':'uv',new T.BufferAttribute(A,mat.vertexColors?3:2))
   // Omit zero area triangles at the tips of lofts and roof fans. Keep
   // vertex numbers unchanged: the physics system holds their ranges.
   const u=new V(),q=new V(),r=new V()
   let n=0
   for(let i=0;i<I.length;i+=3){
    u.fromArray(P,I[i]*3);q.fromArray(P,I[i+1]*3).sub(u);r.fromArray(P,I[i+2]*3).sub(u)
    if(q.cross(r).lengthSq()<1e-16)continue
    I[n++]=I[i];I[n++]=I[i+1];I[n++]=I[i+2]
   }
   g.setIndex(new T.BufferAttribute(I.subarray(0,n),1));g.computeBoundingBox()
   let mesh=new T.Mesh(g,mat)
   mesh.receiveShadow=true;mesh.castShadow=meshes.some(m=>m.castShadow);p.add(mesh)
 }
}

