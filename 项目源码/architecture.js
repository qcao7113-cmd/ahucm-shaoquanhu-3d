// Envelope studies based on campus photographs 060 / 070 / 079 / 091 / 093 / 110.
// One UV atlas serves all wings. Sills, piers, canopies, screens and roof
// equipment are solid geometry. Repeated small metalwork is baked in the atlas.
function campusEnvelope(){
 const ash=0x535a60,slate=0x333d45,ivory=0xf4ebda,stone=0xece4d9,warm=0xb39980,
       rail=0x9da29e,wall=0xf2ede4,lime=0xede6db,chalk=0xf7f5eb,glass=0x406176
 const a=canvas(2048,2048),m=texture(a),tiles=new Map()
 // Geometry changes in one block must not shift the other trees or rooms.
 let envelopeSeed=720125
 const random=()=> (envelopeSeed=envelopeSeed*48271%2147483647)/2147483647
 panes.set('campus-fenestration',m)
 const fills=(x,y,w,h,c)=>{a.fillStyle=c;a.fillRect(x,y,w,h)}
 const pane=(x,y,w,h,p=3,rails=0)=>{
  fills(x-5,y-5,w+10,h+11,'#c5bdb2')
  fills(x-4,y-4,w+8,h+6,'#655e56')
  fills(x-1,y-1,w+2,h+3,'#222f36')
  const bw=w/p
  for(let j=0;j<p;j++){
   const u=x+j*bw,rand=random()
   const tone=['#314955','#3c5362','#456579','#486779','#36505e','#345365'][Math.floor(random()*6)]
   const b=a.createLinearGradient(0,y,0,y+h)
   b.addColorStop(0,'#223440');b.addColorStop(.14,tone);b.addColorStop(.62,'#6a8795');b.addColorStop(1,'#334d5c')
   fills(u+2,y+2,bw-4,h-4,b)
   if(rand>.72){
    fills(u+2,y+3,bw-4,h*(.25+.53*random()),rand>.88?'#87949c':'#abacac')
    for(let k=0;k<bw-6;k+=5)fills(u+k+3,y+4,2,h*.25,'#ffffff22')
   }
   if(rand<.22){
    fills(u+3,y+h*.36,bw-6,h*.34,'#243947')
    fills(u+3,y+h*.7,bw-6,4,'#9ca9ae')
   }
   fills(u+1,y+1,1.5,h-3,'#8e9694')
   fills(u+2,y+2,bw-4,9,'#111b233d')
  }
  fills(x,y+h*.27,w,4,'#24343d')
  fills(x,y+h*.27+4,w,1,'#999e9e')
  fills(x-6,y+h+3,w+12,3,'#fff9ee')
  if(rails){
   fills(x,y+h*.69,w,h*.31,'#252b306b')
   for(let q=0;q<8;q++)fills(x,y+h*.69+h*.04*q,w,2,'#a4a8a9')
   for(let q=0;q<=2;q++)fills(x+w*q*.5-1,y+h*.68,2,h*.32,'#b2bab5')
  }
 }
 const variants=['class','end','shaft','vent','dorm','service','strip','stair','blank','court','dining','panel','bronze','balcony','grille','dark']
 for(let j=0;j<64;j++){
  const type=variants[j%16],v=j>>4
  a.save();a.translate((j%8)*256,Math.floor(j/8)*256)
  a.beginPath();a.rect(0,0,256,256);a.clip()
  fills(0,0,256,256,['panel','bronze'].includes(type)?'#b19d8a':type==='dorm'?'#f2e9dc':type==='dark'?'#515b61':'#f2ede3')
  for(let t=0;t<650;t++)fills(random()*256,random()*256,1+random()*5,1+random()*4,random()>.5?'#9988780a':'#fffff316')
  fills(2,2,252,2,'#beb9ae');fills(2,4,252,2,'#fffef5')
  fills(2,2,1,252,'#d4cfc4')
  switch(type){
   case 'class':case 'panel':{
    pane(32,26,192,174,3)
    fills(32,201,192,49,'#7b807e')
    fills(34,202,188,46,'#656b6c')
    fills(v%2?34:94,202,128,45,'#99938b')
    for(let i=0;i<9;i++)fills(v%2?165:35,203+i*5,55,2,'#383e41')
    fills(29,248,197,3,'#d9d4c7')
    break
   }
   case 'end':pane(26,31,63,169,1);pane(158,31,63,169,1);break
   case 'shaft':pane(71,22,111,214,2,1);break
   case 'vent':for(let i of [48,146])for(let l of [48,145])pane(i,l,54,52,1);break
   case 'dorm':{
    // 058/076: two large sliding windows, charcoal louvres below,
    // and a separate square of four small hinged washroom windows.
    for(const u of [11,95]){
     pane(u,47,67,120,2)
     fills(u-2,173,71,58,'#25363f')
     for(let i=0;i<10;i++)fills(u,175+i*5.5,67,2,'#75838a')
     fills(u-5,167,77,6,'#cfcac0')
     fills(u+32,173,2,58,'#303e43')
    }
    for(let k=0;k<4;k++){
     const u=184+(k%2)*32,t=k<2?52:109
     fills(u-2,t-3,26,46,'#978c7c')
     fills(u,t,23,41,'#1b2d3e')
     fills(u+1,t+3,21,34,'#547687')
     if(k>=2&&v!==k){
      fills(u,t+29,23,12,'#1a252b')
      fills(u-2,t+27,27,5,'#9cabb3')
     }
    }
    break
   }
   case 'service':pane(15,24,115,201,2,1);for(let i=0;i<19;i++)fills(147,43+i*9,92,6,'#5d6461');break
   case 'strip':pane(2,5,252,242,3);break
   case 'stair':pane(59,0,137,253,2);fills(58,200,141,52,'#d3c9b8');break
   case 'court':pane(18,23,220,193,3,1);break
   case 'dining':pane(13,20,230,206,4);break
   case 'bronze':for(let i=0;i<41;i++)fills(i*6.4,2,4.4,253,'#694735');break
   case 'balcony':pane(13,19,230,215,3,1);break
   case 'grille':
    pane(64,56,128,134,2)
    a.beginPath();a.moveTo(128,59);a.lineTo(191,123);a.lineTo(128,187);a.lineTo(65,123);a.closePath()
    a.strokeStyle='#d2cfc1';a.lineWidth=4;a.stroke()
    for(let k of [83,172]){fills(k,57,4,132,'#c7c4b9');fills(65,k,127,4,'#c7c4b9')}
    break
   case 'dark':for(let i=0;i<37;i++)fills(1,1+i*7,254,4,'#333e47');break
  }
  a.restore()
  const g=new T.PlaneGeometry(),uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,(j%8+(3+250*uv.getX(i))/256)/8,1-(Math.floor(j/8)+(253-250*uv.getY(i))/256)/8)
  tiles.set(type+v,g)
 }
 m.map.needsUpdate=true
 function wing(x,z,w,d,n=5,opt={}){
  const {angle=0,style='college',entry=-1,title='',tower='',narrow=false}=opt
  const dorm=style==='northDorm'||style==='southDorm'
  const food=style==='northHall'||style==='southHall',acupuncture=style==='acupuncture'
  const fh=opt.step||(dorm?4.94:food?6.43:5.94),base=opt.base||0,H=base+fh*n+.43
  const body=part.structure={x,z,w:w/2+.28,d:d/2+.28,a:angle,height:H+2.63,top:H+.18,low:base,boxes:[],ranges:[],floors:n,name:part.name,noDoor:entry<0}
  solids.push(body)
  body.name=opt.name||body.name
  const raised=style==='northHall'||style==='hallWest'||style==='hallCorner'
  // B1 is exposed on the plaza side. The three dining levels sit above it.
  if(raised){
   body.low=0
   box(x,base/2,z,w,base,d,0x605f5d,angle)
   box(x,base-.12,z,w+.73,.24,d+.73,0xbfbcb0,angle).fineDetail=true
  }
  const co=cos(angle),si=sin(angle)
  const at=(u,t)=>[x+u*co+t*si,z+t*co-u*si]
  const cub=(u,y,t,l,h,b,c,solid=false)=>{
   const [X,Z]=at(u,t),obj=box(X,y,Z,l,h,b,c,angle)
   obj.fineDetail=!solid
   return obj
  }
  ctx.save();ctx.translate(x,z);ctx.rotate(-angle)
  for(let i=4;i>0;i--)rect(0,0,w+i*1.78,d+i*1.78,'#403c3826',.65*i)
  rect(0,0,w+2,d+2,'#c6c0b1',1)
  ctx.restore()
  cub(0,(H+base)*.5,0,w,H-base,d,wall)
  cub(0,base+.55,0,w+.62,1.08,d+.62,ash)
  cub(0,H,0,w+.8,.36,d+.8,0x91918c)
  function face(j){
   if(style==='hallCorner'&&j!==0&&j!==3)return
   if(style==='hallWest'&&j===1)return
   const l=j%2?d:w,b=(j%2?w:d)*.5,A=angle+j*pi/2
   const c=cos(A),s=sin(A)
   let origin=0
   const pos=(u,t)=>[x+c*(u+origin)+s*(b+t),z-s*(u+origin)+c*(b+t)]
   function B(u,y,t,len,h,dep,col,solid=false){
    const [X,Z]=pos(u,t)
    const o=box(X,y,Z,len,h,dep,col,A)
    o.fineDetail=!solid
    return o
   }
   function F(u,y,t,span,h,style,v){
    const [X,Z]=pos(u,t)
    draw(tiles.get(style+(v??Math.floor(random()*4))),m,X,y,Z,span,h,1,A).castShadow=false
   }
   function word(str,u,y,t,len,h,color='#202d5b'){
    const [X,Z]=pos(u,t)
    ink(str,X,y,Z,len,h,color,A)
   }
   const front=entry===j,side=j%2===1,short=l<26
   const id=opt.towerSide??entry,legend=tower&&j===id
   const module=dorm?9.12:food?7.3:short?5.6:5.32
   const count=Math.max(3,Math.round((l-1)/module)),bay=(l-1)/count
   const start=-l/2+.5, nameWidth=legend?Math.min(2,Math.ceil(count/5)):0
   const core=Math.floor(count/2)
   const unit=(i)=>start+bay*(i+.5)
   for(let i=0;i<count;i++){
    const u=unit(i)
    const spaced=narrow||side&&l<27,shift=opt.rhythm||0
    const spine=!dorm&&!food&&!acupuncture&&!spaced&&count>=8&&
     (opt.core?Math.abs(u)<bay*1.49:(i+shift)%8===5)
    const flank=i===0||i===count-1
    const font=i<nameWidth
    const riser=dorm&&side&&i===core
    let offset=font?.65:spine?.46:0
    for(let r=0;r<n;r++){
     const y=base+.43+(r+.5)*fh
     let type='class'
     if(font)type=r===n-1&&i===0?'grille':'blank'
     else if(dorm){
      type=side?(riser?'stair':'blank'):'dorm'
      if(j===2&&style==='northDorm'&&(i===1||i===count-2))type='service'
      if(!side&&r<2&&style==='southDorm')type=i%3?'panel':'service'
     }else if(style==='hallCorner'||style==='hallWest'){
      type=r===0?'dining':r===1?'strip':i===0||i===count-1?'dark':'dining'
     }else if(food){
      type=(i===0||i===count-1)&&r>0?'vent':style==='northHall'&&r===2?'strip':'dining'
      if(j===2&&i%5===0)type='service'
     }else if(acupuncture&&front)type=r===0?'strip':Math.abs(u)<l*.119?'dark':Math.abs(u)<l*.24?'blank':'end'
     else if(spaced)type=flank?(r===n-1?'grille':'blank'):i%2?'end':'shaft'
     else if(spine)type=opt.core?(i===core?'panel':'vent'):'stair'
     else if(flank)type=i===count-1&&r===n-1?'grille':'end'
     else if(legend&&i===nameWidth)type='shaft'
     else if(legend&&i<nameWidth+3)type='end'
     else if(style==='gallery')type=r===0?'strip':'court'
     else if(style==='labs'&&i%4===0)type='service'
     else if(style==='administration'&&r===n-1)type='strip'
     else if(style==='arts'&&r>0)type='stair'
     if(front&&r===0&&Math.abs(u-(opt.entranceX||0))<Math.min(8,l*.2))type='strip'
     if(!(acupuncture&&front&&r>0))F(u,y,offset+.043,bay+.002,fh+.003,type)
     if(facultyInfo[body.name]&&!font&&r&&!acupuncture&&!spine){
      if(['class','court','shaft','service','panel'].includes(type)){
       B(u,y-fh*.425,.132,bay*.87,.117,.426,0xc4bdb0)
       B(u-bay*.462,y,.15,.185,fh,.45,0xe8e1d5)
      }
      // Recessed outdoor landings between repeated window groups (067 / 069).
      if(i%9===5&&!short&&type!=='vent'&&!front){
       B(u,y,.272,bay*.78,fh*.82,.23,0x3d3935)
       F(u,y,.407,bay*.61,fh*.7,'strip',r%4)
       for(let k of [-1,1])B(u+k*bay*.41,y,.44,bay*.091,fh,.89,0xefe6d7)
       B(u,y-fh*.408,.47,bay*.9,.21,1,stone)
       B(u,y+fh*.424,.44,bay*.95,.37,.93,stone)
       for(let t=0;t<6;t++)B(u,y-fh*.355+t*.233,.83,bay*.8,.049,.062,rail)
       for(let t of [-1,0,1])B(u+t*bay*.378,y-fh*.259,.83,.065,1.63,.063,rail)
      }
     }
     if(type==='balcony')B(u,y-fh*.275,.22,bay-.42,.14,.52,rail)
    }
    if(font||spine){
     B(u,(base+H)/2,offset*.5-.025,bay,H-base,offset,font?ivory:warm)
    }
    if(i===count-1||i===0||(!dorm&&!spaced&&i%2===0&&!(acupuncture&&front))||riser){
     const t=i===count-1?1:-1
     B(u+t*bay*.5,(base+H)/2,.19,flank?.92:food?.69:.46,H-base,.6,flank?ivory:chalk)
    }
   }
   for(let r=1;r<n;r++){
    if(dorm&&r!==2)continue
    B(0,base+.43+fh*r,.156,l,.19,.37,dorm?stone:chalk)
    if(food)B(0,base+.29+fh*r,.41,l+.16,.28,.92,ash)
   }
   B(0,H-.16,.22,l+.66,.42,.69,ivory)
   if(!(style==='northHall'&&j===3||style==='hallWest'&&j===0||style==='hallCorner'&&j===3)){
    B(0,H+.45,-.03,l+.15,.85,.34,stone,true)
    B(0,H+.92,-.03,l+.31,.11,.54,ash)
   }
   if(style==='hallCorner'){
    const size=Math.floor(l*.48)
    for(let i=-size;i<=size;i++){
     B(i*1.01,H*.51,.41,.23,H*.93,.81,i%4===0?ivory:0xaa8158)
    }
    for(let y of [1,6.81,13.18,H-.17])B(0,y,.74,l+.37,.42,1.65,ivory)
    if(j===0){
     B(0,H*.71,.94,l-.35,2.56,.32,0x6e4231)
     word('北 食 堂',0,H*.71,1.17,8.92,2.1,'#fff5e0')
    }
   }
   // Photos 060, hlxy-70: an offset pale wing, three single lights and
   // square paired vents sit between the vertical name and the glass lobby.
   if(title==='护理学院'&&front){
    B(-33.54,H/2,.83,35.91,H,1.41,ivory)
    for(let r=0;r<5;r++){
     const y=.43+(r+.5)*fh
     B(-33.54,y+2.9,1.546,35.81,.062,.051,0xbfb8b0)
     F(-36.75,y,1.56,5.66,5.94,'class',r%4)
     F(-26.74,y,1.56,9.67,5.94,'end',r%4)
     B(-26.74,y,1.614,2.17,5.87,.066,wall)
     B(-26.74,y+.17,1.72,1.53,4.26,.13,0x365061)
     B(-26.74,y+1.32,1.79,1.49,.14,.07,0x233744)
     F(-10.4,y,.77,6.19,fh,'vent',r%4)
     F(10.41,y,.77,6.19,fh,'vent',(r+1)%4)
     if(r)for(let k of [-1,1]){
      F(5.59*k,y,.83,2.69,fh,'dark',r%4)
      F(14.75*k,y,.78,3.17,fh,'shaft',r%4)
     }
    }
    F(-46.64,H-3,1.569,6,6,'grille')
    for(let t=0;t<3;t++)word('惟是楼'[t],-46.64,H-8.3-2.76*t,1.66,2.93,2.97)
    B(-33.54,H+.07,.75,36.31,.41,2.11,stone)
    B(-33.54,H+2.8,.25,36.31,.27,4.51,ash,true)
   }
   const lectureSouth=front&&(title==='公共教学楼 B 区'||title==='人体科学馆')
   if(lectureSouth)teachingSouth({B,F,word,l,H,fh,n,body,opt})
   if(legend&&title!=='护理学院'&&!lectureSouth){
    const u=start+nameWidth*bay/2,h=Math.min(2.16,fh*.36)
    for(let k=0;k<tower.length;k++)word(tower[k],u,H-fh*1.34-k*h*1.19,.89,h*1.21,h*1.21)
   }
   // The shallow roof gallery surrounds a genuinely open equipment court.
   if(!food&&!dorm&&opt.eaves!==false){
    const k=Math.max(2,Math.round(l/5.8))
    for(let i=0;i<k;i++){
     const u=l*((i+.5)/k-.5)
     F(u,H+1.79,-.56,l/k,1.8,'bronze')
     B(u,H+1.71,-.7,l/k,1.79,.22,0x755445)
     B(u-l/(2*k),H+1.74,-.55,.34,2.14,.54,chalk)
     B(u,H+2.45,-1.86,.27,.42,4.2,stone)
    }
    B(0,H+2.81,-.52,l+2.3,.3,3.36,ash,true)
    B(0,H+2.87,1.16,l+2.42,.18,.16,0xa0a5a3)
    B(0,H+2.52,1.02,l+2.2,.12,.24,slate)
   }else if(dorm){
    B(0,H+1.01,.36,l+1.72,.24,1.33,slate,true)
    if(!side){
     B(0,H+1.55,-1.73,l*.81,.35,4.51,ash,true)
     for(let u=-l*.37;u<l*.406;u+=6.18)B(u,H+.95,-1.46,.34,1.43,.36,wall)
    }
   }
   if(front&&style!=='northHall'&&title!=='大学生活动中心'){
    origin=opt.entranceX||0
    const portal=Math.min(l-2.22,acupuncture?l*.84:food?l*.62:style==='arts'?l*.75:dorm?13.3:21.2)
    const nP=acupuncture||food?6:4,h=fh+.15
    const reach=acupuncture?3.55:food?4.68:3.26
    const [X,Z]=pos(0,reach+2.95)
    body.porch={x:X,z:Z,nx:s,nz:c}
    ctx.save();ctx.translate(X,Z);ctx.rotate(-A)
    plaza(0,-1,portal+4.3,11.1)
    ctx.restore()
    for(let i=0;i<nP;i++){
     const u=portal*((i+.5)/nP-.5)
     F(u,base+h*.5,.84,portal/nP,h,'strip')
     B(u,base+h*.5,.65,portal/nP,h,.32,slate)
    }
    for(let i=0;i<=nP;i++){
     const u=portal*(i/nP-.5)
     B(u,base+h/2,1,.14,h,.19,0x212e36)
     if(i!==nP/2)B(u,base+h/2,reach-.44,.84,h,.96,ivory,true)
    }
    for(let k of [-1,1]){
     B(k*1.24,base+2.84,1.04,2.38,4.78,.11,0x335263)
     B(k*1.24,base+2.62,1.16,2.38,.14,.11,0xdfd4b4)
     B(k*.38,base+2.61,1.31,.071,1.47,.12,0xe2ce9b)
     B(k*2.49,base+2.66,1.12,.16,5.21,.16,rail)
     const [X,Z]=pos(k*3.67,1.14)
     sign(k>0?'出  口':'入  口',X,base+4.89,Z,1.8,.74,'#fffdf7','#1e4874',A)
     B(k*portal*.35,base+h-.42,reach*.63,1.54,.16,.69,0xffe2ae)
    }
    for(let j=0;j<3;j++)B(0,base+.12*j+.12,reach+2.11-j*.68,portal+1.25,.23,1.62,0xc9c3b7)
    B(0,base+.26,reach*.53,portal+.44,.52,reach+1.78,0xc0b9ab)
    B(0,base+h+.15,reach*.5,portal+1.01,.44,reach+1.53,slate,true)
    if(acupuncture){
     const faceDepth=reach+.92
     B(0,(H+h)/2,reach*.5,l-.6,H-h,reach+1.74,wall,true)
     for(let r=0;r<6;r++)B(0,h+r*2.05,faceDepth,l-.8,.052,.05,0xd5c9b9)
     for(let k of [-1,1]){
      for(let f=0;f<2;f++)for(let j=0;j<3;j++){
       const v=k*(15.78+j*3.45),y=h+3.11+f*5.33
       B(v,y,faceDepth+.04,1.47,4.42,.13,0x968a75)
       B(v,y,faceDepth+.15,1.2,4.16,.14,0x324653)
       B(v,y-.83,faceDepth+.25,1.22,.087,.15,ash)
       B(v,y-2.19,faceDepth+.25,1.58,.12,.43,stone)
      }
     }
     B(0,h+5.84,faceDepth+.12,11.32,10.58,.15,slate)
     for(let j=0;j<44;j++)B(0,h+.76+j*.237,faceDepth+.22,11.17,.098,.1,0x56636e)
     B(0,H+.09,reach*.5,l+.38,.28,reach+2.3,ivory,true)
     B(0,H+1.16,reach+.76,l-.7,1.86,.28,0x815d4c)
     for(let k=-5;k<=5;k++)B(k*5.86,H+1.24,reach+.91,.31,2.3,.33,chalk)
     B(0,H+2.57,reach*.5,l+.54,.33,reach+2.81,ash,true)
     word(title.split('').join(' '),0,h+4.86,faceDepth+.35,22.63,2.56,'#ce983e')
     word(title.split('').join(' '),-.06,h+4.93,faceDepth+.39,22.63,2.56,'#efb652')
    }else if(title==='护理学院'){
     B(0,h+.13,reach+.77,portal+1.04,.59,.31,0x435963)
     for(let i=-4;i<=4;i++)B(i*2.31,h-.105,reach/2,2.19,.11,reach+1.36,0x8da8ad)
    }else{
     const len=Math.min(portal,Math.max(7.35,title.length*1.82))
     B(0,base+h+1.08,reach+.46,portal+.99,1.94,.6,dorm?0x52493f:food?0x824835:lime,true)
     word(title,0,base+h+1.04,reach+.82,len,1.83,dorm||food?'#fff2c9':'#8b6028')
    }
   }
   if(front&&style==='northHall')northEntrance({B,F,word,pos,body,base})
   if(front&&title==='大学生活动中心')activityHallFront({B,F,word,pos,body,H})
   if(j===0&&style==='arts')activitySouth({B,F,H,west:x<117})
   if(front&&style==='southHall')southEntrance({B,F,word,pos,body})
   if(front&&facultyInfo[title])facultyFront({B,F,word,pos,body,title,portal:Math.min(l-2.22,acupuncture?l*.84:21.2),reach:acupuncture?3.55:3.26,h:fh+.15,H,fh,l,style,angle:A})
   origin=0
   if(dorm)dormDetail({B,F,word,j,l,n,fh,side,H,style,count,bay,unit,opt})
   if(dorm&&side){
    const t=j===1?1:-1
    const u=-t*l*.295
    // External stair tower and exposed landings at the narrow end.
    B(u,H*.5,.57,6.31,H+1.17,1.24,stone,true)
    B(u,H+1.03,.41,6.6,.23,2.12,ash,true)
    for(let r=0;r<n;r++){
     F(u,fh*(r+.5)+.43,1.23,4.8,fh,'stair',r%4)
     if(style==='southDorm'||opt.number%3===0){
      B(u+t*4.92,r*fh+.42,.91,3.85,.24,1.85,ash)
      B(u+t*4.92,r*fh+1.29,1.8,3.84,.13,.16,rail)
      for(let k of [-1,0,1])B(u+t*4.92+k*1.75,r*fh+.86,1.8,.12,.84,.11,rail)
     }
    }
    const label=t*l*.314
    B(label,9.43,.49,4.6,2.82,.2,0x223753)
    word(opt.number+' 栋',label,9.43,.65,3.86,1.84,'#f1ebde')
   }
   if(dorm&&!side){
    B(0,H+1.85,-.23,l*.91,.27,3.28,slate,true)
    if(style==='southDorm')B(0,fh*2+.51,.26,l,.61,.76,ash)
   }
   if(style==='northHall'&&j===3){
    // The cut-back corner leads onto the broad plaza facing the dorms.
    B(0,H-.69,.46,l-1,.41,.95,slate)
    for(let k of [-1,1]){
     for(let t=0;t<3;t++)B(k*(l*.44-t*2.31),H*.46,.81,.57,H*.89,1.43,wall)
    }
   }
   if(style==='southHall'&&j===0){
    // Seen beyond the field in photo 066. Narrow projecting sashes and
    // grey vertical fins rather than the regular classroom rhythm.
    B(0,H*.5,.61,l-.22,H,1.15,0x57616b,true)
    for(let k of [-1,1])B(k*l*.44,H*.5,1.42,l*.12,H,1.42,ivory,true)
    for(let i=0;i<13;i++){
     const p=(i-6)*3.18
     if(i!==12){
      for(let n=0;n<3;n++){
       const y=3.17+n*5.5
       F(p+1.59,y,1.24,2.67,5.61,'strip',i%4)
       if(n===1){
        B(p+1.59,y-.68,1.57,2.41,2.05,.14,0x759fb5).rotation.x=-.31
        B(p+1.59,y-1.66,1.87,2.54,.12,.16,0x344352)
       }
      }
     }
     B(p,8.23,1.4,.71,16.45,1.19,0x83888d)
    }
    for(let j of [5.98,11.5])B(0,j,1.66,l*.72,.27,.49,0x8e9398)
    B(0,H-1.76,1.82,l-.24,4.49,1.05,ivory,true)
    word('岐黄社区综合服务中心',0,H-1.93,2.39,21.6,1.9)
   }
  }
  for(let j=0;j<4;j++)face(j)
  if(opt.tallStair)roofTower({cub,H,w,d})
  if(w>=24&&d>=13&&!food){
   cub(-w*.256,H+1.65,0,6.71,3,5.65,0xbdb4a5,true)
   cub(-w*.256,H+3.21,0,7.34,.22,6.04,ash,true)
   if(!opt.tallStair)for(let j=0;j<3;j++){
    cub(w*.222+j*1.74,H+.85,0,1.48,1.41,3.11,0xd2d2ca,true)
    for(let k of [-1,1])cub(w*.222+j*1.74,H+.86,1.58*k,1.26,.94,.085,0x516266)
   }
  }
  if(food){
   // North canteen: a long sunken rectangular rooflight. South: rooftop solar arrays.
   if(style==='northHall'){
    cub(0,H+.23,0,w*.235,.31,d*.68,slate,true)
    for(let k of [-1,1]){
     const q=cub(k*w*.057,H+1.2,0,w*.118,.29,d*.664,0x628592,true)
     q.rotation.z=-k*.14
     for(let i=-5;i<=5;i++)cub(k*w*.057,H+1.42,i*d*.066,w*.118,.14,.19,rail).rotation.z=-k*.14
    }
    cub(0,H+1.96,0,.22,.23,d*.66,rail,true)
   }else{
    for(let i of [-1,1])for(let k=0;k<8;k++){
     const u=i*w*.26,t=-d*.318+k*d*.085
     cub(u,H+.89,t,w*.31,.24,6.56,0x344f66,true).rotation.x=.16
     for(let j=-4;j<=4;j++)cub(u+j*w*.039,H+1.06,t,.097,.12,6.6,rail).rotation.x=.16
     for(let j=-2;j<=2;j++)cub(u,H+1.05-.24*j,t+1.54*j,w*.31,.066,.08,rail)
     cub(u,H+1.49,t-2.97,w*.31,.19,.12,rail)
     for(let j of [-1,1])cub(u+j*7.35,H+.81,t-2.94,.11,1.34,.16,ash)
    }
    for(let t of [-41,6,39]){
     const sx=t===6?-21:3
     cub(sx,H+2.04,t,11.2,3.86,16.7,stone,true)
     cub(sx,H+4.06,t,11.64,.22,17.13,cream,true)
     for(let j=0;j<5;j++)cub(sx,H+1.26+j*.4,t+8.4,8.4,.29,.19,ash)
    }
    for(let j=-3;j<=3;j++){
     const t=-14+j*4.06
     cub(0,H+1.1,t,5.8,1.79,3.9,0xb7b1ac,true)
     for(let k of [-1,1]) {
      const [U,W]=at(k*1.43,t)
      cy(U,H+2.05,W,1.2,.14,slate,1,12)
      cy(U,H+2.14,W,.34,.14,rail)
      cub(k*1.43,H+2.2,t,2.19,.08,.21,rail)
     }
    }
   }
   for(let i of [-1,1]){
    cub(i*w*.32,H+1.7,d*.36,9,2.92,7,0xd4d0c3,true)
    cub(i*w*.32,H+3.23,d*.36,9.48,.24,7.21,rail,true)
    for(let j=0;j<5;j++)cub(i*w*.32,H+.72+j*.39,d*.36+3.56,7,.22,.19,slate)
   }
  }
  if(acupuncture){
   for(let j=-4;j<=4;j++){
    const u=j*5.49
    cub(u,H+.44,0,5.16,.34,11.6,0x425365,true)
    for(let v of [-4,-2,0,2,4])cub(u,H+.65,v,5.26,.058,.11,0xa5afb0)
    for(let t of [-1,1])cub(u+t*1.29,H+.64,0,.065,.06,11.53,0x91a3a9)
    cub(u-2.74,H+2.31,0,.39,.52,14.16,0xebdfca,true)
    for(let t of [-1,1])cub(u-2.74,H+1.19,t*4.6,.29,2.08,.39,stone,true)
   }
  }
  return body
 }
 // The long west end (070, 069, zxylc-27). Two limestone end bays frame
 // a recessed brown stair tower. The white bands step forward of the
 // balustrades, so the balconies have a real reveal from the bend in the road.
 function westElevation(bodies){
  const [north,west,east,south]=bodies
  const A=-pi/2,fh=5.94,H=fh*5+.43
  const zinc=0x657076,trim=0xd8cdbc,taupe=0xb49a81,shade=0x6d635d
  const B=(z,y,x,w,h,d,c=wall,solid=false)=>{
   const o=box(x,y,z,d,h,w,c);o.fineDetail=!solid;return o
  }
  const F=(z,y,x,w,h,kind,v=0)=>draw(tiles.get(kind+v),m,x,y,z,w,h,1,A).castShadow=false
  const owner=z=>{part.structure=z<50.28?north:z<87.72?west:south}
  for(const [b,z,w] of [[north,north.z,17.29],[west,69,37.43],[south,south.z,17.29]]){
   part.structure=b
   B(z,H/2,171.51,w,H,1.22,wall,true)
   B(z,.51,170.84,w,1.02,.26,zinc)
   B(z,H-.17,170.69,w,.39,.57,ivory)
   B(z,H+2.77,170.68,w+.12,.29,2.44,ash,true)
   for(let r=1;r<=5;r++)B(z,.37+r*fh,170.845,w,.048,.14,0xcfc7bd)
  }
  // From left to right: the vertical name, open stair landings, paired
  // casements, shadow joints, the centre bays, then the mirrored end bay.
  for(const k of [-1,1]){
   const z=69+22.55*k
   for(let r=0;r<5;r++){
    const Y=.43+fh*(r+.5),p=z+2.81*k
    owner(p)
    B(p,Y,170.72,4.51,5.3,.34,0x504941)
    F(p,Y,170.53,3.45,4.32,'strip',(r+1)%4)
    for(let q of [-1,1])B(p+2.28*q,Y,170.17,.62,fh,1.54,ivory)
    B(p,Y+2.29,170.07,4.92,1.28,1.74,ivory)
    B(p,Y-2.13,170.07,4.92,1.51,1.74,wall)
    B(p,Y-1.38,170,4.14,.15,1.6,shade)
    if(r>0){
     for(let i=0;i<6;i++)B(p,Y-1.32+i*.27,169.39,4.39,.066,.073,rail)
     for(let i=-1;i<=1;i++)B(p+i*1.87,Y-.63,169.38,.091,1.46,.08,zinc)
    }
    const end=z-3.73*k
    owner(end)
    for(let u of [-1,1]){
     const q=end+u*1.36
     B(q,Y+.24,170.78,2.24,4.34,.21,shade)
     F(q,Y+.24,170.63,1.94,4.09,'strip',(r+1+u)%4)
     B(q,Y-1.96,170.42,2.27,.15,.61,trim)
     B(q,Y+.91,170.59,1.98,.13,.16,zinc)
     if((r+u+k)%3===0)B(q,Y-.45,170.42,1.88,2.43,.094,glass).rotation.z=.193
    }
    const inner=69+k*13.17
    owner(inner)
    B(inner,Y,170.65,5.35,fh,.5,shade)
    B(inner,Y+.54,170.36,2.94,2.91,.25,0x403d3b)
    F(inner,Y+.54,170.18,2.53,2.49,'strip',r%4)
    B(inner,Y-.8,170.07,2.99,.21,.54,stone)
    for(let j=0;j<9;j++)B(inner,Y-1.19-.14*j,170.27,2.69,.082,.26,ash)
   }
   const end=69+k*31.89
   owner(end)
   F(end,H-3.08,170.73,5.54,5.49,'grille')
  }
  part.structure=west
  B(69,H/2,170.18,20.28,H,2.04,taupe,true)
  B(69,H+.09,170.25,20.6,.36,2.18,stone)
  for(let i=-2;i<=2;i++){
   const z=69+i*3.61
   B(z,1.71,169.06,3.55,3.42,.21,0x887763)
   for(let r=0;r<5;r++){
    const y=.43+(r+.5)*fh
    if(r===0){
     F(z,2.77,168.91,3.41,4.82,'strip',(i+2)%4)
     continue
    }
    const w=i%2?3.08:2.19
    B(z,y+.22,169.04,w+.1,4.34,.32,0x695b4c)
    F(z,y+.21,168.87,w-.22,4.1,'strip',(r+i+4)%4)
    B(z,y-1.89,168.71,w+.14,.14,.51,stone)
    B(z,y+.82,168.78,w,.102,.18,0x2e3439)
    if(i%2)for(let n=0;n<8;n++)B(z,y-2.02-n*.085,168.87,w,.045,.14,0x65605c)
   }
  }
  for(let k of [-1,1])B(69+k*10.14,H/2,169.07,.31,H,.45,0x68584b)
  part.structure=north
  for(let i=0;i<3;i++)ink('至精楼'[i],170.64,22.49-i*2.82,37.11,2.84,2.84,'#202552',A)
  part.structure=south
 }
 wing.westElevation=westElevation
 return wing
}
