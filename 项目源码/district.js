// Exploratory outer ring. The original campus stays at its original drawing scale.
function createDistrict({root,mk,B,S,beam3,tag,bakeRigid,wall,worldMap}){
 const street=mk(root),far=canvas(2560,2560)
 far.scale(2560/1284,2560/1284);far.translate(592,642)
 far.fillStyle='#a6c77c';far.fillRect(-592,-642,1284,1284)
 let seed=963
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const path=(points,w,c,dash=[])=>{
  far.beginPath();for(let [x,z] of points)far.lineTo(x,z)
  far.strokeStyle=c;far.lineWidth=w;far.lineJoin='round';far.lineCap='round'
  far.setLineDash(dash);far.stroke();far.setLineDash([])
 }
 const rect=(x,z,w,h,c)=>{far.fillStyle=c;far.fillRect(x-w/2,z-h/2,w,h)}
 for(let j=0;j<2530;j++){
  let x=-592+rnd()*1284,z=-642+rnd()*1284
  far.beginPath();far.ellipse(x,z,4+rnd()*13,2+7*rnd(),rnd()*pi,0,pi*2)
  far.fillStyle=j%2?'#f6de9b33':'#54916526';far.fill()
 }
 function road(points,w=22){
  path(points,w+12,'#d8d3bf');path(points,w+1,'#f1ebd3');path(points,w,'#777c7d')
  path(points,.83,'#f2ca73',[7,6])
 }
 road([[-510,-532],[602,-532],[632,-502],[632,503],[583,552],[-504,552],[-530,526],[-530,-512],[-510,-532]],26)
 for(let x of [-349,449])road([[x,-532],[x,552]],24)
 for(let z of [-410,408])road([[-530,z],[632,z]],24)
 for(let x of [-191,161])for(let k of [-1,1])road([[x,413*k],[x,k===1?552:-532]],16)
 for(let z of [-245,16,230])road([[-530,z],[-349,z]],18)
 for(let z of [-284,16,322])road([[449,z],[632,z]],18)
 function pond(x,z,a,b){
  for(const [w,c] of [[9,'#ddce99'],[5,'#63b8b5'],[0,'#3ba6b4']]){
   far.beginPath();far.ellipse(x,z,a+w,b+w,0,0,2*pi);far.fillStyle=c;far.fill()
  }
  for(let j=0;j<270;j++){
   const A=rnd()*pi*2,l=Math.sqrt(rnd())*.96
   rect(x+cos(A)*a*l,z+sin(A)*b*l,rnd()*5+1,.4,'#caf8ec80')
  }
 }
 pond(548,16,61,223)
 road([[469,16],[627,16]],19)
 const swing=mk(root,548,0,16)
 const deck=mk(swing)
 const gap=pieceOfLake()
 function pieceOfLake(){
  const g=new T.Mesh(plane,new T.MeshStandardMaterial({color:0x398b97}))
  g.rotation.x=-pi/2;g.scale.set(65.4,21,1);g.position.set(548,.067,16);g.visible=false;root.add(g);return g
 }
 B(deck,0x70787d,0,-.41,0,65.5,.93,20.25)
 for(let i=-3;i<=3;i++)B(deck,0xf6d578,i*9,.07,0,5.03,.031,.48)
 const rails=[]
 const bridge={deck,swing,rails,move(f){
  const height=17*f
  swing.position.y=height;gap.visible=f>.001
  for(const a of rails){
   if(a.demolished)continue
   const delta=height-a.collider.low
   if(!delta)continue
   a.collider.top=height+2.87;a.collider.low=height
   a.bounds.min.y+=delta;a.bounds.max.y+=delta
   for(const {g,start,end} of a.ranges){
    const p=g.attributes.position
    for(let i=start;i<end;i++)p.array[i*3+1]+=delta
    p.addUpdateRange(start*3,(end-start)*3);p.needsUpdate=true
   }
  }
 }}
 for(let k of [-1,1]){
  for(let x=480;x<620;x+=7)for(let i=0;i<6;i++)rect(x+i,16+k*7,.5,3.1,'#fff7d9')
  for(const [x,width,moving] of [[496.65,37.3,false],[531.645,32.71,true],[564.355,32.71,true],[599.35,37.3,false]]){
   const first=street.children.length,z=16+k*10
   for(let i=0;i<6;i++)B(street,0x346476,x+width*((i+.5)/6-.5),1.4,z,.48,2.8,.52)
   for(const h of [1.1,2.75])B(street,0xffefd2,x,h,z,width,.24,.44)
   const a=markProp(first,'望湖桥栏杆','metal',street)
   a.collider=wall(x,z,width/2,.35,0,2.87)
   Object.assign(a.collider,{owner:a,low:0,top:2.87})
   if(moving)rails.push(a)
  }
  for(let x of [514,582]){
   B(street,0xe6dcc4,x,14,16+k*11,2.4,28,2.4)
   B(street,0xa14239,x,29,16+k*11,3,2.5,3)
   for(let j=1;j<=5;j++)for(let t of [-1,1])
    beam3(street,0xfff5cb,[x,27,16+k*11],[x+t*6*j,2.6,16+k*10],.118)
  }
 }
 bakeRigid(deck)
 for(let x of [514,582])B(street,0x873d3b,x,24,16,1.4,1.6,24)
 tag(street,'少 荃 望 湖 桥',513.2,24,16,15,1.85,-pi/2)
 // Public pavement, stone kerbs, loading bays and a service road.
 rect(-14,502,320,66,'#dbd2b9')
 for(let z=473;z<536;z+=2.35)rect(-14,z,320,.21,'#b4ad98')
 for(let x=-174;x<145;x+=4.7)rect(x,502,.21,66,'#b4ad98')
 road([[-190,509],[158,509]],19)
 for(let x of [-105,-10,88]){
  for(let j=0;j<10;j++)rect(x,501+j*1.78,7,.82,'#fffce3')
  rect(x-5,505,.48,8,'#fff7e2');rect(x+5,513,.48,8,'#fff7e2')
 }
 for(let j=0;j<6;j++){
  const x=-127+j*48
  rect(x,486,39,15,'#63493137')
  for(let k of [-1,1]){
   const u=x+18*k,z=492
   B(street,0x8b4d2e,u,.62,z,2.48,1.21,6)
   B(street,0xb48358,u,1.32,z,2.6,.14,6.18)
   B(street,0x4b692e,u,1.63,z,2.1,.56,5.35)
   for(let i=0;i<12;i++)B(street,i%3?0xffda91:0xcd504a,u+sin(i*3.9)*.75,2+rnd()*.24,z+(i-6)*.41,.48,.38,.39).rotation.y=i
  }
 }
 const shopNames=['青囊书屋','朝露茶社','百草烘焙','湖畔咖啡','杏林商店','知味小馆']
 function house(x,z,w,d,f,i,side=1,shop=false){
  const h=f*5.4+1.1,col=[0xe9ceaa,0xc2d3d6,0xceb6a4,0x9ac5c8,0xf7e9d0][i%5]
  const first=street.children.length
  const body=wall(x,z,w/2+.4,d/2+.4,0,h+2)
  Object.assign(body,{floors:f,top:h+.55,low:0,boxes:[],ranges:[],tags:[],side,shop,name:shop?shopNames[i%6]:['云杉公寓','城市展厅','望湖旅社','羽林健身馆','微光影院','陶艺工坊'][i%6]})
  rect(x,z,w+8,d+8,'#e1d4bf')
  rect(x+2,z+3,w+1,d,'#53616a')
  B(street,col,x,h/2,z,w,h,d)
  B(street,0x5d686c,x,h,z,w+.8,1.1,d+1)
  B(street,0xbfc8ba,x+w*.25,h+1.2,z,6,2,5)
  for(let k of [-1,1])for(let j=0;j<f;j++){
   const yy=3+j*5.4
   B(street,0x3b636e,x,yy,z+k*(d/2+.1),w-2.9,2.85,.32)
   B(street,0x6e99aa,x+k*w*.5,yy,z,.36,2.74,d-3.5)
   for(let t=-w/2+3;t<w/2;t+=5)B(street,col,x+t,yy,z+k*(d/2+.34),.55,3,.38)
  }
  if(shop){
   const c=[0xb4453e,0x286a61,0xc0762b][i%3]
   B(street,0x27414c,x,2.6,z+side*(d/2+.38),8,5.2,.5)
   for(let t=0;t<12;t++)B(street,t%2?c:0xfff1c3,x+(t-5.5)*w/12,5.25,z+side*(d/2+2.3),w/12,.5,4.1).rotation.x=.2*side
   tag(street,shopNames[i%6],x,7.42,z+side*(d/2+.65),w*.84,3.3,side===1?0:pi,['#9d3630','#20695b','#9e631f'][i%3])
   for(let k of [-1,1]){
    B(street,0x422c24,x+k*9,1.11,z+side*(d/2+9),.4,2.22,.4)
    B(street,0xc57644,x+k*9,2.2,z+side*(d/2+9),4,.28,3.6)
    for(let v of [-3,3])B(street,0x82583a,x+k*9+v,.7,z+side*(d/2+9),1.8,1.4,2)
    const u=x+k*9,v=z+side*(d/2+9)
    for(let a of [-1,1]){
     B(street,0x563728,u+3.79*a,1.97,v,.22,1.6,2.12)
     B(street,0xe6b776,u+3*a,1.41,v,1.83,.13,2.04)
     B(street,0xffecd4,u+1.27*a,2.67,v,.39,.66,.38)
     B(street,c,u+1.27*a,2.75,v,.41,.19,.4)
    }
    B(street,0x5c4535,u,3.61,v,.16,7.15,.16)
    for(let h=0;h<8;h++){
     const a=h*pi/4
     const canopy=new T.BufferGeometry()
     const verts=[u,7.75,v,u+cos(a)*4.6,6.2,v+sin(a)*4.6,u+cos(a+pi/4)*4.6,6.2,v+sin(a+pi/4)*4.6]
     canopy.setAttribute('position',new T.Float32BufferAttribute(verts,3))
     canopy.setIndex([0,2,1]);canopy.computeVertexNormals()
     const cloth=new T.Mesh(canopy,new T.MeshStandardMaterial({color:h%2?c:0xfff3d0}))
     street.add(cloth)
    }
   }
  }
  for(const o of street.children.slice(first)){
   if(o.material.map)body.tags.push(o)
   else{ o.structure=body;structureBox(body,o) }
  }
 }
 for(let i=0;i<6;i++)house(-127+i*48,465,38,26,3,i,1,true)
 for(let j=0;j<14;j++){
  const x=-486+j*78
  if(Math.abs(x+349)>36&&Math.abs(x-449)>36&&Math.abs(x-161)>34&&Math.abs(x+191)>30)
   house(x,-478,48,28,5+j%6,j,-1)
 }
 for(let j=0;j<8;j++){
  const z=-357+j*101
  if([-245,16,230].every(v=>Math.abs(z-v)>38))house(-417,z,53,39,4+j%5,j,1)
 }
 for(let i=0;i<6;i++)house(-300+i*124,595,58,28,4+i%4,i,-1)
 for(let k of [-1,1])for(let i=0;i<10;i++){
  const z=k*496,x=235+i*17
  rect(x,z,12,74,i%2?'#72944a':'#849b55')
  for(let j=0;j<18;j++)rect(x,z-33+j*4,11,1.7,['#ffde70','#56875b','#ed9961'][i%3])
 }
 const lights=[]
 function lamp(x,z){
  const first=street.children.length
  B(street,0x3c4b50,x,5.3,z,.32,10.6,.32)
  B(street,0x435359,x,.7,z,1.1,1.4,1.1)
  B(street,0x244758,x,10.8,z,1.8,.29,1.8)
  B(street,0xffdf95,x,10,z,1.2,1.4,1.2);lights.push([x,10,z]);markProp(first,'路灯','glass',street)
 }
 for(let j=0;j<26;j++){
  for(let z of [-553,574])lamp(-473+j*42,z)
  for(let x of [-552,654])lamp(x,-501+j*40)
 }
 for(let j=0;j<15;j++){
  const x=-132+j*19
  if(j%3===0)lamp(x,506)
  rect(x,528,9,14,'#dbd6b5')
  for(let k of [-1,1])rect(x+4.6*k,528,.39,15,'#ffffff')
  if(j%4===0){
   const first=street.children.length
   B(street,[0x255787,0xe7eee6,0xba441e][j%3],x,1.3,528,4.6,2.3,9)
   B(street,0x344453,x,2.66,528,4.25,1.79,5.5)
   B(street,0xfff9e8,x,3.56,528,4.2,.24,5)
   wall(x,528,2.35,4.55,0,3.7).owner=markProp(first,'停靠车辆','car',street)
  }
 }
 for(const [x,z,txt,a] of [[-492,400,'西环快线　↑',0],[485,32,'望湖桥　→',-pi/2],[86,440,'杏林街　↑',0],[274,-514,'北郊花田　→',pi],[491,389,'滨水公园　↑',0]]){
  for(let k of [-1,1])B(street,0x475255,x+k*6*cos(a),4,z-k*6*sin(a),.42,8,.42)
  tag(street,txt,x,7,z,15,3.3,a)
 }
 // A crescent boardwalk at the south end of the lake.
 const piers=[]
 for(let k=0;k<=50;k++){
  const a=.72+1.71*k/50,x=548+cos(a)*73,z=16+sin(a)*232
  piers.push([x,z])
  if(k%5===0)B(street,0x563b2d,x,1.1,z,.43,2.2,.43)
  if(k>0){
   const [u,v]=piers[k-1]
   for(let y of [.91,2.15])beam3(street,0x966546,[u,y,v],[x,y,z],.136)
  }
 }
 path(piers,14,'#634536')
 path(piers,13,'#b99063')
 for(let t=1;t<piers.length;t++){
  const [x,z]=piers[t],[u,v]=piers[t-1],l=Math.hypot(x-u,z-v)
  for(let j=0;j<l;j++){
   const a=(z-v)/l*6,b=(x-u)/l*6,r=u+j*(x-u)/l,s=v+j*(z-v)/l
   path([[r-a,s+b],[r+a,s-b]],.29,'#715340')
  }
 }
 path([[549,324],[549,254]],15,'#dcd2af')
 path([[449,276],[503,276],[529,253],[570,253],[589,276],[631,276]],11,'#d3c4a5')
 for(let i=0;i<450;i++){
  const a=.63+rnd()*1.88,r=.977+.044*rnd(),x=548+r*cos(a)*61,z=16+r*sin(a)*223
  const h=1.13+rnd()*3.55
  B(street,i%4?0x6f883e:0x9c9c4a,x,h/2,z,.14,h,.16).rotation.z=(rnd()-.5)*.32
  if(i%4===0)B(street,0x92653b,x,h,z,.32,.74,.3)
 }
 for(let x of [522,576]){
  const first=street.children.length
  for(let k of [-1,1])for(let l of [-1,1])B(street,0x523527,x+k*6.4,4.2,264+l*4.3,.55,8.4,.55)
  for(let i=0;i<13;i++)B(street,0x875432,x+(i-6)*1.29,8.12,264,.66,.42,12.4)
  for(let k of [-1,1]){
   B(street,0x603e29,x,7.69,264+k*4.35,16,.58,.53)
   B(street,0x303d42,x+k*3,.75,265,.53,1.5,2.4)
  }
  for(let i=0;i<5;i++)B(street,0xbf8448,x,1.52,264+i*.57,9,.21,.53)
  for(let i=0;i<3;i++)B(street,0xaa6c37,x,2.01+i*.52,266.5,9,.39,.24)
  wall(x,265,4.56,1.65,0,3.26).owner=markProp(first,'滨水廊架','wood',street)
  lamp(x-10,254)
 }
 // Flowering crop rows, a pair of slowly turning wind wheels.
 const rotors=[]
 for(const x of [254,378]){
  const z=-463,first=street.children.length
  B(street,0xdac8a7,x,13,z,2.3,26,2.3)
  const hub=mk(root,x,25,z-1.8);rotors.push(hub)
  for(let j=0;j<4;j++){
   const angle=pi*.5*j
   B(hub,0x785132,6.25*sin(angle),6.25*cos(angle),0,.7,12.5,.65).rotation.z=-angle
   for(let t=0;t<7;t++)B(hub,t<2?0xa94028:0xf4dfa6,(12.4-t*1.21)*sin(angle),(12.4-t*1.21)*cos(angle),-.21,3.08-t*.18,1.1,.41).rotation.z=-angle
  }
  S(hub,0x5a4233,0,0,-.25,1.5,1.5,1.15)
  bakeRigid(hub)
  const mill=markProp(first,'风车','wood',street)
  mill.tags=[hub];wall(x,z,1.26,1.26,0,26).owner=mill
 }
 for(let i=0;i<1510;i++){
  const row=i%10,x=235+row*17+(rnd()-.5)*11,z=-526+rnd()*63,h=1+rnd()*1.36
  B(street,0x598044,x,h*.5,z,.16,h,.21).rotation.z=rnd()*.25
  B(street,[0xf6bc44,0xfff2bd,0xc65837,0xf3c194,0xb69de1][row%5],x,h,z,.62,.34,.68).rotation.y=rnd()*pi
 }
 street.userData.district=true
 bakeRigid(street)
 const map=new T.CanvasTexture(far.canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=5
 const land=new T.Mesh(plane,new T.MeshStandardMaterial({map,roughness:1}))
 land.scale.set(1284,1284,1);land.position.set(50,-.02,0);land.rotation.x=-pi/2;land.receiveShadow=true;root.add(land)
 const out=canvas(1536,1536);out.drawImage(far.canvas,0,0,1536,1536)
 const k=1536/1284
 out.drawImage(worldMap.canvas,213*k,213*k,858*k,858*k)
 return {land,street,map:out.canvas,lights,rotors,bridge}
}

