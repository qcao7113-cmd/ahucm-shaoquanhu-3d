// Each building has a persistent door and a schedule on the outdoor clock.
// A separate enclosed room high above the campus allows us to retain solid
// roofs and fracture physics on the campus model.
function createVenues({root,player,mk,B,S,beam3,piece,tag,bakeRigid,clock,walls,solidAt,stairY,wet,ui,tone,note,enter,exit,evening,upgrade,visitor,shopPause,shopResume,haircut}){
 const P=player.position,floor=230,doors=[],visits=new Set(),models=new Map(),visitors=[]
 const hall=mk(root),outside=mk(root)
 hall.position.y=floor;hall.visible=false
 let current=null,near=null,room=null,coins=30,stamp=0,powerUntil=0,shield=0,answer=0,task=null
 const palette={market:0x236555,tea:0x265149,food:0x9a4531,stock:0x407880,read:0x254752,sleep:0x756083,health:0x367d7a,art:0x705338,study:0x245d54,fit:0x35607c}
 const types=[
  [/茶社|咖啡/,'tea','点一杯饮品','香茗回甘，跑步加速 90 秒',6],
  [/食堂|小馆|烘焙/,'food','购买套餐','饱餐一顿，获得一次挑战护盾',8],
  [/商店/,'stock','购买能量包','电量充满，冲刺时长提升 2 分钟',10],
  [/图书馆|书屋/,'read','翻阅馆藏','收集一枚阅读印章',0],
  [/宿舍|旅社|公寓/,'sleep','休息到早晨或黄昏','休息完成，已切换日照',0],
  [/医院|护理/,'health','领取补给','下一场考试怪挑战减伤',0],
  [/展厅|馆$|影院|活动中心|工坊/,'art','参观展览','参观完成，获得一枚纪念章',0],
  [/教学|学院|研究生/,'study','课堂答题','答对获得 15 枚校园币',0],
  [/.*/,'fit','体能训练','跑步加速 90 秒',0]]
 function kind(b){return /健身/.test(b.name)?types[8]:types.find(a=>a[0].test(b.name))}
 const sticker=canvas(256,256)
 sticker.fillStyle='#153535';sticker.beginPath();sticker.arc(128,128,123,0,2*pi);sticker.fill()
 sticker.strokeStyle='#c5f8d9';sticker.lineWidth=10;sticker.stroke()
 sticker.fillStyle='#f3ffe8';sticker.fillRect(83,53,94,14);sticker.fillRect(83,53,14,146);sticker.fillRect(83,188,96,13);sticker.fillRect(165,53,14,45);sticker.fillRect(165,151,14,46)
 sticker.beginPath();for(const [x,y] of [[213,115],[158,115],[158,91],[115,127],[158,166],[158,140],[213,140]])sticker.lineTo(x,y);sticker.fill()
 const stampMat=new T.SpriteMaterial({map:new T.CanvasTexture(sticker.canvas),transparent:true,depthWrite:false})
 function findDoor(b){
  if(b.noDoor)return
  if(b.porch){
   const {x,z,nx,nz}=b.porch
   if(b.porch.stairs)return b.porch
   for(const k of [0,1.8,3.2,5,-1]){
    const X=x+nx*k,Z=z+nz*k
    if(!wet(X,Z,1)&&!solidAt(X,Z,0,1.02,4.32))return {x:X,z:Z,nx,nz}
   }
  }
  if(b.name==='图书馆'&&b.z!==34)return
  if(b.name==='图书馆'&&b.z===34)return {x:0,z:79,nx:0,nz:1}
  for(let side of [b.side||1,-(b.side||1),2,-2]){
   const front=Math.abs(side)===1,k=Math.sign(side),A=b.a+(front?0:pi/2)
   const nx=sin(A)*k,nz=cos(A)*k
   for(let shift of [0,.47,-.47,.77,-.77])for(let d of [3.12,5.85,8.32]){
    const u=(front?b.w:b.d)*shift,v=(front?b.d:b.w)+d
    const x=b.x+nx*v+cos(A)*u,z=b.z+nz*v-sin(A)*u
    if(Math.abs(z)>616||x< -565||x>665||wet(x,z,1)||solidAt(x,z,0,1.13,4.32))continue
    return {x,z,nx,nz}
   }
  }
 }
 for(const b of walls){
  if(!b.ranges||b.special||b.owner||b.name==='田径场看台')continue
  const pt=findDoor(b)
  if(!pt)continue
  for(const point of b.market?[pt,b.market]:[pt]){
   const sprite=new T.Sprite(stampMat)
   sprite.scale.setScalar(1.68);outside.add(sprite)
   const shop=point===b.market
   const d={...point,b,sprite,kind:kind(b),i:doors.length,name:shop?'地下超市':b.name,shop}
   d.phase=(d.i*7.33)%27
   doors.push(d)
  }
 }
 // Visitors use the same entry and exit schedule on both sides of a door.
 for(let i=0;i<14;i++)visitors.push(visitor(i))
 // Only one interior is active. Its three animated rigs can be shared and
 // registered with the style switch once, regardless of how many rooms are open.
 const hosts=[visitor(6),visitor(3),visitor(8),...b1Stalls.map((_,i)=>visitor(i+1))]
 hosts[0].p.scale.setScalar(1)
 for(const n of hosts){n.indoor=true;n.o=n.p}
 function phase(d){return (clock()+d.phase)%27}
 function updateOutside(eligible){
  near=null
  let best=9.84
  const display=[]
  for(let d of doors){
   const distance=Math.hypot(P.x-d.x,P.z-d.z)
   const open=!d.b.demolished&&!current&&distance<43&&(P.x-d.x)*d.nx+(P.z-d.z)*d.nz>-5
   d.sprite.visible=open&&eligible
   if(open){
    d.sprite.scale.setScalar(Math.min(1.79,.67+distance*.056))
    d.sprite.position.set(d.x,stairY(d.x,d.z)+3.66+.13*sin(clock()*2.3+d.i),d.z)
    if(eligible&&distance<best&&P.y<stairY(P.x,P.z)+3){near=d;best=distance}
   }
   if(!current&&!d.b.demolished&&distance<115){
    const t=phase(d)
    if(t<7.5||t>18.5)display.push({d,t,distance})
   }
  }
  display.sort((a,b)=>a.distance-b.distance)
  for(let i=0;i<visitors.length;i++){
   const n=visitors[i],walk=display[i]
   if(n.motion)continue
   n.p.visible=!!walk&&!current
   if(!n.p.visible)continue
   const {d,t}=walk,leaving=t>18.5
   const ratio=leaving?(t-18.5)/8.5:(7.5-t)/7.5
   const reach=Math.min(1,ratio*1.5),dist=reach*12-1.24
   const side=Math.max(0,ratio-.6)*15*(d.i%2?1:-1)
   let x=d.x+d.nx*dist+d.nz*side,z=d.z+d.nz*dist-d.nx*side
   const y=stairY(x,z)
   if(solidAt(x,z,y,.43,3.74)||wet(x,z)||Math.hypot(x-P.x,z-P.z)<1.7){n.p.visible=false;continue}
   n.p.position.set(x,y,z);n.door=d
   n.p.rotation.y=Math.atan2(d.nx,d.nz)+(leaving?pi:0)
   n.npc.animate(false,clock()*6+d.i,3.9)
  }
 }
 const stops={
  '北食堂':[['1F','北一食堂'],['2F','北二食堂'],['3F','北三特色风味餐厅'],['B1','地下超市']],
  '南食堂':[['1F','南一食堂'],['2F','南二食堂'],['3F','岐黄社区服务大厅']]
 }
 let level=0
 const switcher=document.createElement('div')
 switcher.id='roomFloors';switcher.hidden=true;ui.append(switcher)
 function build(d,index){
  const heading=stops[d.b.name]?.[index]?.[1]||d.b.name
  const community=heading==='岐黄社区服务大厅',store=heading==='地下超市'
  const activity=store?[null,'market','选购商品','',0]:community?[null,'art','领取社区印章','已领取岐黄社区印章',0]:d.kind
  const type=activity[1],dining=type==='food',north=d.b.name==='北食堂'&&!store,south=d.b.name==='南食堂'&&!community
  const dark=community?0xe8d3ad:north?[0x286558,0x387895,0x884831][index]:south?(index===1?0x506e55:0xb86739):palette[type],wood=community?0xdab079:0x96623e,cream=0xe8dbc1
  const g=mk(hall),items=[],npcs=[],trim=0x23353d
  const title=community?null:tag(g,heading,0,8.38,-14.78,Math.min(24,heading.length*2.07+2),2.23,0,south?'#995735':'#214444','#f6deab')
  function furnishing(x,z,w,h,l,kind,name,make){
   const o=mk(g,x,0,z)
   make(o);bakeRigid(o)
   const bounds=new T.Box3(new V(x-w/2,floor,z-l/2),new V(x+w/2,floor+h,z+l/2))
   const obj={kind,name,o,bounds,indoor:true}
   items.push(obj)
   return obj
  }
  const shell=mk(g)
  if(!store){
  B(shell,community?0xe1d7bf:south?0x999997:dining?0xddd9cf:type==='sleep'?0xd9d1c1:0xd4bd99,0,-.17,0,40.2,.34,30.32)
  B(shell,north||south?0x394041:0xfff1d8,0,11,0,41,.26,31)
  for(let i=-9;i<=9;i++)B(shell,0x9c825f,i*2,.003,0,.022,.012,30)
  for(let i=-7;i<=7;i++)B(shell,0x9c825f,0,.003,i*2,40,.012,.024)
  for(let k of [-1,1]){
   B(shell,cream,20.32*k,5.4,0,.66,11,30.5)
   B(shell,0xf4e8d3,0,5.4,15.35*k,41,11,.71)
   B(shell,dark,0,2,14.91*k,40,4,.29)
   B(shell,dark,19.89*k,2,0,.28,4,29.8)
   B(shell,wood,0,4.11,14.87*k,40,.18,.36)
   B(shell,wood,19.79*k,4.11,0,.39,.18,30)
   for(let j=-1;j<=1;j++){
    const z=j*9
    B(shell,trim,19.85*k,6.5,z,.21,4.6,7.1)
    B(shell,0x88b4bf,19.68*k,6.5,z,.21,4.27,6.72)
    for(let n=-1;n<=1;n++)B(shell,0xfff0d8,19.45*k,6.5,z+n*2,.15,4.27,.13)
    B(shell,0xffeed8,19.45*k,7.35,z,.12,.11,6.77)
    B(shell,wood,19.47*k,4.17,z,.96,.27,7.12)
   }
   for(let i=-2;i<=2;i++)B(shell,wood,i*8,10.66,k*7.55,.32,.46,15.02)
  }
  B(shell,trim,0,3.6,14.64,6.61,7.2,.42)
  for(let k of [-1,1]){
   B(shell,wood,k*1.51,3.51,14.36,2.88,6.75,.19)
   B(shell,0x789fa7,k*1.51,4.17,14.21,2.27,4,.11)
   B(shell,0xf0d98c,k*.47,3.39,14.11,.11,1.43,.14)
  }
  tag(g,'出 口  ·  I',0,7.88,14.32,5,1.16,pi)
  for(let i of [-1,0,1])for(let k of [-1,1]){
   B(shell,trim,i*11,9.94,k*6.3,.076,1.89,.078)
   B(shell,dark,i*11,9.21,k*6.3,3.72,.49,1.63)
   const light=B(g,new T.MeshBasicMaterial({color:0xfff2cd}),i*11,8.93,k*6.3,3.51,.095,1.51)
  }
  }
  const counter=furnishing(0,-9.7,13.2,2.54,3.21,'wood','柜台',o=>{
   B(o,dark,0,1.29,0,12.8,2.6,2.82)
   B(o,wood,0,2.68,0,13.2,.31,3.21)
   for(let j=-10;j<=10;j++)B(o,community?0xb78951:0xb38552,j*.58,1.24,1.46,.15,2.23,.15)
   B(o,trim,-4,3.42,.53,1.67,1.21,.15)
   B(o,0x95bdd4,-4,3.41,.61,1.53,1.05,.03)
   B(o,0xe3e0cc,-4,2.98,.08,1.43,.22,.81)
  })
  counter.o.scale.y=.77
  const card=tag(counter.o,activity[2],0,1.4,1.58,5.06,1.48)
  const detail={g,shell,B,S,piece,tag,beam3,furnishing,index,heading,north,south,store,counter,wallHit:collapseRoom}
  if(community)buildCommunity(detail)
  if(store)buildMarket(detail)
  if(north||south)diningDetail(detail)
  if(facultyInfo[heading])academicRoom(detail)
  if(north||south){
   const dishes=north?[
    ['风味小炒','自选快餐','面食点心','粥品豆浆'],
    ['手工水饺','营养套餐','瓦罐煨汤','砂锅面'],
    ['徽州小炒','铁板烧','现煲米线','特色蒸菜']
   ][index]:index===1?['自选称重','香锅米饭','面馆','汤粥点心']:['南一 · 早餐铺','风味小锅','盖浇饭','轻食果饮']
   const stripe=south?(index===1?'#41614c':'#ab5228'):['#286151','#315c78','#85402e'][index]
   for(let q=0;q<4;q++){
    let x=(q-1.5)*9.35
    tag(g,(q+1)+'　'+dishes[q],x,6.26,-14.4,8.99,1.56,0,stripe,'#fff7d9')
    B(shell,0x475854,x,3.54,-14.58,9,3.7,.29)
    for(let k of [-1,1]){
     B(shell,0xe1e2d7,x+k*4.36,3.66,-14.31,.21,3.66,.29)
     B(shell,0xfbeecc,x+k*2.23,5.24,-14.13,3.87,.13,.42)
    }
    B(shell,0xd4d5c8,x,2.54,-14,9,.2,1.15)
    for(let i=0;i<7;i++){
     B(shell,0xaab2b2,x+(i-3)*1.16,2.79,-13.95,1.07,.35,.82)
     S(shell,[0xbc6135,0xe0bb51,0x70a245,0xad6653][(i+q)%4],x+(i-3)*1.16,3,-13.95,.48,.14,.32)
    }
   }
   if(north&&index)upperDining({index,g,shell,B,S,piece,tag,beam3,furnishing})
   for(let k of [-1,1]){
    B(shell,south||north&&index===2?wood:0xf1eee4,k*7.64,5.5,-4.7,1.19,11,1.26)
    B(shell,dark,k*7.64,1.4,-4.7,1,2.8,1)
    B(shell,0xbbbcaf,k*7.64,3.09,-4.7,1.02,.21,1.02)
    if(south){
     for(let i=0;i<27;i++)B(shell,i%3?0x976639:0xc08b51,k*(.42+i*.735),10.43,1,.29,.57,26.82)
     B(shell,cream,k*10,10.28,-13.37,20,.84,3.21)
     B(shell,0xffe6a7,k*7.64,5.3,-4.04,.13,7.88,.09)
    }else{
     for(let i=0;i<5;i++)B(shell,0x282f32,k*(2+i*4),10.19,0,.24,.22,30)
     for(let i=-1;i<=1;i++){
      B(shell,0xc2c5c2,k*10,10.1,i*10,20,.6,.66)
      B(shell,0x4f676f,k*9,9.92,i*10-.65,18,.29,.23)
     }
     tag(g,k===-1?'加 热 处':'餐具回收',k*7.64,4.83,-4.04,1.21,.94,0,'#399cb7','#fff5d8')
    }
    for(let v of [-1,1]){
     B(shell,cream,k*5.1,9.93,v*7,3.25,.28,3.25)
     for(let l=0;l<10;l++)B(shell,trim,k*5.1,9.77,v*7+l*.23-1.035,2.51,.04,.13)
     B(shell,trim,k*13.89,9.22,v*3,.055,2.29,.055)
     piece(shell,new T.CylinderGeometry(.16,.79,.93,12),north?0xeabb58:0xfff4df,k*13.89,8.28,v*3,1,1,1)
     S(shell,0xfff1bc,k*13.89,7.81,v*3,.56,.21,.56)
    }
    for(let i=0;i<3;i++){
     B(shell,0x273e42,k*16,1.46,i*8-8,.37,2.82,.41)
     B(shell,0xe3bc81,k*16,2.95,i*8-8,1.04,.95,1.27)
    }
   }
  }
  const colors=[0x629ba5,0xd56b45,0xb2b881,0xdfbe62,0x906151,0xe6e1ca]
  for(let k of [-1,1]){
   for(let j=0;j<3;j++){
    let x=12.38*k,z=-8+j*8.86
    if(community||store||facultyInfo[heading]&&j===0)continue
    if(['stock','read'].includes(type)){
     furnishing(x,z,8.42,6.11,2.23,'wood','陈列架',o=>{
      for(let t of [-1,1])B(o,wood,t*4.1,3.08,0,.23,6.16,2.18)
      for(let i=0;i<5;i++)B(o,wood,0,.29+i*1.4,0,8.21,.17,2.16)
      for(let l=0;l<4;l++)for(let i=0;i<12;i++){
       const h=(type==='read'?1.09:.72)+.14*sin(i*6.3+l+j)
       const c=colors[(i+l*17+j*3)%6]
       B(o,c,-3.62+i*.659,.39+h*.5+l*1.4,.24,.54,h,1.16)
       B(o,0xf5e8cb,-3.62+i*.659,.72+l*1.4,.83,.47,.13,.05)
      }
     })
    }else if(type==='sleep'&&/宿舍/.test(d.b.name)){
     const iron=northWing()?0x374842:0xb9bdb6
     function northWing(){return d.b.name.startsWith('北')}
     furnishing(x,z,9.86,7.15,6.29,'metal',k===1?'上下铺':'上床下桌',o=>{
      const shelf=0xd6b786,linen=colors[(d.i+j+1)%6]
      for(let u of [-4.5,4.5])for(let v of [-2.17,2.17]){
       B(o,iron,u,3.52,v,.18,7.04,.18)
       B(o,trim,u,.13,v,.23,.26,.23)
      }
      for(let y of (k===1?[1.26,5.69]:[5.69])){
       B(o,iron,0,y,0,9.13,.29,4.38)
       for(let r=0;r<10;r++)B(o,shelf,0,y+.19,r*.43-1.95,8.9,.13,.405)
       S(o,0xf8efdb,3.16,y+.46,0,1.05,.29,1.95)
       B(o,linen,-1.13,y+.42,0,6.41,.32,4.12)
       B(o,0xf1ecdc,.79,y+.62,0,.35,.13,4.11)
       for(let v of [-1,1]){
        B(o,iron,1.08,y+1.23,2.14*v,6.65,.14,.13)
        for(let r=0;r<5;r++)B(o,iron,r*1.57-2.12,y+.71,2.14*v,.118,1.01,.13)
       }
      }
      for(let u of [-4.38,-2.65])beam3(o,iron,[u,.08,3.07],[u,5.85,2.28],.16)
      for(let i=0;i<6;i++)B(o,iron,-3.52,.77+i*.89,2.99-i*.126,1.84,.14,.33)
      if(k===1)return
      B(o,shelf,0,2.14,0,8.8,.22,3.84)
      B(o,iron,0,2.66,-1.94,8.64,5.31,.16)
      for(let u of [-4.29,0,4.29])B(o,iron,u,2.7,0,.16,5.36,3.92)
      for(let side of [-1,1]){
       B(o,iron,2.13*side,3.77,-1.13,4.12,.17,1.55)
       B(o,northWing()?0x3e6896:0xaeb7b3,side*3.45,1.04,.91,1.39,2.02,1.99)
       B(o,trim,side*3,1.39,1.95,.13,.4,.07)
       for(let i=0;i<6;i++)B(o,colors[(i+j)%6],side*(.48+i*.35),4.32,-1.07,.31,.8+.3*sin(i+3),1.14)
      }
     })
    }else if(['sleep','health'].includes(type)){
     furnishing(x,z,10.3,2.64,5.82,'wood','床位',o=>{
      B(o,wood,0,.83,0,10,1.62,5.54)
      B(o,0xf3eddb,0,1.88,0,10.11,.63,5.62)
      B(o,0xffffff,k*3.51,2.34,0,2.4,.44,4.58)
      B(o,type==='health'?0x83bbbd:0x7d84a4,-k*1.41,2.31,0,7.42,.35,5.7)
      B(o,dark,k*5,1.66,0,.41,3.55,5.69)
     })
    }else if(type==='art'){
     furnishing(x,z,5,6,5,'hard','展品',o=>{
      B(o,0xece3cd,0,1.2,0,4.94,2.4,4.94)
      B(o,wood,0,2.55,0,5,.34,5)
      for(let i=0;i<4;i++)piece(o,ball,[0xad6746,0x496d60,0xa58543][j],sin(i)*.4,3.3+i*.73,cos(i)*.43,2-i*.26,1.04,1.8-i*.31).rotation.y=i
     })
    }else if(type==='fit'){
     furnishing(x,z,6.8,4.2,3.55,'metal','训练架',o=>{
      for(let s of [-1,1]){
       B(o,trim,s*2.3,1.81,0,.21,3.62,.22)
       B(o,trim,s*2.3,.26,0,.47,.45,3.3)
       beam3(o,dark,[s*2.54,3.37,0],[s*3.3,3.37,0],.94)
      }
      beam3(o,0xbcbdb8,[-3.56,3.37,0],[3.56,3.37,0],.12)
     })
    }else{
     furnishing(x,z,9.41,3.17,4.84,'wood','餐桌',o=>{
      B(o,north?0xf2ebdf:south?(index===1?0xedd3a1:0xfaf4e7):wood,0,2.18,0,6.4,.29,3.73)
      for(let s of [-1,1]){
       for(let v of [-1,1])B(o,trim,s*2.69,1,v*1.41,.23,2.01,.23)
       const seatColor=north?[0x377d9a,0x6d9158,0x924431][index]:south&&index===1?0x78974f:wood
       for(let f of [-1,1]){
        B(o,north||south?seatColor:dark,s*4.13,1.21,f*.89,1.51,.18,1.58)
        for(let t of [-1,1]){
         B(o,seatColor,s*4.79,1.32,f*.89+t*.61,.11,2.64,.12)
         B(o,seatColor,s*3.53,.59,f*.89+t*.61,.12,1.18,.12)
        }
        B(o,seatColor,s*4.79,2.44,f*.89,.16,.56,1.49)
        B(o,seatColor,s*4.79,1.93,f*.89,.13,.19,1.48)
       }
       if(type==='study'){
        B(o,colors[j],1.77*s,2.48,.1,1.44,.25,1.75)
        B(o,0xf1ebd6,1.77*s,2.49,.1,1.46,.14,1.78)
       }else{
        S(o,0xfff8ec,s*1.49,2.37,0,.88,.095,.86)
        S(o,type==='food'?0xb34d31:0xca883d,s*1.49,2.52,0,.62,.18,.61)
        B(o,cream,s*2.2,2.69,-.99,.6,.7,.62)
       }
      }
     })
    }
   }
  }
  if(type==='health'){
   for(let k of [-1,1]){
    B(shell,0xd94d44,k*14.48,7.2,-14.69,3.48,1.22,.2)
    B(shell,0xd94d44,k*14.48,7.2,-14.67,1.22,3.48,.22)
   }
  }
  bakeRigid(shell)
  for(let j=0;j<(store?hosts.length:3);j++){
   const n=hosts[j]
   const target={kind:'person',o:n.p,r:.81,height:4.44,indoor:true,name:j===1||j===2?'访客':'店员',onHit(){
    n.hurt=clock()+3.2;n.p.rotation.z=1.28
   }}
   npcs.push(n);items.push(target)
  }
  const size=store?b1Size:{x:19.88,front:14.53,back:14.78}
  const bounds=new T.Box3(new V(-size.x,floor,-size.back),new V(size.x,floor+10.63,size.front))
  return {g,items,npcs,counter,title,heading,activity,store,fans:detail.fans,bounds,size}
 }
 let charges=0,lessons=0
 const shop=createMarket({ui,balance:()=>coins,tone,pause:shopPause,resume:shopResume,
  spend(i,price){
   coins-=price
   if(i>=12){haircut(i-12,true);note('已切换发型　·　C 更换视角');return}
   const speed=[90,0,0,0,0,60,180,45,0,0,0,120][i]
   if(speed)powerUntil=Math.max(clock(),powerUntil)+speed
   charges+=[0,1,2,0,0,2,0,1,4,0,0,3][i]
   if(i===3||i===10)upgrade(i===10?240:120)
   if(i===4||i===9)lessons+=i===9?6:3
  }
 })
 function nearestShop(){
  if(!room?.store)return null
  let best=3.55,near=null
  for(const a of room.items){
   if(!a.rack&&!a.stall||a.demolished)continue
   const d=a.bounds.distanceToPoint(P)
   if(d<best){best=d;near=a}
  }
  return near
 }
 const questions=[
  ['小草坪在面向南门的哪边？','左边','右边',0],
  ['哪座建筑位于校园中轴？','北食堂','图书馆',1],
  ['从田径场去篮球场应向哪走？','向南','向北',0],
  ['药园位于图书馆哪一侧？','南侧','北侧',1],
  ['学校校训下半句是什么？','知行合一','惟是惟新',1]]
 ui.insertAdjacentHTML('beforeend','<div id="classQuiz" role="group" aria-label="随堂答题" hidden><strong></strong><button></button><button></button></div>')
 const quiz=$('#classQuiz')
 function grade(i){
  if(!task)return
  if(i===task[3]){
   const reward=lessons?21:15;if(lessons)lessons--
   coins+=reward;note('回答正确　+'+reward+' 校园币');tone(730,.26);room.coinsUntil=clock()+10
  }else note('正确答案是'+task[1+task[3]]+'，可再试一次')
  quiz.hidden=true;task=null
 }
 function changeLevel(index=0){
  if(!current||shop.active)return
  task=null;quiz.hidden=true
  const list=stops[current.b.name]
  level=list?(index+list.length)%list.length:0
  if(room){room.g.visible=false;for(const n of room.npcs){n.p.visible=false;n.hurt=0}}
  const key=current.b.name+'/'+level
  if(!models.has(key))models.set(key,build(current,level))
  room=models.get(key);hall.visible=room.g.visible=true;outside.visible=false
  switcher.replaceChildren();switcher.hidden=!list
  list?.forEach(([n,label],i)=>{
   const b=document.createElement('button')
   b.textContent=n+' '+label.replace('特色风味餐厅','').replace('服务大厅','')
   b.setAttribute('aria-pressed',String(i===level));b.title=label+' · N 换层'
   b.onclick=()=>{if(i!==level)changeLevel(i)}
   switcher.append(b)
  })
  enter();P.set(0,floor,room.store?24.3:10.32);updateOutside(false);animate()
  if(list){tone(604,.1);note(list[level][0]+'　'+room.heading)}
 }
 function inside(d){
  if(!d||d.b.demolished)return
  current=d;near=null
  ui.classList.add('inside')
  changeLevel(d.shop?3:0)
  if(!visits.has(d.name)){
   visits.add(d.name);coins+=5
   note('首次到访 '+d.name+'　+5 校园币')
  }else note(d.name+'　·　靠近柜台互动')
 }
 function leave(travel=true){
  if(!current)return
  const d=doors.find(q=>q.b===current.b&&q.shop===room.store)||current
  shop.close(false)
  ui.classList.remove('inside')
  switcher.hidden=true
  task=null;quiz.hidden=true
  hall.visible=room.g.visible=false;outside.visible=true;current=near=null
  for(const n of room.npcs){n.p.visible=false;n.hurt=0}
  room=null
  if(travel){
   exit(Math.atan2(-d.nx,-d.nz));P.set(d.x,stairY(d.x,d.z),d.z);note('离开'+d.name)
  }
 }
 const nearDesk=()=>room?.store?!!nearestShop():Math.abs(P.x)<7.81&&P.z< -2.92
 const byExit=()=>Math.abs(P.x)<5&&P.z>(room.store?23.55:8.68)
 function prompt(){
  if(!current)return near?'进入'+near.name:''
  if(room.store){const sale=nearestShop();if(sale)return (sale.stall?.[0]||sale.name)+' · 选购'}
  if(byExit())return '离开'+room.heading
  if(nearDesk())return room.counter.demolished?'柜台损坏':room.activity[2]+(room.activity[4]?' · '+room.activity[4]+' 币':'')
  return ''
 }
 function use(){
  if(!current){inside(near);return}
  if(byExit()){leave();return}
  if(room.store){
   const sale=nearestShop()
   if(sale)shop.open(sale.stall)
   else note('靠近两侧店铺柜台或超市货架，按 I 选购')
   return
  }
  if(!nearDesk()){note('走到前方柜台，按 I 互动');return}
  if(room.counter.demolished){note('柜台损坏，按 R 重置场景');return}
  const [,type,,desc,price]=room.activity
  if(price>coins){note('校园币不足，到新地点参观或去教学楼答题');return}
  if(type==='study'){
   if(room.coinsUntil>clock()){note('稍后再挑战下一道题');return}
   task=questions[(answer++)%questions.length];quiz.hidden=false
   quiz.querySelector('strong').textContent=task[0]
   quiz.querySelectorAll('button').forEach((b,i)=>{b.textContent=(i+1)+'　'+task[i+1];b.onclick=()=>grade(i)})
   return
  }
  coins-=price
  if(type==='tea'||type==='fit')powerUntil=Math.max(powerUntil,clock())+90
  if(type==='food'||type==='health')shield=type==='food'?1:2
  if(type==='stock')upgrade()
  if(type==='sleep')evening()
  if(type==='read'||type==='art'){
   if(!visits.has('印章'+room.heading)){stamp++;coins+=8;visits.add('印章'+room.heading)}
   else{note('这处印章已收集，去别的场馆看看');return}
  }
  note(desc+(price?'　−'+price+' 币':type==='art'||type==='read'?'　+8 校园币':''));tone(545,.13);tone(733,.13,.08)
 }
 function animate(){
  if(!current)return
  const t=clock(),f=phase(current)
  if(room.fans)for(const fan of room.fans)fan.rotation.y=t*2.5
  for(const [i,n] of room.npcs.entries()){
   const down=n.hurt>t
   n.p.visible=i!==1||f>=7.5&&f<=18.5
   if(!n.p.visible)continue
   if(i>=3){
    const [,k,z]=b1Stalls[i-3]
    n.p.position.set(k*34.63,floor+(down?.6:0),z+.43*sin(t*.84+i))
    n.p.rotation.set(0,k*pi/2,down?1.46:0)
    n.npc.animate(false,t*4,0);continue
   }
   const visit=Math.min(1,(f-7.5)/3.8,(18.5-f)/3.8)
   n.p.position.set(i===0?1.24:i===1?visit*3.42:-5+sin(t)*.27,floor+(down?.6:0),i===0?-11.97:i===1?room.store?26.33-visit*31.89:13.55-visit*19.11:sin(t*.57)*6)
   n.p.rotation.set(0,i===0?pi:i===1?f>14.7?pi:0:cos(t*.57)>0?pi:0,down?1.46:0)
   n.npc.animate(false,t*6,down||!i||i===1&&visit===1?0:4)
  }
 }
 function free(x,z){
  const size=room.size
  if(Math.abs(x)>size.x-.94||z>size.front-.9||z< -size.back+.96)return false
  return !room.items.some(a=>a.bounds&&!a.demolished&&x>a.bounds.min.x-.72&&x<a.bounds.max.x+.72&&z>a.bounds.min.z-.72&&z<a.bounds.max.z+.72)
 }
 function cameraPos(p){
  const size=room.size
  p.x=clamp(p.x,.76-size.x,size.x-.76)
  p.z=clamp(p.z,.76-size.back,size.front-.76)
  if(room.store){
   if(p.z<14.78&&p.z>13.51&&p.y>floor+6.12)p.y=floor+5.89
   const eye=P.clone().setY(floor+4.21),ray=new T.Ray(eye,p.clone().sub(eye).normalize()),point=new V()
   for(const item of room.items){
    if(!item.immobile||!ray.intersectBox(item.bounds,point))continue
    const dist=point.distanceTo(eye)
    if(dist<p.distanceTo(eye))p.copy(eye).addScaledVector(ray.direction,Math.max(.12,dist-.41))
   }
  }
 }
 function wallTrace(from,to){
  if(!current)return
  const roomBox=room.bounds
  if(roomBox.containsPoint(to))return
  const v=new T.Ray(from,to.clone().sub(from).normalize()).intersectBox(roomBox,new V())
  if(v&&v.distanceTo(from)<=to.distanceTo(from)){
   to.copy(v)
   return {kind:'hard',immobile:true,onHit(power,p,w){
    collapseRoom(power,p,w)
   }}
  }
 }
 function collapseRoom(power,p,w){
  if(!current)return
  const b=current.b
  const q=new V(b.x,Math.min(b.height-1,p.y-floor+1),b.z+b.d)
  current.stress=(current.stress||0)+power
  if(current.stress>=9){current.stress=0;current.cracks=(current.cracks||0)+1}
  const max=b.floors<=3?2:b.floors>=8?4:3
  if(current.cracks>=max){const d=current;leave();d.cracks=0;exit(Math.atan2(-d.nx,-d.nz),b,q,max)}
  else note('室内墙体受损')
 }
 function reset(){
  leave(false);near=null;coins=30;powerUntil=answer=shield=stamp=0;visits.clear()
  shop.reset();charges=lessons=0;haircut(0,false)
  for(const d of doors)d.stress=d.cracks=0
  for(const n of visitors)n.p.visible=false
  for(const m of models.values()){m.coinsUntil=0;for(const n of m.npcs){n.hurt=0;n.p.visible=false}}
 }
 function reduce(d){
  if(charges){charges--;note('地超护盾生效　剩余 '+charges+' 次');return 0}
  if(shield===1){shield=0;note('套餐护盾抵挡了一次伤害');return 0}
  if(shield===2)return Math.ceil(d*.55)
  return d
 }
 return {shop,cameraPos,doors,visitors,hosts,inside,leave,reset,updateOutside,animate,free,prompt,use,wallTrace,floor,reduce,grade,
  award(n){coins+=n},get heading(){return room?.heading},get multi(){return !switcher.hidden},nextLevel(){if(!switcher.hidden)changeLevel(level+1)},
  get active(){return !!current},get current(){return current},get targets(){return room?.items||[]},
  get boost(){return clock()<powerUntil},get shield(){return shield},get coins(){return coins},get asking(){return !!task},
  get stamp(){return stamp},get near(){return near},get byDesk(){return nearDesk()},
  get charges(){return charges},get lessons(){return lessons},get store(){return !!room?.store},
  get benefits(){return [charges?'护盾 ×'+charges:'',powerUntil>clock()?'提速 '+Math.ceil(powerUntil-clock())+'s':'',lessons?'答题加成 ×'+lessons:''].filter(Boolean)}}
}
