// Traffic has its own lanes, braking distances and hit state. The driving
// challenges keep the original clear course, regardless of traffic density.
function createTraffic({root,mk,B,S,beam3,bakeRigid,piece,shadowOf,player,crowd,knock,tone,drive,clock,npcBus,physics}){
 const cars=[],palette=[0x365774,0xf6f1e4,0x25333e,0xd5c5a3,0xac4334,0x388079,0x98a1a6,0xf8ca61]
 // Stack rounded horizontal sections. Individual widths, rake and end offsets
 // keep the nose, windscreen, shoulders and tailgate inside the rigid body.
 function loft(key,sections){
  return geom('traffic-'+key,()=>{
   const points=[],ix=[],n=20
   for(const [j,[y,w,front,rear,r,camber=0]] of sections.entries()){
    for(let quadrant=0;quadrant<4;quadrant++){
     const a=quadrant*pi/2,cx=quadrant===0||quadrant===3?w-r:-w+r,cz=quadrant<2?rear-r:front+r
     for(let k=0;k<=4;k++){
      const t=a+pi*k/8,x=cx+r*cos(t),z=cz+r*sin(t)
      points.push(x,y+camber*(1-(x/w)**2),z)
     }
    }
    if(!j)continue
    for(let k=0;k<n;k++){
     const p=(j-1)*n+k,q=(j-1)*n+(k+1)%n
     ix.push(p,p+n,q,q,p+n,q+n)
    }
   }
   const t=(sections.length-1)*n
   for(let i=1;i<n-1;i++)ix.push(0,i,i+1,t,t+i+1,t+i)
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(points,3))
   g.setIndex(ix);g.computeVertexNormals();return g
  })
 }
 function car(col,i){
  const o=mk(root),cab=mk(o),van=i%5===1,sport=!van&&i%3===0
  const h=van?4.12:sport?3.18:3.37,shape=van?'van':sport?'fast':'hatch'
  const tint=van?0x294152:0x30495b,black=0x19232c,trim=0xbbc2c4
  const shell=(part,c,profile)=>piece(cab,loft(shape+part,profile),c,0,0,0,1,1,1)
  const soft=(c,x,y,z,w,h,d)=>piece(cab,geom('streetRound',()=>new T.SphereGeometry(1,9,6)),c,x,y,z,w,h,d)
  shell('chassis',black,[[.47,1.93,-4.11,4.03,.65],[.62,2.12,-4.42,4.31,.57],[.9,2.18,-4.39,4.34,.48]])
  shell('body',col,[
   [.64,2.076,-4.24,4.22,.62],[.83,2.16,-4.48,4.44,.61],
   [1.13,2.21,-4.46,4.49,.55],[1.51,2.24,-4.38,4.41,.64],
   [1.7,2.19,-4.22,4.37,.65,.04],[1.86,2.114,-3.586,4.17,.6,.07],
   [2.02,2.066,-2.63,van?4.11:sport?3.38:3.68,.48,.065]
  ])
  const z0=van?-2.93:-2.55,z1=van?-1.94:-1.12,z2=van?4.128:sport?3.43:3.62,z3=van?3.91:sport?1.54:2.22
  const cap=van?1.929:1.737
  shell('glass',tint,[[1.98,2.061,z0,z2,.36],[2.17,2.023,z0+.18,z2-.12,.33],[h-.18,cap+.027,z1-.085,z3+.02,.39],[h-.061,cap,z1,z3,.34]])
  shell('top',col,[[h-.134,cap+.06,z1-.093,z3+.081,.42],[h,cap-.017,z1+.02,z3,.44,.05],[h+.076,cap-.3,z1+.35,z3-.25,.48,.05]])
  for(const k of [-1,1]){
   const start=[k*2.027,2.03,z0+.32],end=[k*cap,h-.06,z1+.279]
   beam3(cab,col,start,end,.087)
   beam3(cab,col,[k*2.024,2.03,z2-.33],[k*cap,h-.064,z3-.31],van?.128:.153)
   beam3(cab,trim,[k*2.063,2.031,z0+.33],[k*2.063,2.035,z2-.32],.04)
   for(const z of van?[-.41,2.16]:[.38]){
    beam3(cab,black,[k*2.021,2.073,z],[k*cap,h-.06,z+.07],.107)
    B(cab,0x505557,k*2.234,1.411,z,.012,.571,.042)
   }
   if(van)beam3(cab,0xa2aaac,[k*1.347,h+.14,-1.44],[k*1.347,h+.14,3.44],.078)
   soft(black,k*2.25,2.19,-1.58,.362,.147,.285)
   soft(col,k*2.27,2.24,-1.581,.354,.118,.297)
   soft(trim,k*2.333,2.206,-1.359,.211,.098,.073)
   B(cab,black,k*2.178,.805,0,.089,.151,4.15)
   B(cab,trim,k*2.228,.847,0,.021,.037,4.05)
   for(let v of [-1,1]){
    const z=v*2.835
    const circle=(c,x,r,thickness)=>piece(cab,geom('traffic-rim',()=>new T.CylinderGeometry(1,1,1,24)),c,k*x,.796,z,r,thickness,r).rotation.z=pi/2
    circle(0x12191c,2.197,.878,.128)
    circle(0x202126,2.115,.765,.497)
    circle(0xa3a9a7,2.36,.528,.06)
    circle(0x343b42,2.384,.445,.041)
    circle(0x9ea7af,2.418,.166,.063)
    for(let f=0;f<5;f++){
     const th=f*2*pi/5
     B(cab,0xd1d4d4,k*2.414,.796+.305*cos(th),z+.305*sin(th),.059,.359,.105).rotation.x=th+.17
    }
    soft(trim,k*2.222,1.734,1.11*v+.576,.06,.045,.261)
   }
   const lamp=(c,x,y,z,w,dy,d,turn)=>{const b=soft(c,x*k,y,z,w,dy,d);b.rotation.y=turn*k;return b}
   lamp(black,1.437,1.445,-4.333,.733,.231,.139,-.161)
   lamp(0xf2f0d6,1.442,1.468,-4.416,.601,.142,.106,-.161)
   lamp(0xffa239,1.924,1.495,-4.306,.122,.093,.113,-.22)
   lamp(0xee4326,1.61,1.528,4.344,.607,.2,.154,.24)
   lamp(0xff9180,1.536,1.593,4.44,.483,.048,.066,.217)
   lamp(black,1.468,.931,-4.432,.48,.133,.101,-.118)
   lamp(0xc6d1dd,1.457,.94,-4.513,.236,.033,.057,-.118)
   lamp(0xaeb0a8,1.436,.629,4.291,.236,.108,.122,.163)
  }
  B(cab,black,0,1.197,-4.439,1.834,.629,.11).rotation.x=.144
  for(let j=0;j<5;j++)B(cab,0x616869,0,.984+j*.115,-4.538+j*.012,1.78-j*.058,.031,.03)
  soft(trim,0,1.456,-4.541,.152,.142,.03)
  for(const k of [-1,1])B(cab,i%2?0x204877:0x458865,0,1.017,k*4.568,1.048,.324,.062)
  bakeRigid(cab);shadowOf(o,6.7,12.1)
  return o
 }
 const loops=[
  [[-349,-396],[441,-396],[441,396],[-341,396],[-341,-395]],
  [[-357,412],[457,412],[457,-412],[-357,-412]],
  [[-522,-523],[593,-523],[623,-491],[623,501],[578,543],[-499,543],[-522,519]],
  [[-292,303],[-307,292],[-307,-161],[-116,-161],[-116,128],[-63,175],[-63,303]],
  [[-177,505],[153,505],[153,438],[-177,438]],
  [[331,20],[331,181],[248,181],[247,20]]
 ]
 loops[0].shift()
 function lane(pts,count,speed){
  const points=[],segs=[]
  for(let i=0;i<pts.length;i++){
   const v=new V(pts[i][0],0,pts[i][1])
   const toward=j=>{
    let p=pts[(i+j+pts.length)%pts.length],d=new V(p[0],0,p[1]).sub(v)
    return d.setLength(Math.min(d.length()*.22,8)).add(v)
   }
   const a=toward(-1),b=toward(1)
   for(let j=0;j<=6;j++)points.push(a.clone().lerp(v,j/6).lerp(v.clone().lerp(b,j/6),j/6))
  }
  let len=0
  points.forEach((p,i)=>{
   const q=points[(i+1)%points.length],l=p.distanceTo(q)
   if(l>.01){segs.push({p,q,start:len,end:len+l,l,a:Math.atan2(p.x-q.x,p.z-q.z)});len+=l}
  })
  for(let i=0;i<count;i++){
   const id=cars.length,o=car(palette[(id*3+1)%palette.length],id)
   cars.push({kind:'car',name:'路过的汽车',o,segs,len,v:0,base:len*(i+.33)/count,speed:speed*(.92+.12*sin(id*39)),r:2.3,depth:4.5,height:id%5===1?4.2:3.5})
  }
 }
 ;[6,6,7,4,2,2].forEach((n,i)=>lane(loops[i],n,[23,21,27,11,9,10][i]))
 const shuttle={kind:'bus',o:npcBus.o,r:2.48,depth:4.53,height:5.7,name:'校园巴士'}
 const all=[...cars,shuttle]
 function place(a){
  const s=a.segs.find(s=>s.end>a.t)||a.segs[0]
  a.o.position.copy(s.p).lerp(s.q,(a.t-s.start)/s.l)
  a.o.rotation.y=s.a
 }
 function reset(){
  for(let a of all){
   a.o.visible=true;a.broken=0;a.hp=null;a.shake=0;a.o.rotation.x=a.o.rotation.z=0
   if(a!==shuttle){a.t=a.base;a.v=a.speed;place(a)}
  }
 }
 function step(dt,context){
  const now=clock(),p=player.position
  for(let a of all){
   if(a.broken){
    a.o.visible=true
    if(now<a.broken||p.distanceTo(a.o.position)<22)continue
    physics.repair(a)
    a.hp=null;a.broken=0;a.v=0
   }
   const q=a.o.position
   a.shake=Math.max(0,a.shake-dt)
   a.o.rotation.z=sin(a.shake*39)*a.shake*.14
   if(a===shuttle){a.o.visible=true;continue}
   const d=p.distanceTo(q),near=d<190
   a.o.visible=near&&(!context.racing||Math.abs(q.x)>330||Math.abs(q.z)>370)
   const vx=-sin(a.o.rotation.y),vz=-cos(a.o.rotation.y)
   const dx=p.x-q.x,dz=p.z-q.z,along=vx*dx+vz*dz,gap=Math.abs(vz*dx-vx*dz)
   let stop=near&&p.y<4&&along>0&&along<10+a.v*.57&&gap<4.46
   for(let b of cars)if(a!==b&&b.segs===a.segs&&!b.broken&&(b.t-a.t+a.len)%a.len<14)stop=true
   if(near)for(let n of crowd){
    if(!n.p.visible||n.fallen)continue
    const u=n.p.position.x-q.x,v=n.p.position.z-q.z,t=u*vx+v*vz
    if(t>0&&t<10+a.v*.55&&Math.abs(u*vz-v*vx)<2.84){stop=true;break}
   }
   a.v+=clamp((stop?0:a.speed)-a.v,-dt*30,dt*6.8)
   a.t=(a.t+dt*a.v)%a.len;place(a)
   if(!a.o.visible||context.assisted||context.racing||p.y>3.8||context.special)continue
   const r=context.radius,du=4.46+r-Math.abs(along),dv=2.26+r-gap
   if(du>0&&dv>0){
    const side=Math.sign(vz*dx-vx*dz)||1
    const nx=du<dv?vx*(Math.sign(along)||1):vz*side,nz=du<dv?vz*(Math.sign(along)||1):-vx*side
    const push=Math.min(du,dv,.95)
    if(!context.blocked(p.x+push*nx,p.z+push*nz,r)){p.x+=push*nx;p.z+=push*nz}
    a.v=0
    if(now>(a.cooldown||0)){
     a.cooldown=now+.45
     if(Math.abs(context.pace)>3){tone(96,.11);a.shake=.52;drive()}
    }
   }
  }
 }
 reset()
 return {cars,all,shuttle,reset,step}
}
