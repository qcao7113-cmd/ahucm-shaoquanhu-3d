// The waterline stays in the same coordinates as the ground and mini-map.
function createLake({root,mk,B,S,piece,beam3,bakeRigid,tag,player,human,wet,input,clock,note,tone,ui,cam,bridge,board,ashore,dry}){
 const harbour=mk(root),boat=mk(harbour),hull=mk(boat),pier=mk(harbour,548,0,222)
 const mast=0xf2eada,navy=0x173f54,foam=0xebfbf9,rust=0xc76435,teak=0xb88759
 const window=0x356376
 const home=new V(548,0,181.25),P=player.position
 let sailing=false,swimming=false,angle=0,speed=0,rudder=0,bob=0,lift=0,waveAge=0
 // Paired transverse sections narrow towards the bow and ride above a red keel.
 function plank(rows,c){
  const p=[],idx=[]
  for(const [z,w,y,b,h] of rows)p.push(-w,y,z,w,y,z,-b,h,z,b,h,z)
  for(let j=0;j<rows.length-1;j++){
   const n=j*4
   for(const [a,b] of [[0,1],[1,3],[3,2],[2,0]])idx.push(n+a,n+b,n+4+a,n+4+a,n+b,n+4+b)
  }
  const n=rows.length*4-4
  idx.push(0,2,1,2,3,1,n,n+1,n+2,n+1,n+3,n+2)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx)
  const non=g.toNonIndexed();non.computeVertexNormals()
  piece(hull,non,c,0,0,0,1,1,1)
 }
 const sections=[[-17.1,.13],[-15.4,2.29],[-11.67,4.12],[-7.2,4.76],[8.6,4.76],[13.85,4.32],[15.1,3.7]]
 for(const [lo,hi,c,s,t] of [[-.9,.48,rust,.78,.89],[.48,2.69,navy,.89,1],[2.69,2.94,foam,1,1.02],[2.94,3.12,teak,1.02,1.01]])
  plank(sections.map(([z,w])=>[z,w*s,lo,w*t,hi]),c)
 B(hull,mast,0,4.65,.31,7.83,3.31,21.16)
 B(hull,window,0,5.03,-10.3,7.58,2.06,.18).rotation.x=.19
 for(let j=-1;j<=1;j++)B(hull,foam,j*1.85,5.03,-10.41,.15,2.1,.19).rotation.x=.19
 B(hull,foam,0,6.5,.28,9.18,.52,22.6)
 B(hull,navy,0,6.76,.28,9.25,.16,22.69)
 B(hull,teak,0,6.91,.34,9.05,.16,22.42)
 B(hull,mast,0,8.09,-4.74,6.8,2.35,7.26)
 B(hull,window,0,8.95,-4.74,6.99,1.49,7.41)
 B(hull,foam,0,9.88,-4.74,7.7,.37,8.41)
 B(hull,navy,0,10.13,-4.74,7.73,.14,8.48)
 for(let z of [-8.5,-1.02])for(let j=-2;j<=2;j++)B(hull,foam,j*1.68,8.89,z,.13,1.68,.13)
 for(let k of [-1,1]){
  for(let j=0;j<10;j++){
   B(hull,window,k*3.93,5.2,-8.94+j*2.03,.12,1.72,1.73)
   B(hull,0x6e9eb0,k*3.99,5.7,-8.94+j*2.03,.043,.34,1.64)
   B(hull,0xf7edd6,k*4.45,4.61,-9.04+j*2.07,.099,3.12,.095)
  }
  for(let j=0;j<4;j++)B(hull,foam,k*3.54,8.87,-8.22+j*2.32,.14,1.72,.11)
  for(let i=1;i<sections.length;i++){
   const [z,w]=sections[i],[Z,W]=sections[i-1]
   for(let y of [3.72,4.26])beam3(hull,foam,[k*w,y,z],[k*W,y,Z],.054)
   const count=Math.ceil((z-Z)/2.17)
   for(let j=0;j<count;j++)B(hull,mast,k*(w+(W-w)*j/count),3.69,z+(Z-z)*j/count,.085,1.19,.085)
  }
  for(let j=0;j<12;j++){
   B(hull,foam,k*4.42,7.53,-10.5+j*1.95,.081,1.2,.084)
   if(j%3===0)B(hull,0x1f2731,k*4.73,1.71,-8+j*1.83,.53,1.79,.66)
  }
  for(let y of [7.61,8.11])B(hull,mast,k*4.42,y,.26,.091,.092,21.63)
  for(let j=0;j<3;j++){
   const z=1.36+j*3.18
   B(hull,0xdb9559,k*2.79,7.55,z,1.84,.33,1.78)
   B(hull,0xba6945,k*3.46,8,z,.24,1.26,1.86)
  }
  for(let z of [-7,7.36]){
   const loop=piece(hull,geom('lifeRing',()=>new T.TorusGeometry(.58,.137,6,20)),0xff6b2b,k*4.53,5.06,z,1,1,1)
   loop.rotation.y=pi/2
   for(let t of [-1,1])B(hull,0xf8eade,k*4.54,5.06+t*.56,z,.31,.21,.31)
  }
  tag(boat,'少 荃 湖  06',k*4.69,1.73,-3.6,5.41,1.03,k*pi/2,'#153b50')
  B(hull,k===1?0x4ff6ae:0xff5843,k*3.2,10.31,-8,.36,.31,.38)
 }
 B(hull,navy,0,8.64,1.01,2.31,3.47,2.92)
 B(hull,rust,0,10.13,1.01,2.43,1.14,3.06)
 B(hull,0x263643,0,10.82,1.01,2.46,.25,3.1)
 B(hull,mast,0,11.49,-4.17,.14,2.89,.17)
 B(hull,mast,0,12.58,-4.17,3.29,.19,.28)
 S(hull,0xf2ece3,0,11,-6,.7,.66,.7)
 for(let j=0;j<10;j++)B(hull,teak,2.48,3.27+.371*j,13.62-.3*j,2,.2,.41)
 for(let j=-1;j<=1;j++)B(hull,window,j*2.48,5.12,10.94,2.1,1.94,.19)
 tag(boat,'少 荃 湖  ·  观 光 邮 轮',0,6.21,11.65,7.57,.98,0,'#17465b')
 bakeRigid(hull)
 B(pier,0x644129,0,.13,0,10.26,.28,50)
 for(let i=0;i<48;i++)B(pier,i%3?0xbe9167:0xb38356,0,.36,-24.22+i*1.032,10.01,.18,.986)
 for(let k of [-1,1]){
  for(let i=0;i<=8;i++)B(pier,0x614a34,4.88*k,1.12,-24+i*6,.38,2.85,.43)
  B(pier,0x9c683c,k*4.88,2.24,0,.22,.16,48)
  B(pier,navy,k*4.83,5.05,19,.47,10.11,.46)
  B(pier,0xffcc7d,k*4.83,10.47,19,.61,.88,.63)
 }
 B(pier,navy,0,8.49,19,12,2.72,.81)
 tag(pier,'少 荃 湖  |  游 船 码 头',0,8.51,19.43,11.6,2.11)
 bakeRigid(pier)
 const rippleMat=new T.MeshBasicMaterial({color:0xc7faff,side:T.DoubleSide,transparent:true,opacity:.66,depthWrite:false})
 const ripples=new T.InstancedMesh(new T.RingGeometry(.88,1,24),rippleMat,96)
 const dummy=new T.Object3D(),wake=[]
 ripples.frustumCulled=false;ripples.count=0;harbour.add(ripples)
 function foamAt(x,z,r,life){
  if(wake.length>=96)wake.shift()
  wake.push({x,z,r,life,d:life})
 }
 function drawFoam(dt){
  let n=0
  for(let f of wake){
   if((f.life-=dt)<=0)continue
   const t=1-f.life/f.d,r=f.r*(.12+sin(t*pi*.81))*Math.min(1,6-6*t)
   dummy.position.set(f.x,.16,f.z);dummy.rotation.set(-pi/2,0,t)
   dummy.scale.set(r,r*.76,1);dummy.updateMatrix()
   ripples.setMatrixAt(n,dummy.matrix);wake[n++]=f
  }
  ripples.count=wake.length=n
  if(n)ripples.instanceMatrix.needsUpdate=true
 }
 const ship={kind:'ship',o:boat,r:4.92,depth:15.88,height:10.75,name:'观光邮轮',onBreak(){ship.broken=clock()+16}}
 const dock={kind:'wood',o:pier,r:5.04,depth:24.9,height:.54,name:'木栈桥',onBreak(){dock.broken=clock()+18}}
 const onDock=(x,z)=>pier.visible&&Math.abs(x-548)<5.16&&Math.abs(z-222)<25.12
 function moor(){
  boat.visible=true;ship.demolished=ship.broken=false
  angle=speed=rudder=0;boat.rotation.set(0,0,0);boat.position.copy(home)
 }
 function reset(){
  sailing=swimming=false
  dock.broken=dock.demolished=false;pier.visible=human.o.visible=true
  ui.classList.remove('sailing','swimming')
  human.o.position.y=human.o.rotation.x=0
  wake.length=ripples.count=0;moor()
  lift=0;bridge.move(0)
 }
 function canSail(x,z,a){
  for(let dx of [-4.71,4.71])for(let dz of [-16,0,15.26]){
   const X=x+cos(a)*dx+sin(a)*dz,Z=z+cos(a)*dz-sin(a)*dx
   if(((X-548)/60.2)**2+((Z-16)/222)**2>.996||onDock(X,Z))return false
   if(Math.abs(Z-16)<13&&(lift<.98||Math.abs(X-548)>29.5))return false
  }
  return true
 }
 function prompt(){
  if(sailing)return '离船'
  if(P.y>3)return ''
  const at=onDock(P.x,P.z)||Math.hypot(P.x-548,P.z-245)<9
  if(boat.visible&&((at&&boat.position.distanceTo(home)<5)||P.distanceTo(boat.position)<17.5))return '驾驶邮轮'
  return at?'呼叫邮轮':''
 }
 function use(){
  if(sailing){
   if(Math.abs(boat.position.z-16)<39){note('驶出桥区再离船');return}
   sailing=false;speed=0;ui.classList.remove('sailing')
   if(boat.position.distanceTo(home)<16&&pier.visible){moor();P.set(548,0,202)}
   else P.set(boat.position.x+cos(angle)*7.55,0,boat.position.z-sin(angle)*7.55)
   human.o.visible=true;ashore(angle);tone(370,.16);return
  }
  if(!prompt())return
  if(prompt()==='呼叫邮轮'){moor();note('邮轮已靠岸，按 I 登船');return}
  swimming=false;human.o.rotation.x=human.o.position.y=0
  sailing=true;board(angle);ui.classList.remove('swimming');ui.classList.add('sailing')
  human.o.visible=false;P.copy(boat.position);P.y=0
  tone(143,.59);note('W S 航行　A D 转舵　Shift 加速　I 离船')
 }
 function step(dt,foot,air,pace,armed){
  const time=clock()
  if(ship.broken&&ship.broken<time)moor()
  if(dock.broken&&dock.broken<time){dock.broken=dock.demolished=false;pier.visible=true}
  const onWater=!sailing&&foot&&!air&&wet(P.x,P.z)&&P.y<1.2
  if(onWater!==swimming){
   swimming=onWater;ui.classList.toggle('swimming',swimming)
   if(swimming){tone(240,.22);note('游泳　Shift 加速　E 飞出水面');foamAt(P.x,P.z,3,1.58)}
   else{human.o.position.y=human.o.rotation.x=0;dry()}
  }
  const v=boat.position
  let target=sailing&&Math.abs(v.z-16)<111?1:0
  if(lift!==target){
   lift=clamp(lift+Math.sign(target-lift)*dt*.66,0,1)
   bridge.move(lift)
  }
  bob=sin(time*1.54)*.129+cos(time*2.1)*.072
  if(sailing){
   const down=k=>Number(input.has(k)),turn=Math.max(down('KeyA'),down('ArrowLeft'))-Math.max(down('KeyD'),down('ArrowRight'))
   const gas=Math.max(down('KeyW'),down('ArrowUp'))-Math.max(down('KeyS'),down('ArrowDown'))
   const vmax=down('ShiftLeft')||down('ShiftRight')?37:23
   const desired=down('Space')?0:gas>0?vmax:gas<0?-12:0
   speed+=(desired-speed)*(1-Math.exp(-dt*(down('Space')?2.4:gas?.72:.43)))
   rudder+=(turn-rudder)*(1-Math.exp(-dt*3.2))
   const a=angle+rudder*dt*(.35+Math.min(.46,Math.abs(speed)*.031))*(speed<-.75?-1:1)
   if(canSail(v.x,v.z,a))angle=a
   const x=v.x-sin(angle)*speed*dt,z=v.z-cos(angle)*speed*dt
   if(canSail(x,z,angle)){v.x=x;v.z=z}
   else{
    if(Math.abs(speed)>4){tone(97,.22);note('靠近岸边或桥墩，减速转舵')}
    speed*=-.16
   }
   P.copy(v);P.y=0
  }
  v.y=.11+bob
  boat.rotation.set(.009*sin(time*1.76)-speed*.00088,angle,sin(time*1.64)*.014+rudder*speed*.0022,'YXZ')
  waveAge-=dt
  if(swimming){
   const phase=time*(4.6+Math.abs(pace)*.23)
   human.o.position.y=(armed?-2.61:-1.43)+.12*sin(phase)
   human.o.rotation.x=armed?-.32:-.93
   for(const {arm,hand,k} of human.arms){
    if(armed&&k===1)continue
    arm.rotation.x=.5+sin(phase)*1.32*k;arm.rotation.z=k*(.85+.55*cos(phase)*k)
    hand.rotation.x=.58
   }
   for(const {leg,lower,k} of human.legs){leg.rotation.x=.36*sin(phase)*k;lower.rotation.x=-.27+.24*sin(phase)*k}
   if(waveAge<=0){waveAge=.16;foamAt(P.x,P.z,1.57,1.05)}
  }
  if(sailing&&waveAge<=0){
   for(let k of [-1,1])for(let i=0;i<2;i++){
    const u=k*(4.16+Math.random()),d=i?13.6:-9.76
    foamAt(v.x+u*cos(angle)+d*sin(angle),v.z-u*sin(angle)+d*cos(angle),1.35+Math.abs(speed)*.038,1.3)
   }
   waveAge=Math.abs(speed)>5?.088:.5
  }
  drawFoam(dt)
 }
 function camera(view,orbit){
  const a=angle+orbit+(view===1?pi:0)
  const r=view===3?-9.2:view===2?58:37
  cam.position.set(P.x+sin(a)*r,view===3?9.46+bob:view===2?44:19+bob,P.z+cos(a)*r)
  cam.lookAt(P.x-sin(a)*23,view===3?8.21:3.18,P.z-cos(a)*23)
  cam.fov=63;cam.updateProjectionMatrix()
 }
 return {boat,pier,ship,dock,use,reset,prompt,step,camera,onDock,canSail,get angle(){return angle},get speed(){return speed},get sailing(){return sailing},get swimming(){return swimming},get lift(){return lift}}
}
