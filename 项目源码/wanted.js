// Original paper spirits hunt the player while the campus alert is active.
// The timer advances on the same simulation clock as weapons and vehicles.
function createWanted({root,ui,mk,B,S,beam3,piece,bakeRigid,player,clock,solid,roof,contact,invincible,quiet,indoor,reduce,note,tone,sparks,defeat,award,camera}){
 const P=player.position,pool=[],active=[],unit=new V(0,1,0)
 let heat=0,rank=0,hp=100,last=-1e4,next=0,immune=0,seq=0,defeated=0
 const panel=document.createElement('div')
 panel.id='wanted';panel.hidden=true
 panel.innerHTML='<div><b>警戒</b><strong></strong><span></span></div><div class="alertGauge"><i></i></div><div class="threat"><b></b><span></span></div>'
 ui.append(panel)
 const [label,stars,counter,bar,health,status]=panel.querySelectorAll('b,strong,span,i')
 const level=v=>v>=74?3:v>=40?2:v>=16?1:0
 function updateHUD(){
  panel.hidden=heat<=0||quiet()
  if(panel.hidden)return
  panel.dataset.rank=String(rank)
  label.textContent=rank?'通缉':'警戒'
  stars.textContent=rank?'★'.repeat(rank)+'☆'.repeat(3-rank):''
  counter.textContent=rank?'追缉灵 × '+active.length:'破坏 '+Math.ceil(heat)+' / 16'
  bar.style.width=Math.min(100,heat/(rank===3?100:rank===2?74:rank===1?40:16)*100)+'%'
  health.textContent=invincible()?'无敌':('生命 '+hp)
  status.textContent=indoor()?'室内暂避':clock()-last>7?'警戒消退中':rank?'击败追缉灵可降星':'继续破坏将触发通缉'
 }
 function clear(){
  for(const a of active)a.o.visible=false
  active.length=0
 }
 function setHeat(n){
  heat=clamp(n,0,100)
  const prev=rank
  rank=level(heat)
  if(rank>prev){
   note('通缉 '+('★'.repeat(rank))+'　·　追缉灵出动')
   tone(312,.24);tone(513,.22,.18)
   next=clock()
  }else if(!rank&&prev){
   note('已解除通缉');tone(620,.18);clear()
  }
  updateHUD()
 }
 function damage(kind){
  if(quiet())return
  last=clock()
  setHeat(heat+({building:21,gate:14,car:10,person:6,tree:4,road:3,glass:2,metal:3,wood:3}[kind]||3))
 }
 const ivory=0xf3e2ba,ink=0x231c36,red=0xc34346,gold=0xffb751
 const redEye=new T.MeshBasicMaterial({color:0xff5750})
 const flame=new T.MeshBasicMaterial({color:0xffb557,transparent:true,opacity:.83})
 const lilac=new T.MeshBasicMaterial({color:0xc59bff})
 const core=geom('spiritShell',()=>new T.IcosahedronGeometry(1,1))
 const shard=geom('spiritShard',()=>new T.OctahedronGeometry(.96))
 const ring=geom('spiritRing',()=>new T.TorusGeometry(1,.044,6,29))
 const nearP=new V()
 function make(){
  const o=mk(root),coat=mk(o),body=mk(coat),eyes=[],wings=[],halo=mk(coat,0,2.02,0)
  o.visible=false
  piece(body,core,0x433364,0,1.63,0,1.46,1.76,1.12)
  piece(body,core,ink,0,2.02,.3,1.29,1.18,1)
  B(body,ivory,0,2.09,1.17,2.29,1.54,.28)
  B(body,ink,0,2.18,1.36,2.11,.79,.18)
  B(body,red,0,1.19,1.19,1.97,.39,.27)
  piece(body,shard,gold,0,2.85,1.28,.35,.41,.22)
  for(const k of [-1,1]){
   piece(body,shard,ivory,k*1.05,3.13,.02,.49,1.13,.52).rotation.z=-k*.48
   piece(body,shard,red,k*1.4,3.76,.02,.23,.44,.24).rotation.z=-k*.48
   B(body,gold,1.04*k,1.96,1.21,.11,1.84,.13)
   const eye=piece(coat,shard,redEye,k*.49,2.14,1.49,.424,.223,.17)
   eye.rotation.z=k*.28;eyes.push(eye)
   const wing=mk(coat,k*1.24,2,0)
   for(let i=0;i<3;i++){
    const x=(.97-i*.11)*k
    B(wing,i===2?red:ivory,x,-i*.479,-.28,2.24-i*.35,.45,.19).rotation.z=k*(.46-i*.137)
    B(wing,gold,x,-i*.479,-.14,1.52-i*.29,.098,.086).rotation.z=k*(.46-i*.137)
   }
   bakeRigid(wing);wings.push(wing)
   piece(body,shard,0x7e56b4,k*.78,.46,0,.43,.69,.39).rotation.z=k*.39
  }
  bakeRigid(body)
  piece(coat,shard,lilac,0,.27,0,.6,.75,.61)
  piece(halo,ring,lilac,0,0,-.87,2.18,2.18,2.18)
  for(let j=0;j<4;j++)piece(halo,shard,flame,2.18*sin(j*pi/2),2.18*cos(j*pi/2),-.87,.24,.24,.31)
  const gauge=mk(o,0,5.12,0)
  B(gauge,ink,0,0,0,3.64,.33,.18)
  const life=B(gauge,redEye,0,.01,.11,3.46,.19,.14)
  const a={o,coat,halo,wings,gauge,life,r:1.49,height:3.82,kind:'spirit',name:'追缉灵',
   onHit(amount,p,w){
    if(!o.visible||a.dead)return
    a.hp=Math.max(0,a.hp-amount)
    a.flash=.19;a.strike=0;a.ready=clock()+.54
    life.scale.x=3.46*a.hp/a.max
    life.position.x=(life.scale.x-3.46)/2
    sparks(p,'spirit',10,1.6);tone(733,.046)
    if(a.hp)return
    a.dead=true;o.visible=false
    active.splice(active.indexOf(a),1)
    sparks(o.position.clone().addScaledVector(unit,2),'spirit',42,2.7)
    tone(320,.17);tone(817,.19,.1)
    defeated++;award(3)
    note('击退追缉灵　+3 校园币')
    next=Math.max(next,clock()+3.7)
    setHeat(heat-11)
   }}
  pool.push(a)
  return a
 }
 function spawn(){
  const a=pool.find(m=>!m.o.visible)||make()
  const q=a.o.position
  a.seed=++seq
  for(let i=0;i<13;i++){
   const theta=(i+seq)*2.4,r=24+(seq%4)*4
   const x=clamp(P.x+r*sin(theta),-557,655),z=clamp(P.z+r*cos(theta),-603,608)
   const y=Math.max(1.25,P.y+2)
   if(!solid(x,z,y,2,4.22,false)){q.set(x,y,z);break}
   if(i===12)q.set(x,roof(x,z,200,2)+1,z)
  }
  a.dead=false;a.hp=a.max=3+rank;a.age=a.flash=a.strike=0;a.ready=clock()+1.4
  a.o.visible=true;a.life.position.x=0;a.life.scale.x=3.46
  active.push(a);sparks(q,'spirit',14,1.1)
 }
 function assist(from,dir,weapon){
  const max=[38,93,61,72][weapon]
  let best=Infinity,target=null
  for(const a of active){
   const v=nearP.copy(a.o.position).addScaledVector(unit,1.96).sub(from)
   const d=v.length(),angle=v.dot(dir)/(d||1)
   if(d>max||d>6&&angle<.45)continue
   const score=d*(1.34-angle*.81)
   if(score>=best)continue
   const point=v.add(from).clone()
   if(contact(from,point))continue
   target=point;best=score
  }
  return target
 }
 function step(dt){
  const now=clock()
  if(!heat&&!active.length&&hp===100)return
  if(quiet()||indoor()){
   clear()
   if(!quiet()&&now-last>7)setHeat(heat-dt*1.5)
   updateHUD();return
  }
  if(now-last>7)setHeat(heat-dt*(rank?2.28:3.6))
  if(!rank){
   if(!heat&&hp<100)hp=100
   updateHUD();return
  }
  if(active.length<rank*2&&now>=next){
   spawn()
   next=now+.69
  }
  while(active.length>rank*2)active.pop().o.visible=false
  // A pair attacks while the others circle further out. Keep the player's
  // sightline clear and bring the next pair in after each attack cycle.
  const az=Math.atan2(camera.position.x-P.x,camera.position.z-P.z)+pi
  const lead=2*(Math.floor((active[0]?.age||0)/6.5)%rank)
  for(const [i,a] of active.entries()){
   const q=a.o.position
   a.age+=dt
   if(q.distanceTo(P)>187){q.lerp(P,.78);q.y=roof(q.x,q.z,200,2)+2}
   const dx=P.x-q.x,dz=P.z-q.z,d=Math.hypot(dx,dz)||.001
   const slot=(i+lead)%active.length,row=slot>>1,k=slot%2?1:-1
   const theta=az+k*([1.13,.38,1.22][row]+.113*sin(a.age*1.2+a.seed))
   const radius=[4.32,10.7,12.34][row]
   let vx=dx+sin(theta)*radius,vz=dz+cos(theta)*radius
   for(const other of active){
    if(other===a)continue
    const u=q.x-other.o.position.x,v=q.z-other.o.position.z,dist=Math.hypot(u,v)||.01
    if(dist<5.6){const f=(5.6-dist)*1.65/dist;vx+=u*f;vz+=v*f}
   }
   const step=Math.min(dt*4.1,dt*(8+rank*1.56+Math.min(22,d*.23))/(Math.hypot(vx,vz)||1))
   const x=q.x+vx*step,z=q.z+vz*step
   const top=roof(x,z,200,1.68)
   const y=Math.max(P.y+.96+row*1.21+.43*sin(a.age*2.13+a.seed),top+1.05)
   q.y+=clamp(y-q.y,-dt*18,dt*23)
   if(q.y>=top+.04&&!solid(x,z,q.y,1.51,3.81,false)){q.x=x;q.z=z}
   a.flash=Math.max(0,a.flash-dt)
   a.o.rotation.y=Math.atan2(dx,dz)
   a.o.scale.setScalar(Math.min(1,a.age*3.8))
   a.halo.rotation.z=a.age*1.76
   a.coat.rotation.z=.087*sin(a.age*3)+a.flash*1.37
   for(let i=0;i<2;i++)a.wings[i].rotation.z=(i?1:-1)*(.27+.48*sin(8*a.age))
   const reach=d<5.38&&Math.abs(q.y-P.y)<4.81
   if(reach&&now>a.ready&&!a.strike)a.strike=now+.54
   a.halo.scale.setScalar(a.strike?1.26+.15*sin(now*36):1)
   a.coat.position.z=a.strike?Math.max(0,1.41-(a.strike-now)*6):0
   if(!a.strike||now<a.strike)continue
   a.strike=0;a.ready=now+1.9
   if(!reach||now<immune||contact(q.clone().addScaledVector(unit,1.87),P.clone().addScaledVector(unit,2.02)))continue
   immune=now+.95
   sparks(P.clone().addScaledVector(unit,2.1),'spirit',13,1.32)
   if(invincible())continue
   const loss=reduce(9+rank*3)
   hp=Math.max(0,hp-loss);tone(104,.14)
   if(loss)note('追缉灵击中　−'+loss+' 生命')
   if(!hp){reset();defeat();return}
  }
  updateHUD()
 }
 function reset(){
  clear()
  defeated=rank=heat=seq=immune=next=0;hp=100;last=-1e4
  updateHUD()
 }
 return {damage,reset,step,active,assist,clear,get rank(){return rank},get heat(){return heat},get hp(){return hp},get defeated(){return defeated}}
}
