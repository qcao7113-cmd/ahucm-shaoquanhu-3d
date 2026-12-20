// Rows use a local seed. The 60 original planting slots still consume exactly
// one campus random value each, keeping crosswalks, trees and people stable.
function campusGardens(){
 let plantSeed=265183
 const rand=()=> (plantSeed=plantSeed*48271%2147483647)/2147483647
 const herbs=['白芍','丹参','桔梗','黄芪','薄荷','艾草']
 const greens=[0x498041,0x497239,0x669649,0x80a451,0x438352,0x87a782]
 const colors=[0xf2a8b2,0x9362a6,0x929aea,0xffdb76,0xe2d7ed,0xd1c47a]
 const toColor=n=>new T.Color(n)
 function bedRow(x,z,type,dev,turn=0,length=24){
  const first=part.children.length,verts=[],cols=[],normals=[],indices=[]
  const leaf=toColor(greens[type]),flower=toColor(colors[type])
  let id=0
  function triangle(a,b,c,col,lum){
   const u=new V(...b).sub(new V(...a)),v=new V(...c).sub(new V(...a))
   const n=u.cross(v).normalize()
   for(const p of [a,b,c]){
    verts.push(...p);normals.push(n.x,n.y,n.z);cols.push(col.r*lum,col.g*lum,col.b*lum)
   }
   indices.push(id,id+1,id+2);id+=3
  }
  const co=cos(turn),si=sin(turn)
  const base=(u,y,v,w,h,d,c)=>box(x+u*co+v*si,y,z+v*co-u*si,w,h,d,c,turn)
  base(0,.204,0,length,.408,3.12,0x725341)
  for(const k of [-1,1]){
   base(0,.198,1.63*k,length+.22,.38,.14,0xae9b80)
   base((length/2+.048)*k,.198,0,.14,.38,3.36,0xbba98b)
  }
  const groups=Math.floor(length/(dev?2.08:2.61))
  for(let j=0;j<groups;j++){
   const u=(j+.5+rand()*.27-.14)*length/groups-length/2,v=(rand()-.5)*1.23
   const h=(dev?1.19:1.06)*(.81+rand()*.52)*[.87,1.06,1.02,.91,.74,1.12][type]
   const light=.79+rand()*.39
   const centre=[u,.39,v],top=[u+.09,h+.44,v-.05]
   triangle(centre,[u+.089,.4,v],top,leaf,.48)
   for(let t=0;t<(dev?10:6);t++){
    const a=t*2.4+j*.42+rand()*.4,dx=cos(a),dz=sin(a)
    const w=(.32+.12*rand())*[1,.82,.74,.69,1.07,.51][type]
    const r=.64+.67*rand(),y=.42+h*(.37+.51*rand())
    const root=[u,.403+(t%3)*h*.16,v]
    const tip=[u+dx*r,y+.11*rand(),v+dz*r]
    const mid=[u+dx*r*.5,y+.072,v+dz*r*.5]
    const left=[mid[0]-dz*w,y-.14,mid[2]+dx*w],right=[mid[0]+dz*w,y-.14,mid[2]-dx*w]
    triangle(root,left,tip,leaf,light*(.47+rand()*.56))
    triangle(root,tip,right,leaf,light*(.92+rand()*.62))
   }
   if(type<4||rand()>.76){
    const count=type===1?8:type===0?7:5,pr=type===0?.34:type===2?.29:.19
    for(let k=0;k<count;k++){
     const a=k*2*pi/count+(type===1?k*1.4:0),dx=cos(a),dz=sin(a)
     const y=top[1]+(type===1?k*.085:rand()*.081)
     const root=[top[0],y-.024,top[2]],tip=[top[0]+dx*pr,y+.11,top[2]+dz*pr]
     const foot=pr*.43
     triangle(root,[tip[0]-dz*foot,y+.16,tip[2]+dx*foot],[tip[0]+dz*foot,y+.15,tip[2]-dx*foot],flower,.86+.39*rand())
    }
    if(type===0||type===2)triangle([u-.063,top[1]+.1,v-.16],[u+.024,top[1]+.1,v+.092],[u+.192,top[1]+.1,v-.16],toColor(0xf5bc55),1)
   }
  }
  const g=new T.BufferGeometry()
  for(const [key,data] of [['position',verts],['normal',normals],['color',cols]])g.setAttribute(key,new T.Float32BufferAttribute(data,3))
  g.setIndex(indices)
  draw(g,0xffffff,x,0,z,1,1,1,turn)
  const plant=markProp(first,herbs[type]+'种植畦','wood')
  if(!turn)plant.collider={x,z,w:12,d:1.98,a:0,height:1.48,owner:plant}
 }
 section('药园',-6,-121,5,205,'运动休闲','图书馆以北的药园。模型以白芍、丹参等六种药材布置示范种植畦。','药园',-.43,.92)
 plaza(-6,-122,176,54)
 for(let i=0;i<6;i++){
  const a=-78.5+i*29
  for(const k of [-1,1]){
   const z=-122+k*13
   rect(a,z,25,21,'#85674d',1)
   for(let j=-2;j<=2;j++){random();bedRow(a,z+j*4,i,true)}
  }
  const start=part.children.length
  for(const k of [-1,1])box(a+k*2.4,1.26,-98.6,.17,2.53,.19,0x67503b)
  box(a,2.39,-98.6,6.72,2.85,.37,0x734b32)
  sign(herbs[i],a,2.56,-98.38,6.33,2.18,'#fffae3','#255842')
  box(a,1.32,-98.38,6.33,.22,.03,0xd9b158)
  markProp(start,'药园铭牌','wood')
 }
 section('中草药种植基地',423,-228,3,207,'教学科研','田径场以东、烈山路内侧的带状种植区。种植品种、灌溉设施和种植畦为示意。',null,.78,.74)
 rect(423,-227,20,237,'#cfbc90',2)
 for(let i=0;i<9;i++){
  for(let j=-1;j<=1;j++)bedRow(423+j*5.1,-331+i*26,(i+1)%6,false,pi/2,23)
 }
 const a=part.children.length
 for(const k of [-1,1])box(423+k*5,1.66,-107,.21,3.42,.21,0x604936)
 box(423,3,-107,12.79,2.43,.29,0x69482c)
 sign('中草药种植基地',423,3.03,-106.84,12.25,1.98,'#fff6d2','#255842')
 markProp(a,'种植基地标牌','wood')
}

