// Original branch geometry and cutout leaf clusters. Instances follow
// the same pivot and fall quaternion as their corresponding campus trees.
function createGrove({parent,tex,clock,eye}){
 let seed=2903
 const rng=()=>((seed=seed*16807%2147483647)/2147483647)
 const trees=[...trunks,...flowerTrees],count=trees.length
 const oldTrees=new Map()
 for(const a of trees){
  const g=a.g
  if(!oldTrees.has(g))oldTrees.set(g,{original:g.index,used:new Uint8Array(g.attributes.position.count)})
  oldTrees.get(g).used.fill(1,a.start/3,a.end/3)
 }
 for(const record of oldTrees.values()){
  const {original,used}=record
  const ii=original.array.filter(v=>!used[v])
  if(ii.length%3)throw Error('Invalid tree triangle range')
  record.cut=new T.BufferAttribute(ii,1)
 }
 function leaves(type){
  const c=canvas(512,512)
  const pine=type===1,pink=type===2
  const boughs=pine?26:19
  c.lineCap='round'
  function line(x,y,X,Y,w,color){
   c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=color;c.stroke()
  }
  function leaf(x,y,rot,sz,lit){
   c.save();c.translate(x,y);c.rotate(rot);c.scale(sz,sz)
   c.beginPath();c.moveTo(-1,0)
   c.quadraticCurveTo(-.12,pine?-.18:-.89,1,-.08)
   c.quadraticCurveTo(.25,pine?.13:.6,-1,0)
   c.fillStyle=pink&&rng()<.63?'hsl('+(342+rng()*26)+',58%,'+(50+lit*.47)+'%)':
    'hsl('+(pine?124+rng()*26:76+rng()*34)+','+(32+rng()*19)+'%,'+lit+'%)'
   c.fill()
   if(!pine&&lit>37)line(-.67,-.06,.7,-.1,.05,'#fff4bb78')
   c.restore()
  }
  for(let j=0;j<boughs;j++){
   const angle=j*2.4,rad=89+rng()*91
   const u=256+cos(angle)*rad,v=250+sin(angle)*rad
   line(256,pine?498:325,u,v,3,'#483d30')
   for(let k=0;k<17;k++){
    const a=rng()*2*pi,r=(20+rng()*60),x=u+cos(a)*r,y=v+sin(a)*r*.88
    line(u,v,x,y,1.18,'#433927')
    for(let i=0;i<9;i++){
     const dx=(rng()-.5)*42,dy=(rng()-.5)*43
     const tone=(pine?12:18)+rng()*(pine?20:25)+(240-y)*.04
     leaf(x+dx,y+dy,a+(rng()-.5)*2,6+rng()*9,tone)
    }
   }
  }
  const map=new T.CanvasTexture(c.canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=3
  const mat=new T.MeshStandardMaterial({map,alphaTest:.36,side:T.DoubleSide,roughness:.97})
  mat.onBeforeCompile=shader=>{
   shader.uniforms.breeze=clock;shader.uniforms.glance=eye
   shader.vertexShader='uniform float breeze; varying vec3 branchPt;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec3 site=instanceMatrix[3].xyz;
    transformed.x+=.019*sin(breeze*1.6+site.x*.31+site.z*.17+position.y*3.)*(position.y+.58);
    branchPt=(instanceMatrix*vec4(transformed,1.)).xyz;`)
   shader.fragmentShader='varying vec3 branchPt;uniform vec3 glance;\n'+shader.fragmentShader.replace('#include <alphatest_fragment>',`
    vec3 ray=cameraPosition-glance;
    float along=dot(branchPt-glance,ray)/max(dot(ray,ray),.01);
    if(along>.025&&along<1.12&&length(branchPt-glance-along*ray)<3.25)discard;
    #include <alphatest_fragment>`)
  }
  return mat
 }
 function mesh(g,m,n){
  const obj=new T.InstancedMesh(g,m,n)
  obj.frustumCulled=false;obj.castShadow=obj.receiveShadow=true;obj.count=0;parent.add(obj);return obj
 }
 const bark=new T.MeshStandardMaterial({map:tex.bark,color:0xb89e82,roughness:1})
 const limbs=mesh(new T.CylinderGeometry(.51,1,1,9),bark,count*13)
 const clusters=[0,1,2].map(i=>mesh(plane,leaves(i),count*14))
 const temp=new T.Object3D(),tint=new T.Color(),up=new V(0,1,0)
 const identity=new T.Quaternion()
 const world=new T.Matrix4(),local=new T.Matrix4(),one=new V(1,1,1),delta=new V()
 for(const tree of trees){
  const group=[],kind=tree.needle?1:tree.pink?2:0,mesh=clusters[kind]
  const x=tree.x,z=tree.z,h=tree.height,r=tree.crown
  function add(m,c){
   const n=m.count++
   temp.updateMatrix()
   group.push([m,n,temp.matrix.clone()])
   m.setColorAt(n,tint.copy(c))
  }
  function branch(a,b,r){
   temp.position.copy(a).lerp(b,.5)
   const span=b.clone().sub(a)
   temp.scale.set(r,span.length(),r)
   temp.quaternion.setFromUnitVectors(up,span.normalize())
   add(limbs,tint.setRGB(1,1,1))
  }
  branch(new V(),new V(.04,h*(kind===1?1.25:.91),.07),tree.w*.93)
  const base=kind===2?new T.Color(1,.87,.71):new T.Color(.84+rng()*.32,.78+rng()*.18,.71+rng()*.29)
  for(let j=0;j<9;j++){
   const a=j*2.4+rng()*.35,f=j/8
   const radius=r*(kind===1?.76-.58*f:.65-.31*f)
   const height=h*(kind===1?.43+.82*f:.57+.54*f)+rng()*.55
   const X=cos(a)*radius,Z=sin(a)*radius
   branch(new V(.01,height-h*.25,0),new V(X,height,Z),tree.w*(.35-f*.23))
   const k=kind===1?1.52-f*.94:1.29
   temp.position.set(X*.88,height+.24,Z*.88)
   temp.rotation.set((rng()-.5)*1.47,a+.73,rng()*.65-.31,'YXZ')
   temp.scale.set(r*k,r*k*(kind===1?.85:1.18),1)
   add(mesh,tint.copy(base).multiplyScalar(.77+f*.51))
  }
  for(let j=0;j<4;j++){
   temp.position.set(0,h*(kind===1?.84:.83),0)
   temp.scale.set(r*(kind===1?.97:1.77),h*(kind===1?1.25:1.07),1)
   temp.rotation.set(.13,j*pi*.25,.1,'YXZ')
   add(mesh,tint.copy(base))
  }
  tree.moveRig=(q,dx,dy,dz)=>{
   world.compose(delta.set(x+dx,dy,z+dz),q,one)
   for(const [m,n,mat] of group)m.setMatrixAt(n,local.multiplyMatrices(world,mat))
   limbs.instanceMatrix.needsUpdate=mesh.instanceMatrix.needsUpdate=true
  }
  tree.moveRig(identity,0,0,0)
 }
 return on=>{for(const [g,record] of oldTrees)g.setIndex(on?record.cut:record.original)}
}
