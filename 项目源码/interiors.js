function ceilingFans(d,xs,zs,y){
 const {g,shell,B,S}=d
 d.fans=d.fans||[]
 for(let x of xs)for(let z of zs){
  const o=new T.Group()
  g.add(o);d.fans.push(o);o.position.set(x,y,z)
  B(shell,0xe4e0d6,x,(10.28+y)/2,z,.085,10.28-y,.085)
  S(o,0xfff7e3,0,.07,0,.41,.26,.41)
  for(let j=0;j<3;j++){
   const a=2*pi*j/3
   B(o,0xece9df,1.14*sin(a),0,1.14*cos(a),.32,.08,2.18).rotation.y=a
  }
 }
}
function diningDetail(d){
 const {g,shell,B,S,piece,tag,beam3,furnishing,index,north,south}=d
 const dark=0x374344,steel=0xbcbcb9,wood=0xaf8355
 const crock=geom('cupTray',()=>new T.CylinderGeometry(1,.74,1,10))
 ceilingFans(d,[-9.6,9.6],[-9,1.18,9.9],8.89)
 // Bright return stations, tea urns, tray racks, and leaf-patterned glazing.
 for(let k of [-1,1]){
  const x=k*18.32
  furnishing(x,12.04,2.28,4.1,4.26,'metal',k>0?'餐盘回收车':'饮水机',o=>{
   B(o,k>0?steel:0xf8f0da,0,1.19,0,2.17,2.38,4.18)
   B(o,dark,0,2.46,0,2.26,.136,4.27)
   for(let u of [-1,1]){
    for(let w of [-1,1])S(o,0x272d2d,u*.79,.07,w*1.78,.146,.157,.17)
    if(k===1){
     for(let q=0;q<8;q++)B(o,q%2?0xc7d2cc:0xa6b8b6,0,2.62+q*.108,u,1.75,.071,1.45)
    }else{
     piece(o,crock,steel,0,3.46,u,.796,1.83,.796)
     B(o,0x962724,.72,3.37,u,.43,.21,.18)
     B(o,dark,0,4.43,u,1.49,.154,1.39)
    }
   }
  })
  tag(g,k>0?'餐具回收':'免费饮水',x,5.41,12.02,4.11,.99,-k*pi/2,'#355550','#fffcd9')
  for(let i=0;i<3;i++){
   const z=i*9-9
   for(let q=0;q<4;q++){
    const u=4.4+q*.995
    B(shell,0x54716e,19.26*k,u,z+.21,.11,.065,6.54)
   }
   if(south){
    for(let q=0;q<7;q++)B(shell,dark,19.31*k,6.72,z-3.25+q*1.071,.11,4.75,.126)
   }
  }
 }
 if(north&&index===0){
  for(let t of [-1,1])for(let j=0;j<3;j++)B(shell,0xf2f1e7,t*14,9.32,-7+j*7,10.66,.16,.16)
  for(let i=0;i<7;i++)B(shell,0x40484d,(i-3)*.48,9.48,-1,.29,.23,24)
 }else if(south){
  tag(g,'光盘行动   ·   珍惜粮食',-19.31,6.08,-.07,5.87,2.46,pi/2,'#528448','#fffcdf')
  for(let k of [-1,1])B(shell,wood,19.37*k,5.49,4.52,.41,10.26,.87)
 }
}
function academicRoom({g,shell,B,S,piece,tag,beam3,furnishing,heading}){
 const [hall,one,two,three,type,color]=facultyInfo[heading],wood=0xa17143,ivory=0xf1e8cf,steel=0xaab5b3,slate=0x263b40
 const cyl=(o,c,x,y,z,r,h)=>piece(o,geom('roomCyl',()=>new T.CylinderGeometry(1,1,1,12)),c,x,y,z,r,h,r)
 const c=canvas(1000,300)
 c.fillStyle='#1d433f';c.fillRect(0,0,1000,300)
 c.font='bold 75px KaiTi';c.fillStyle='#f8f3d2';c.textAlign='center';c.fillText(two,500,123,945)
 c.font='42px Microsoft YaHei';c.fillText(hall+'    /    '+heading,500,238,925)
 piece(g,plane,texture(c),0,5.05,-14.55,13.46,4.01,1)
 B(shell,wood,0,3,-14.43,13.83,.16,.54)
 for(let k of [-1,1]){
  const x=12.55*k
  tag(g,k<0?one:three,x,7.13,-14.44,9.81,1.63,0,'#'+color.toString(16).padStart(6,'0'),'#fff7e1')
  furnishing(x,-8,9.54,6,4.82,'wood',k<0?one:three,o=>{
   B(o,wood,0,1,0,9.41,2,4.61)
   B(o,ivory,0,2.11,0,9.56,.22,4.78)
   for(let i=-2;i<=2;i++){
    B(o,0x805435,i*1.8,1,2.37,1.71,1.65,.1)
    B(o,0xecdcb7,i*1.8,1.53,2.44,.71,.109,.08)
   }
   if(['science','herb','classic'].includes(type)){
    for(let i=-3;i<=3;i++){
     const u=i*1.24
     if(type==='classic'||k<0&&type==='herb'){
      for(let q=0;q<4;q++){
       B(o,q%2?0x875336:0x976544,u,2.66+q*.82,-.54,1.19,.803,1.97)
       B(o,0xf2dca5,u,2.77+q*.82,.48,.67,.239,.091)
       S(o,0x997735,u,2.49+q*.82,.51,.091,.089,.081)
      }
     }else{
      cyl(o,type==='science'?0x719ba5:0x9a592d,u,2.83,.11,.458,1.21)
      cyl(o,ivory,u,3.47,.11,.406,.142)
      if(type==='herb')for(let j=0;j<6;j++)piece(o,ball,0x567d38,u+.29*sin(j),3.91+.33*cos(j),.11+.29*cos(j),.21,.64,.19).rotation.z=.72*sin(j)
      else{
       cyl(o,0xf6f5de,u,3.83,.11,.17,.74)
       cyl(o,0x426855,u,4.22,.11,.19,.12)
       B(o,0xedddbe,u,2.78,.55,.47,.49,.04)
      }
     }
    }
   }else if(['nurse','meridian','anatomy'].includes(type)){
    B(o,0xf8f5ed,0,2.43,0,9.12,.51,4.34)
    S(o,0xc5d9d3,3.27,2.89,0,1.07,.35,1.68)
    B(o,color,-1.21,2.83,0,5.9,.26,4.3)
    B(o,steel,-3.82,4.14,-1.7,.1,4.02,.1)
    B(o,steel,-3.48,6.07,-1.7,.79,.1,.1)
    B(o,0xb0d4cc,-3.15,5.47,-1.7,.57,1.09,.35)
    if(type!=='nurse'||k<0){
     const skin=0xce9e6a
     S(o,skin,2.67,3.08,0,.69,.6,.61)
     S(o,skin,.79,3.09,0,1.33,.54,.92)
     for(let t of [-1,1]){
      S(o,skin,.71,3.02,t*1.15,1.51,.32,.29)
      S(o,skin,-1.94,3.04,t*.49,1.68,.35,.36)
      if(type==='meridian')for(let j=0;j<6;j++)S(o,0x922526,j*.37-.18,3.59,t*.28,.057,.054,.057)
     }
    }
   }else if(['finance','code','smart'].includes(type)){
    for(let j=-1;j<=1;j++){
     const u=j*3.02
     B(o,slate,u,2.32,-.42,1.47,.12,1.09)
     B(o,slate,u,2.94,-.42,.16,1.36,.16)
     B(o,slate,u,3.78,-.47,2.74,1.83,.16)
     B(o,0x3c737e,u,3.78,-.368,2.54,1.62,.06)
     B(o,0xd4d3c6,u,2.33,1.04,1.99,.15,.76)
     for(let r=-2;r<=2;r++)B(o,r%2?0x95dec5:0xffcb7c,u-.6+r*.36,3.6+.11*r,-.319,.22,.68+.22*r,.035)
    }
   }else if(type==='sport'){
    for(let u of [-3.5,3.5]){
     B(o,steel,u,3.38,0,.19,2.3,.19)
     for(let i=-1;i<=1;i++)cyl(o,slate,u,2.44+.26*(i+1),1,.75,.23)
     for(let i=-1;i<=1;i++)beam3(o,i?slate:color,[u+i*.26,4.55,0],[u+i*.26+.21,4.55,0],1.04-.29*i*i)
    }
    beam3(o,steel,[-4.57,4.55,0],[4.57,4.55,0],.14)
   }else{
    B(o,0x824c2c,0,3.77,-1.51,9.24,3.24,.17)
    for(let j=-1;j<=1;j++){
     B(o,wood,0,3.78+j*1.58,-.67,9.24,.15,1.79)
     B(o,wood,j*4.57,3.78,-.67,.16,3.27,1.79)
    }
    for(let i=-11;i<=11;i++)for(let t of [0,1]){
     const h=.96+.37*Math.abs(sin(i*26+t)),u=i*.37
     B(o,[0x93453b,color,0xcdac6a,0x295052,0xe6daba][(i+16+t)%5],u,2.32+h/2+1.58*t,-.68,.32,h,1.18)
     B(o,ivory,u,2.57+1.58*t,-.07,.26,.08,.05)
    }
    for(let j=0;j<4;j++)B(o,j%2?color:ivory,2.92,2.35+j*.23,1.23,2.1,.21,1.52).rotation.y=j*.12
   }
  })
 }
}
