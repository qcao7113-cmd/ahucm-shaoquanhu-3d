// Realism is a reversible art set. It never restarts the simulation.
function createRealism({ui,root,camera,clock,eye,terrain,district,cloudsDrift,characters,vehicles,mk,B,S,beam3,piece,bakeRigid,clip}){
 const dedicated=document.body.hasAttribute('data-realism')
 const key='sq.visual.1',pack=new T.Group(),tex={},sets=[],uniforms={rTime:clock,rDusk:{value:0},rTorch:{value:0},rSky:{value:null}}
 root.add(pack);pack.visible=false
 let active=false,wanted=false,dusk=false,flashlight=false,assignTrees,assignClothes,dome,haze,rain,pools,loading
 if(dedicated)wanted=true
 else try{wanted=localStorage.getItem(key)==='weathered'}catch{}
 function preload(){
  if(loading)return loading
  const loader=new T.TextureLoader()
  loading=Promise.all(Object.entries(campusSurfaces).map(async ([name,url])=>{
   const map=await loader.loadAsync(url)
   if(!name.endsWith('N'))map.colorSpace=T.SRGBColorSpace
   map.wrapS=map.wrapT=T.RepeatWrapping
   map.anisotropy=4
   tex[name]=map
   uniforms['r'+name.charAt(0).toUpperCase()+name.slice(1)]={value:map}
  }))
  return loading
 }
 function build(){
  if(dome)return
  const applied=new Map()
  function bind(o,role){
   if(!o.isMesh||!o.material.isMeshStandardMaterial||o.material.transparent||o.material.alphaTest>0||o.material.fog===false)return
   const m=o.material
   if(!applied.has(m))applied.set(m,new Map())
   const cache=applied.get(m)
   if(!cache.has(role))cache.set(role,makeSurface(m,role,uniforms))
   sets.push([o,m,cache.get(role)])
  }
  const glass=new Set(panes.values())
  model.traverse(o=>{
   if(!o.isMesh)return
   if(o.material===terrain)bind(o,'land')
   else if(glass.has(o.material)||o.material.vertexColors)bind(o,'wall')
  })
  bind(district.land,'land')
  district.street.traverse(o=>{if(o.isMesh&&!o.material.map)bind(o,'wall')})
  assignClothes=createOutfits({characters,mk,B,S,beam3,piece,bakeRigid,uniforms})
  for(const obj of [...vehicles,...characters.map(a=>a.o)]){
   obj.traverse(o=>{if(o.isMesh&&!o.material.map)bind(o,'kit')})
  }
  assignTrees=createGrove({parent:pack,tex,clock,eye})
  const mat=new T.MeshBasicMaterial({side:T.BackSide,depthWrite:false,fog:false,map:tex.clouds})
  // Blend the sky photograph down into the actual atmospheric colour.
  // The skyline used to appear as white cut-outs in front of a grey sky.
  const horizon={value:new T.Color()}
  mat.userData.horizon=horizon
  mat.onBeforeCompile=s=>{
   s.uniforms.horizonColour=horizon
   s.fragmentShader='uniform vec3 horizonColour;\n'+s.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    float rise=smoothstep(.486,.571,vMapUv.y);
    diffuseColor.rgb=mix(horizonColour,diffuseColor.rgb*1.18,rise);
   `)
  }
  dome=new T.Mesh(new T.SphereGeometry(1160,72,32),mat)
  dome.renderOrder=-6;dome.frustumCulled=false;pack.add(dome)
  const lights=[...lanternLocations,...district.lights]
  const c=canvas(128,128),fade=c.createRadialGradient(64,64,0,64,64,64)
  fade.addColorStop(0,'#ffdc98c4');fade.addColorStop(.3,'#ffa85080');fade.addColorStop(1,'#ffaf4f00')
  c.fillStyle=fade;c.fillRect(0,0,128,128)
  const lampMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(c.canvas),transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.6})
  pools=new T.InstancedMesh(plane,lampMat,lights.length)
  const temp=new T.Object3D()
  lights.forEach(([x,y,z],i)=>{
   temp.position.set(x,.088,z);temp.rotation.x=-pi/2
   temp.scale.set(y*2.58,y*2.58,1);temp.updateMatrix();pools.setMatrixAt(i,temp.matrix)
  })
  clip(lampMat);pack.add(pools)
  function weather(n,drop){
   const g=new T.BufferGeometry(),pts=[]
   for(let i=0;i<n;i++){
    const x=Math.random()*116-58,y=Math.random()*56,z=Math.random()*116-58
    pts.push(x,y,z)
    if(drop)pts.push(x+.18,y+.94,z+.03)
   }
   g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
   const m=drop?new T.LineBasicMaterial({color:0xc8dee4,transparent:true,opacity:.18,depthWrite:false}):new T.PointsMaterial({size:.093,color:0xffd5a7,transparent:true,opacity:.54,depthWrite:false})
   const o=drop?new T.LineSegments(g,m):new T.Points(g,m)
   o.frustumCulled=false;pack.add(o)
   m.onBeforeCompile=s=>{
    s.uniforms.tWind=clock
    s.vertexShader='uniform float tWind;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     transformed.y=mod(transformed.y-tWind*${drop?'49.7':'1.6'},56.)-18.;
     transformed.x+=${drop?'transformed.y*.18':'sin(position.z+tWind)*.82'};
    `)
   }
   return o
  }
  rain=weather(1760,true);haze=weather(230,false)
 }
 function set(on){
  if(on)build()
  active=pack.visible=on
  cloudsDrift.visible=!on
  for(const [o,base,real] of sets)o.material=on?real:base
  assignTrees?.(on);assignClothes?.(on)
  ui.classList.toggle('realism',on)
  renderer.shadowMap.needsUpdate=true
 }
 function light(evening){
  dusk=evening
  hemi.groundColor.set(active?dusk?0x465360:0x827b72:0xd6e2e9)
  if(!active){
   sun.position.set(dusk?570:-390,dusk?310:625,dusk?380:320)
   sun.color.set(dusk?0xffbb6e:0xfff0d7);sun.intensity=dusk?3.1:2.24
   hemi.intensity=dusk?1.31:1.83;hemi.color.set(dusk?0xffe2dc:0xfffdf4)
   return
  }
  uniforms.rDusk.value=dusk?1:0
  uniforms.rSky.value=dome.material.map=dusk?tex.sunset:tex.clouds
  dome.material.color.set(dusk?0x968da4:0xe9f7ff)
  dome.rotation.y=dusk?-.45:.3
  sun.position.set(dusk?585:-529,dusk?250:565,dusk?330:218)
  sun.color.set(dusk?0xffac65:0xffedce);sun.intensity=dusk?1.46:2.72
  hemi.intensity=dusk?1.16:2.18;hemi.color.set(dusk?0xadc4e4:0xdeecff)
  scene.fog=new T.FogExp2(dusk?0x757b8b:0xb8d3e7,dusk?.00321:.00145)
  dome.material.userData.horizon.value.copy(scene.fog.color)
  pools.visible=rain.visible=dusk
  haze.visible=!dusk
  renderer.shadowMap.needsUpdate=true
 }
 function frame(preview){
  if(!active)return
  uniforms.rTorch.value=flashlight&&!preview?1:0
  dome.position.copy(camera.position)
  rain.position.copy(camera.position);haze.position.copy(camera.position)
 }
 function store(on){wanted=on;if(!dedicated)try{localStorage.setItem(key,on?'weathered':'classic')}catch{}}
 function toggleTorch(){flashlight=!flashlight;return flashlight}
 return {set,preload,light,frame,toggleTorch,store,get wanted(){return wanted},get active(){return active}}
}
