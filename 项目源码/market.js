// The public pictures describe the grocery store. Its connecting gallery,
// shop names and rewards are invented for the game.
const b1Stalls=[
 ['青禾茶饮',-1,21,'#296d59',[0,6],'鲜泡茶  ·  果饮'],
 ['麦香烘焙',-1,7,'#9f4e2d',[2,7],'每日现烤'],
 ['四季鲜果',-1,-7,'#608333',[1,8],'鲜果  ·  拼盒'],
 ['杏林文印',1,21,'#305583',[4,9],'装订  ·  文具'],
 ['数码驿站',1,7,'#27546a',[3,10],'电源  ·  配件'],
 ['本草手作',1,-7,'#86405c',[5,11],'香囊  ·  文创']
]
const salon=['理发店',0,25.4,'#704736',[12,13,14],'理发 · 造型']
const b1Size={x:39.5,front:28,back:15}
const b1Steps=[0,1,2,3,4,5]
// Prices and benefits are fictional. The geometry follows 北区核查/4-1.
function createMarket({ui,balance,spend,pause,resume,tone}){
 const goods=[
  ['酸梅汤','奔跑提速 90 秒',4,'#923c53','<path d="M9 3h6v4l2.5 4v9a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1v-9L9 7zM9 6h6M7 12h10M7 17h10"/>'],
  ['鲜切水果','抵挡 1 次伤害',5,'#458457','<path d="M12 9C6 4 2 9 4 15s5 7 8 5c3 2 6 1 8-5S18 4 12 9ZM12 9 10 4m2 3q0-5 6-5-1 5-6 5"/>'],
  ['桂花糕','抵挡 2 次伤害',8,'#ac702e','<path d="M3 9l10-5 8 5-10 5zM3 9v8l8 4 10-5V9m-10 5v7M3 13l8 4 10-5"/>'],
  ['便携充电宝','满电 · 加速省电 2 分钟',10,'#327780','<rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 2h6m-2 6-4 6h6l-4 4"/>'],
  ['活页笔记本','下 3 次答题正确各加 6 币',9,'#4061a0','<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M9 3v18M3 7h4m-4 5h4m-4 5h4m5-10h5"/>'],
  ['本草香囊','奔跑提速 60 秒 · 护盾 2 次',11,'#905481','<path d="m8 4 4 2 4-2-1 5c9 9 3 11-3 11s-12-2-3-11ZM7 9h10m-5 3v5m-2.5-2.5h5"/>']
 ]
 const specials=[
  ['茉莉奶茶','奔跑提速 3 分钟',7,0],['咸蛋黄面包','护盾 1 次 · 提速 45 秒',6,2],
  ['缤纷果篮','抵挡 4 次伤害',14,1],['考前复习册','下 6 次答对各加 6 币',15,4],
  ['快充套装','满电 · 省电 4 分钟',16,3],['艾草挂饰','护盾 3 次 · 提速 2 分钟',16,5]
 ]
 for(const [name,desc,cost,base] of specials)goods.push([name,desc,cost,...goods[base].slice(3)])
 for(const [name,cost,color] of [['清爽短发',0,'#252220'],['栗色侧分',5,'#995938'],['高马尾',6,'#583143']]){
  goods.push([name,'步行时显示 · 骑车时戴头盔',cost,color,'<circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M7.8 14.5 18 3M16.2 14.5 6 3"/>'])
 }
 let sale=b1Steps
 const panel=document.createElement('div')
 panel.id='shopB1';panel.hidden=true
 panel.innerHTML='<div role="dialog" aria-modal="true" aria-labelledby="shopTitle"><div class="marketHead"><div><small>北食堂　/　B1</small><h2 id="shopTitle">地下超市</h2></div><b id="wallet"></b><button type="button" aria-label="关闭超市">×</button></div><div class="stockGrid"></div><div class="marketFoot"><span role="status"></span><button type="button">继续逛逛</button></div></div>'
 ui.append(panel)
 const buttons=[],stock=goods.map(()=>0)
 const money=panel.querySelector('#wallet'),status=panel.querySelector('[role=status]')
 function refresh(){
  money.textContent=balance()+' 校园币'
  buttons.forEach((b,i)=>{
   b.querySelector('small').textContent=stock[i]?'已购 × '+stock[i]:''
   b.setAttribute('aria-disabled',String(goods[i][2]>balance()))
  })
 }
 function buy(i){
  if(panel.hidden||!goods[i])return
  const [name,desc,cost]=goods[i]
  if(cost>balance()){
   status.textContent='还差 '+(cost-balance())+' 币，可去学院答题赚取。'
   tone(173,.12);return
  }
  spend(i,cost);stock[i]++;refresh()
  status.textContent=name+'　−'+cost+' 币 · '+desc
  tone(595,.11);tone(810,.12,.09)
  if(i>=12)close()
 }
 for(const [i,[name,desc,cost,c,svg]] of goods.entries()){
  const b=document.createElement('button')
  b.type='button';b.style.setProperty('--label',c)
  b.innerHTML='<span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+svg+'</svg><kbd>'+(i+1)+'</kbd></span><strong>'+name+'</strong><em>'+desc+'</em><span><b>'+cost+' 币</b><small></small></span>'
  b.onclick=()=>buy(i)
  buttons.push(b);panel.querySelector('.stockGrid').append(b)
 }
 function close(play=true){
  if(panel.hidden)return
  panel.hidden=true;document.activeElement?.blur()
  if(play)resume()
 }
 for(const b of panel.querySelectorAll('.marketHead button,.marketFoot button'))b.onclick=()=>close()
 panel.onclick=e=>{if(e.target===panel)close()}
 function open(stall){
  const [name,,,color,list]=stall||['地下超市',0,0,'#195348',b1Steps]
  if(!panel.hidden)return
  sale=list
  panel.querySelector('#shopTitle').textContent=name
  panel.querySelector('.marketHead').style.background=color
  panel.querySelector('.stockGrid').classList.toggle('pair',list.length===2)
  buttons.forEach((b,i)=>{
   b.hidden=!list.includes(i)
   b.querySelector('kbd').textContent=list.indexOf(i)+1
  })
  pause();panel.hidden=false;refresh()
  status.textContent=stall===salon?'选好发型后会自动切换到第三人称。':'点选或按 1–'+sale.length+' 购买，效果立即生效，可叠加。'
  panel.querySelector('.marketHead button').focus({preventScroll:true})
 }
 function key(code){
  if(/^Digit[1-6]$/.test(code))buy(sale[+code[5]-1])
  if(['Escape','KeyI','KeyF','KeyP'].includes(code))close()
 }
 return {open,key,close,get active(){return !panel.hidden},reset(){close(false);stock.fill(0)}}
}

// A single walkable floor: grocery aisles in the middle, six open shop bays
// on two sides of a common concourse. No teleport when crossing a shop sign.
function marketGallery(d){
 const {g,shell,B,S,piece,tag,beam3,furnishing,counter}=d
 const warm=0xe2c7a0,steel=0x34454a,paper=0xfff9e7,wood=0xa4714d,cream=0xf2e8d5
 const lamp=new T.MeshBasicMaterial({color:0xfff0c8})
 const cyl=(o,c,x,y,z,r,h)=>piece(o,geom('shopTube',()=>new T.CylinderGeometry(1,1,1,12)),c,x,y,z,r,h,r)
 const slab=(x,z,w,l,c,h=10.6)=>{
  const wall=furnishing(x,z,w,h,l,'hard','隔墙',o=>B(o,c,0,h/2,0,w,h,l))
  wall.immobile=true
  wall.onHit=d.wallHit
 }
 const tile=0xd7d2c7
 B(shell,tile,0,-.18,6.5,79.6,.36,43.6)
 B(shell,0x413c39,0,10.68,6.5,80,.24,44)
 for(let q=-19;q<=19;q++)B(shell,0xb5afa2,q*2,.003,6.5,.02,.009,43)
 for(let q=-7;q<=13;q++)B(shell,0xb5afa2,0,.003,q*2,79,.009,.02)
 for(let k of [-1,1]){
  B(shell,cream,k*39.77,5.37,6.5,.55,10.9,44)
  B(shell,cream,0,5.35,k*21.77+6.5,79,10.9,.55)
  B(shell,steel,0,.36,k*21.38+6.5,79,.72,.24)
  for(let t=0;t<42;t++)B(shell,0x6a4f41,k*29.69,10.08,t-14.5,19.35,.52,.39)
  for(let x of [20.82,25.41,33.54,37.8])B(g,lamp,x*k,9.69,6.5,.26,.12,42)
  for(let x of [3.5,18.91,20.1])B(shell,0x92856b,k*x,.012,6.5,.128,.019,42)
  B(shell,steel,k*1.56,3.61,27.62,3.14,7.22,.29)
  B(shell,0x88b5bb,k*1.56,4,27.42,2.78,5.82,.14)
  B(shell,warm,k*.51,3.51,27.24,.13,1.62,.14)
  for(let z of [0,14])slab(k*31.19,z,16.56,.5,cream)
  for(let j=0;j<12;j++)B(shell,j%2?0x785d50:wood,k*11.37,10.15,15.4+j*1.06,22.72,.44,.31)
  for(let z of [16.27,24.97])B(g,lamp,k*11.45,9.83,z,22.93,.13,.24)
  for(let z of [0,14]){
   slab(k*22.74,z,1.07,1.3,0xb4a48d)
   B(shell,steel,k*22.74,1.11,z,1.23,2.22,1.47)
  }
  for(let j of [0,1,2]){
   const stall=b1Stalls[(k>0?3:0)+j]
   const [name,,z,css,ids,motto]=stall,tint=Number('0x'+css.slice(1)),a=-pi/2*k
   const signAt=(title,t,y,w,h,bg=css,fg='#fff9e7')=>tag(g,title,t*k,y,z,w,h,a,bg,fg)
   B(shell,tint,23.19*k,8.56,z,1.26,3.79,13.56)
   B(shell,wood,22.52*k,6.67,z,2.66,.29,13.68)
   B(g,lamp,21.41*k,6.48,z,.12,.14,12.87)
   signAt(name,22.53,8.55,9.71,2.43)
   B(shell,tint,39.06*k,4.66,z,.82,9.32,13.47)
   signAt(motto,38.58,6.63,8,1.5)
   for(let q=0;q<7;q++)B(shell,0x96714a,k*(24.31+q*2.04),.01,z,2.034,.019,13.51)
   for(let t=0;t<3;t++){
    const Y=1.4+1.59*t
    B(shell,warm,k*37.91,Y,z,1.58,.14,11.53)
    for(let n=-5;n<=5;n++){
     const C=[paper,warm,0x885c43,0x82a768,0xcb7753,0xe6af4c][(n+5+t)%6]
     if(ids[0]===1)piece(shell,ball,C,k*37.82,Y+.55,z+n,.456,.428,.45)
     else if(ids[0]===0)cyl(shell,C,k*37.8,Y+.62,z+n,.37,1.16)
     else B(shell,C,k*37.83,Y+.55,z+n,.92,.93,.87)
    }
   }
   for(const side of [-1,1]){
    const Z=z+side*4.64
    B(shell,wood,29*k,8.93,Z,.09,1.72,.09)
    piece(shell,geom('b1Shade',()=>new T.CylinderGeometry(.42,1,.92,12)),tint,k*29,7.92,Z,1,1,1)
    S(shell,paper,k*29,7.47,Z,.64,.22,.64)
   }
   const desk=furnishing(31.4*k,z,3.37,4.1,10.74,'wood',name+'柜台',o=>{
    B(o,tint,0,1.1,0,3.23,2.2,10.36)
    B(o,cream,0,2.29,0,3.37,.19,10.74)
    for(let u=-11;u<=11;u++)B(o,wood,-k*1.59,1.01,u*.453,.14,1.91,.13)
    tag(o,name,-1.68*k,1.28,0,5.32,1.21,a,css)
    B(o,steel,0,2.49,-k*3.79,1.06,.23,1.21)
    B(o,steel,0,3.16,-k*3.79,.27,1.32,.27)
    B(o,steel,0,3.59,-k*3.79,.24,1.26,2.02)
    tag(o,'欢迎光临',-.13*k,3.59,-k*3.79,1.91,.95,a,'#21494b','#f4efd3')
    const item=ids[0]
    for(let r=0;r<4;r++){
     const C=[0xfdd98b,0xe39380,0x83ad63,0xd77448][r],u=(r*1.69-1.63)*k
     if(item===0){
      cyl(o,C,0,2.83,u,.37,.88);cyl(o,paper,0,3.32,u,.41,.12)
      cyl(o,tint,0,2.83,u,.38,.26);cyl(o,0xd66c4d,0,3.56,u,.039,.54)
     }else if(item===1||item===2){
      B(o,warm,0,2.56,u,2.25,.29,1.57)
      for(let j=-1;j<=1;j++)for(let n of [-1,1]){
       const h=item===1?.351:.23
       piece(o,ball,item===1?C:0xd88a43,j*.72,2.98,u+.361*n,.351,h,.35)
       if(item===1)B(o,0x497346,j*.72,3.31,u+.36*n,.176,.098,.15)
      }
     }else if(item===4){
      for(let n=0;n<5;n++)B(o,n%2?paper:C,0,2.49+n*.19,u,1.98,.18,1.34).rotation.y=.04*n
     }else if(item===3){
      B(o,steel,0,2.51,u,1.89,.21,1.26)
      B(o,steel,.82*k,3.21,u,.145,1.54,1.26)
      B(o,C,.736*k,3.21,u,.042,1.31,1.09)
     }else{
      S(o,C,0,2.94,u,.69,.55,.61);cyl(o,0xc19848,0,3.38,u,.37,.14)
      S(o,C,0,3.65,u,.54,.21,.48)
     }
    }
   })
   desk.stall=stall
  }
 }
 tag(g,'出  口   /   I',0,8.09,27.62,6.44,1.27,pi,'#196049')
 tag(g,'↑  北食堂出口',0,7.62,13.96,9.76,1.65,pi,'#216654')
 const bg='#194e43',fg='#fdf1c5'
 B(shell,0x194e43,0,7.62,14.19,38.63,2,.42)
 tag(g,'B1    综合超市',0,7.63,14.44,10.44,1.82,0,bg,fg)
 tag(g,'←  茶饮   烘焙   鲜果',-12.48,7.62,14.45,12.89,1.51,0,bg)
 tag(g,'文印   数码   手作  →',12.48,7.62,14.45,12.89,1.51,0,bg)
 for(let x of [-18,-6,6,18])B(shell,steel,x,9.26,14.21,.085,1.79,.085)
 ceilingFans(d,[-11,11],[20.76],8.75)
 counter.rack=true
 // Open on the south wall opposite the main grocery aisles.
 const chairBase=0x31282a
 B(shell,0x714d38,-12.9,4.65,27.57,15.31,9.3,.58)
 tag(g,'理 发 店',-12.91,8.06,27.15,11.62,2.26,pi,'#704736','#ffedc9')
 for(const k of [-1,1]){
  const x=-13+k*3.32
  B(shell,warm,x,4.39,27.18,4.56,4.43,.24)
  B(shell,0x8db2bb,x,4.4,27,4.21,4.07,.14)
  for(const j of [-1,1])B(g,lamp,x+j*2.07,4.4,26.91,.076,3.98,.085)
  const c=furnishing(x,24.88,3.52,3.17,3.64,'metal','理发椅',o=>{
   cyl(o,steel,0,.14,0,1.36,.26)
   cyl(o,0xbfb6a2,0,.91,0,.19,1.59)
   B(o,chairBase,0,1.51,.09,2.88,.52,2.74)
   B(o,chairBase,0,2.49,-1.26,2.84,1.86,.57).rotation.x=-.11
   for(const j of [-1,1]){
    B(o,steel,j*1.5,1.97,0,.139,.96,.23)
    B(o,chairBase,j*1.51,2.45,0,.43,.32,2.67)
   }
  })
  c.stall=salon
 }
 for(let x of [-20.18,-5.62]){
  cyl(shell,steel,x,4.43,27,.46,5.3)
  for(let j=0;j<13;j++)cyl(shell,[0xfff5df,0xb93934,0xfff5df,0x244f74][j%4],x,2.33+j*.348,27,.49,.336)
 }
}
function buildMarket(d){
 const {g,shell,B,S,piece,tag,beam3,furnishing,counter}=d
 marketGallery(d)
 const bronze=0x583836,white=0xfff5e1,steel=0x374248,red=0xb94636
 const tin=geom('tin',()=>new T.CylinderGeometry(1,1,1,8))
 const cyl=(o,c,x,y,z,r,h)=>piece(o,tin,c,x,y,z,r,h,r)
 const palette=[0xe09f27,0xb32632,0x478641,0x4278a3,0xf4c45d,0x943655,0xed6834,0xa6b338]
 B(shell,0x322b28,0,10.15,0,40,.42,30)
 for(let j=-23;j<=23;j++)B(shell,bronze,0,9.75,j*.635,39.7,.42,.32)
 for(let j=-2;j<=2;j++){
  B(shell,0xc5c8b8,j*8+1.41,9.45,0,.21,.22,29.7)
  B(g,new T.MeshBasicMaterial({color:0xfffbea}),j*8+1.41,9.29,0,.192,.124,29.7)
 }
 ceilingFans(d,[-12,11],[-4,5],8.51)
 for(let k of [-1,1]){
  const x=k*13
  B(shell,steel,x,3.41,-14.22,11.55,6.31,1.33)
  for(let i=-2;i<=2;i++){
   B(shell,0x749896,x+i*2.17,3.32,-13.47,2.02,5.57,.17)
   for(let j=0;j<4;j++){
    const y=1.04+j*1.32
    B(shell,white,x+i*2.17,y,-13.12,2.17,.11,.74)
    for(let q=-1;q<=1;q++){
     cyl(shell,palette[(q+j+3+i)%8],x+i*2.17+q*.56,y+.51,-13.05,.221,.92)
     cyl(shell,white,x+i*2.17+q*.56,y+.51,-13.05,.23,.25)
    }
   }
  }
  tag(g,k<0?'低温乳品':'冷藏饮料',x,7.19,-13.37,11.61,1.39,0,'#247b81','#fff9d8')
  for(let j=0;j<3;j++){
   const cat=(j*2+(k>0?1:0)),name=['水果区','烘焙区','饮品区','文具区','零食区','生活用品'][cat]
   const z=j*7.86-6.79
   const label=['#518a47','#f7b823','#267885','#ba3935','#d14c24','#257250'][cat]
   tag(g,name,k*12.6,7.12,z,6.31,1.54,0,label,cat===1?'#573b2c':'#fff8e5')
   for(const edge of [-1,1])B(shell,steel,k*12.6+edge*2.34,8.67,z,.059,1.84,.059)
   const rack=furnishing(k*12.56,z,11.48,4.56,2.49,'metal',name,o=>{
    B(o,steel,0,.22,0,11.49,.43,2.45)
    B(o,0x716d61,0,2,0,11.45,3.63,.11)
    for(const u of [-5.61,0,5.61])B(o,steel,u,2.14,0,.13,4.21,2.29)
    for(let l=0;l<4;l++){
     const y=.42+l*1.02
     B(o,white,0,y,0,11.44,.12,2.42)
     for(let side of [-1,1]){
      B(o,red,0,y,side*1.22,11.42,.174,.055)
      for(let a=-6;a<6;a++){
       const x=(a+.5)*.91,y1=y+.51,c=palette[(cat*11+Math.floor((a+6)*.5)+l*3)%8]
       B(o,white,x,y,side*1.258,.68,.133,.031)
       if(cat===0){
        piece(o,ball,[0xe7bb38,0xbd4442,0x96a843,0xf18736][(l+Math.floor((a+6)/3))%4],x,y1-.12,.68*side,.389,.36,.409)
        B(o,0x547346,x+.07,y1+.24,.68*side,.25,.057,.144).rotation.z=.45
       }else if(cat===2){
        cyl(o,c,x,y1,.65*side,.324,.82)
        cyl(o,white,x,y1,.65*side,.331,.28)
        cyl(o,steel,x,y1+.43,.65*side,.197,.076)
       }else{
        const h=.73+.12*cos(a+l)
        B(o,c,x,y+.06+h/2,.63*side,.693,h,.89).rotation.z=Math.sin(a)*.093
        B(o,white,x,y+.57,1.09*side,.48,.196,.052)
        B(o,0xe4bb71,x,y+.23,1.09*side,.61,.07,.048)
       }
      }
     }
    }
   })
   rack.rack=true
  }
 }
 // Readable register and red price display with a customer-facing screen.
 B(counter.o,steel,3.9,3.77,-.13,.29,1.95,.39)
 B(counter.o,steel,3.89,4.72,-.12,2.46,.99,.49)
 tag(counter.o,'0.00',3.89,4.72,.14,2.31,.86,0,'#211c20','#ff6559')
 tag(counter.o,'收银台',0,3.78,.39,3.97,1.24,0,'#f8dd80','#244535')
 for(let j=-2;j<=2;j++){
  B(shell,0x599a72,j*2.05,1.99,-14.21,1.96,3.62,.39)
  B(shell,0xe3c384,j*2.05,3.64,-13.98,1.96,.079,.18)
 }
 for(let x of [-4.99,4.99]){
  for(let j=0;j<6;j++)B(shell,j%2?0xcd482f:0xe06547,x,.28+j*.246,12.36,1.51,.48,1.11)
  B(shell,steel,x,1.84,12.36,1.52,.111,1.24)
 }
}
