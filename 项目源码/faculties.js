// Building names and connected wings follow the labelled campus aerial.
// Indoor exhibits, bands of colour and the entrance directories are interpretive.
const facultyInfo={
 '药学院':['惟新楼','药用植物标本室','药剂学实验室','本草园地','herb',0x305641],
 '人文与国际教育交流学院':['惟新楼','国际交流','汉语课堂','杏林书画','global',0x426585],
 '护理学院':['惟是楼','护理实训','健康评估','护理技能中心','nurse',0x377984],
 '医药经济管理学院':['惟是楼','健康经济','案例研讨','管理实训','finance',0x8d5b37],
 '马克思主义学院':['惟是楼','理论课堂','经典研读','实践教育','history',0x873931],
 '医药信息工程学院':['惟是楼','信飞现代产业学院','智慧医疗','计算机实验室','code',0x305378],
 '中西医结合学院':['至精楼','生命科学学院','联合教学','实验中心','science',0x506b67],
 '中医学院':['至精楼','第一临床医学院','新安书院','经典研习','classic',0x744332],
 '针灸推拿学院':['至精楼','康复医学院','针灸实训','推拿实训','meridian',0x84542f],
 '体育健康学院':['至精楼','体能测评','运动训练','体育教研','sport',0x206c68],
 '研究生院':['至精楼','研究生培养','学位服务','学术交流','postgrad',0x575578],
 '公共教学楼 A 区':['至诚楼','A 区','阶梯教室','共享自习室','lecture',0x326456],
 '公共教学楼 B 区':['至诚楼','B 区','智慧教室','教师休息室','smart',0x305c72],
 '人体科学馆':['至诚楼西侧','人体科学','主题展厅','科普讲堂','anatomy',0x6f5d54]
}
// Recessed white teaching wings behind the small lawn. The aerial (149)
// separates the tall lecture block on the west from the lower return, which
// has a dark slot between two ranges and a short fin wall on its right.
function teachingSouth({B,F,word,l,H,fh,n,body,opt}){
 const pale=0xf2ebdf,dark=0x343f46,stone=0xb5a997,grey=0x827668
 const lo=body.name==='公共教学楼 B 区'
 if(lo){
  // Keep a real recess behind the canopy; the door plane is at depth .84.
  B(2.4,(H+fh)/2,.54,l-6,H-fh,1.02,pale,true)
  for(const k of [-1,1])B(k*33.9,fh/2,.54,46.5,fh,1.02,pale,true)
  for(let r=0;r<n;r++){
   const y=.43+fh*(r+.5)
   B(3,y+fh*.44,1.14,l-7,.3,.54,0xe3ddd1)
   for(let i=0;i<15;i++){
    const u=-52.8+i*6.23
    if(r===0&&Math.abs(u)<12)continue
    if(i===5){
     F(u,y,1.094,5.77,fh,'dark')
     B(u,y-1.53,1.56,6.21,.46,1.61,0xb7aca1)
     continue
    }
    F(u,y,1.11,5.86,fh,'class',(r+i)%4)
    B(u-2.91,y,1.45,.62,fh,.92,pale)
    B(u,y-2.29,1.37,5.92,.28,.82,0xe1d7c6)
   }
  }
  B(43.23,H*.49,1.71,12.16,H*.96,1.79,grey,true)
  for(let k of [-1,1])for(let j=0;j<2;j++)B(43.23+1.43*k,14.88+j*2.21,2.68,1.37,1.39,.17,dark)
  B(55.7,H*.49,1.67,12.81,H*.96,1.27,dark)
  for(let i=0;i<5;i++)B(49.51+i*2.91,H*.49,2.44,1.65,H*.96+.41,1.61,pale,true)
  for(let i=1;i<n;i++)B(55.67,fh*i+.36,2.33,12.26,.16,.12,stone)
  for(const k of [-1,1])B(k*33.9,.64,1.12,46.5,1.28,.62,grey)
  B(-59.62,H*.5,.96,7.41,H,.61,pale,true)
  F(-59.62,H-3.02,1.29,5.64,5.38,'grille',1)
  for(let i=0;i<3;i++)word('至诚楼'[i],-59.62,H-8.27-i*2.82,1.35,2.87,2.89)
  B(3.47,H+.09,1.61,117,.55,2.45,stone,true)
  B(3.47,H+2.87,1.61,117,.27,2.88,dark,true)
 }else{
  // Higher lecture block and recessed returns. Alternate solid columns with
  // large glazed bays and an enclosed stair at the link to the classrooms.
  for(let k of [-1,1]){
   for(let j=0;j<5;j++){
    const u=k*(3.3+j*3.63)
    for(let r=0;r<n;r++){
     if(!r&&Math.abs(u)<10)continue
     const y=.43+fh*(r+.5)
     F(u,y,.79,3.54,fh,j===2?'shaft':'class',(r+j+1)%4)
     B(u,y-2.12,.95,3.66,.25,.68,stone)
    }
    const base=Math.abs(u)<10?fh:0
    B(u+k*1.83,(H+base)*.5,1.1,.64,H-base,1.42,pale)
   }
  }
  B(0,H+.2,.92,l,.64,1.58,pale,true)
  B(0,H+2.8,.92,l,.37,2.38,dark,true)
  B(l*.46,H/2,.9,3.29,H,1.94,grey,true)
 }
}
// Square return towers, louvres and walkway canopies visible over the
// west classrooms in 149 and in the planted inner court in 070.
function roofTower({cub,H,w,d,labs=false}){
 const lintel=0x686562,ash=0xa19387,stone=0xe1dacf
 const x=w*.314,z=d*.177,h=labs?4.1:8.81
 cub(x,H+h/2,z,8.3,h,6.3,ash,true)
 for(let k of [-1,1]){
  for(let t=0;t<7;t++){
   const y=H+h-.51-.314*t
   cub(x,y,z+3.21*k,7.12,.21,.22,lintel)
   cub(x+4.22*k,y,z,.21,.21,5.72,lintel)
  }
  cub(x+3.92*k,H+h*.49,z,.34,h,6.56,stone,true)
 }
 cub(x,H+h+.16,z,8.92,.34,6.96,lintel,true)
}
// Pairs of bedroom windows, vents, end stair bays and a dark plinth.
// The floor bands in 058/076/091 are thinner than the teaching blocks.
function dormDetail({B,F,word,j,l,n,fh,side,H,style,count,bay,unit,opt}){
 const pale=0xf3eee4,curb=0xc6c0b4,frame=0x444d53,slate=0x67615e
 const south=style==='southDorm'
 if(side){
  const k=j===1?1:-1
  const u=-k*l*.295
  B(u,H*.5,1.41,5.92,H,1.24,pale,true)
  for(let r=0;r<n;r++){
   const y=.43+(r+.5)*fh
   B(u,y,2.12,2.33,fh*.88,.21,frame)
   F(u,y,2.26,2.02,fh*.79,'strip',(r+1)%4)
   B(u,y-fh*.427,2.27,2.68,.165,.49,curb)
   B(u,y+.86,2.29,2.22,.098,.17,frame)
   for(let t=0;t<5;t++)B(u+k*4.89,y-1.51+t*.237,1.93,3.72,.052,.062,frame)
  }
  B(u,H+.89,1.4,6.71,.22,2.32,frame,true)
  B(u+k*3.12,H*.51,.89,.28,H,1.54,0x555451)
  return
 }
 for(let r=0;r<n;r++){
  const y=.43+fh*(r+.5)
  B(0,y+fh*.491,.1,l,.089,.19,curb)
  if(south&&r<2){
   for(let i=0;i<count;i++){
    const u=unit(i)
    if(!j&&Math.abs(u)<7.8)continue
    B(u,y,.31,bay,fh,.53,slate)
    for(let q of [-1,1]){
     B(u+q*bay*.225,y+.22,.62,bay*.357,3.01,.15,0x202b32)
     F(u+q*bay*.225,y+.23,.73,bay*.324,2.79,'strip',(r+i)%4)
     B(u+q*bay*.225,y-1.27,.83,bay*.378,.096,.54,curb)
    }
   }
   B(0,y+fh*.49,.61,l+.53,.25,.87,r?frame:curb)
   continue
  }
  for(let i=0;i<count;i++){
   if(j===2&&!south&&(i===1||i===count-2))continue
   const u=unit(i)
   B(u-bay*.157,y-fh*.18,.123,bay*.635,.089,.31,curb)
   B(u-bay*.157,y+fh*.333,.083,bay*.64,.083,.22,curb)
   if((i*13+r*5+opt.number)%4===1){
    const x=u+bay*.273
    B(x,y-.074,.17,bay*.084,.761,.1,0x527183).rotation.x=-.32
    B(x,y-.431,.273,bay*.093,.058,.093,frame)
   }
  }
 }
 for(let k of [-1,1])B(k*(l*.5-.31),H*.5,.312,.39,H,.72,pale)
}
// The west lobby has a broad, raised stair behind the south gate. The north
// and south ranges are not identical (see hlxy-69 and xb-152).
function activityHallFront({B,F,word,pos,body,H}){
 const pale=0xeee6d6,metal=0x41525e,slat=0x745447
 B(0,12.31,1.01,49.86,24.62,1.84,pale,true)
 B(0,H+.94,.87,51.11,.43,3.87,metal,true)
 B(0,12.97,2.01,39.24,17.69,.48,0x36444d)
 for(let j=-8;j<=8;j++){
  F(j*2.22,10.17,2.32,2.2,6.98,'strip',(j+8)%4)
  B(j*2.22,17.98,2.46,.28,7.12,.53,pale)
  for(let i=-2;i<=2;i++)B(j*2.22+i*.413,17.99,2.47,.19,6.79,.33,slat)
 }
 for(let i=-3;i<=3;i++)F(i*5.1,3.46,2.34,5.03,6.52,'strip',i+3&3)
 B(0,14.37,2.35,40.26,.84,1.65,pale)
 B(0,13.56,2.95,35.73,1.25,.21,0x983b29)
 word('安徽中医药大学　大学生活动中心',0,13.58,3.092,23.61,1.07,'#ffe9b5')
 B(0,6.94,3.23,40.69,.64,3.49,pale,true)
 for(let k of [-1,1]){
  B(k*19.48,7.14,2.25,1.48,14.28,1.77,pale,true)
  for(let j=0;j<2;j++)B(k*16.9,6.27+j*4.72,2.62,.39,4.68,.64,metal)
 }
 // Leave a clear landing between the entrance flight and the two side flights.
 const step=(u,t,w,d,y)=>{
  B(u,y-.162,t,w,.32,d,pale)
  B(u,y-.071,t+d*.5,w,.104,.08,metal)
  const [x,z]=pos(u,t)
  body.boxes.push({x,z,w:w/2,d:d/2,top:y,low:y-.32,a:-pi/2,owner:body,stair:true})
 }
 step(0,4.08,33,4.29,7.31)
 for(let i=0;i<22;i++)step(0,6.45+i*.636,13.44,.644,7.31*(1-i/22))
 for(let k of [-1,1]){
  B(k*6.79,3.65,13.12,.51,1.09,16.24,pale).rotation.x=.478
  for(let j=0;j<6;j++){
   const t=6.45+j*2.68,y=7.3-j*1.38
   B(k*6.74,y+.69,t,.071,1.46,.075,metal)
  }
  B(k*6.74,5.31,13.12,.09,.11,15.12,metal).rotation.x=.478
 }
 const [x,z]=pos(0,21.85)
 body.porch={x,z,nx:-1,nz:0,stairs:true,atFoot:true}
 plaza(x+11,z,23.86,47.81)
}
function activitySouth({B,F,H,west}){
 const cream=0xf4edde
 B(0,12.32,.81,46.91,24.6,1.64,cream,true)
 B(0,H+.83,.42,47.31,.52,3.31,0x35434a,true)
 if(west){
  for(let i=0;i<10;i++){
   F(-8.6+i*3.14,14.39,1.694,3.14,10.66,'strip',i%4)
   B(-7.06+i*3.14,14.41,1.812,.142,10.69,.21,0x273b47)
   B(-9.8+i*3,4.39,1.688,.97,7.4,.21,0x334651)
  }
  F(-18,16.65,1.73,6.15,6.43,'grille',1)
  for(const u of [-13,-11])B(u,17.96,1.66,.66,3.24,.26,0x465867)
 }else{
  for(let j=-5;j<=5;j++){
   for(let i=0;i<3;i++)F(j*3.12-2,4.36+i*6.19,1.68,3.12,6.24,'strip',(i+6+j)%4)
   B(j*3.12-.47,10.57,2.17,.62,19.21,1.69,cream)
  }
  for(let j=0;j<4;j++)B(-1.92,1.17+j*6.29,2.04,34.32,.67,1.22,cream)
 }
}
function facultyFront({B,word,pos,title,portal,reach,h,H,fh,l,style,angle}){
 const [hall,a,b,c,type,col]=facultyInfo[title]
 const stone=0xe4ddcc,steel=0x485154,bronze=0x937253,brass=0xe3be73
 const css='#'+col.toString(16).padStart(6,'0')
 // A readable glazed directory with enamel header and cast feet.
 const panel=canvas(400,490)
 const line=(s,x,y,sz,fill,font='Microsoft YaHei')=>{
  panel.font='bold '+sz+'px '+font;panel.fillStyle=fill;panel.fillText(s,x,y,362)
 }
 panel.fillStyle='#f7f3e7';panel.fillRect(0,0,400,490)
 panel.fillStyle=css;panel.fillRect(0,0,400,131)
 line(hall,24,49,35,'#fcd88c','KaiTi')
 line(title,24,106,43,'#ffffef')
 for(const [i,s] of [a,b,c].entries()){
  const y=214+i*104
  line('0'+(i+1),23,y,32,css,'Arial')
  line(s,93,y,35,'#273436')
  panel.fillStyle='#a7aa95';panel.fillRect(20,y+29,357,2)
 }
 const u=-portal/2+1.96
 B(u,2.99,reach+.26,3.24,3.99,.25,steel)
 B(u,5.02,reach+.3,3.36,.125,.59,col)
 for(const k of [-1,1])B(u+k*1.34,.72,reach+.23,.18,1.37,.18,steel)
 const [x,z]=pos(u,reach+.399)
 draw(plane,texture(panel),x,2.98,z,3.07,3.79,1,angle).castShadow=false
 // Under the eave, light slots, bronze trim and individual entrance details.
 B(0,h-.15,reach+.28,portal+.82,.16,.49,bronze)
 for(const k of [-1,1]){
  B(k*portal*.22,h-.29,reach-.7,portal*.32,.087,.29,0xfff1c2)
  for(let i=0;i<4;i++)B(k*(portal*.5-.31+i*.16),h*.51,reach+.09,.074,h-.29,.16,bronze)
  B(k*portal*.5,.98,reach-.43,1.02,1.16,1.12,0x696863)
 }
 // Lettering and shading from the actual college headers, rather than
 // putting an invented heraldic crest or motto on every entrance.
 if(type==='meridian'){
  for(const k of [-1,1]){
   const p=k*7.8
   B(p,2.68,1.42,.69,4.15,.12,0xffeac7)
   const text=k<0?'针灸经络研究所':'中医养生康复研究所'
   for(let i=0;i<text.length;i++)word(text[i],p,4.43-i*3.64/(text.length-1),1.5,.48,.44,'#34281e')
   const [x,z]=pos(k*6.68,4.17)
   sign(k<0?'针灸推拿学院':'康复医学院',x,5.71,z,2.47,.86,'#faf4df','#263356',angle)
  }
  return
 }
 if(type==='nurse'){
  // hlxy-70: letters stand on a separate burgundy plinth next to the canopy.
  const u=-18.42,t=7.64
  B(u,1.05,t,16.3,2.1,1.53,0x87283a,true)
  B(u,.13,t,16.63,.23,1.79,0x706760)
  for(let i=0;i<5;i++)word('护 理 学 院',u,3.42,t+.26+i*.115,15.6,3.14,i===4?'#fffaf5':'#9c9292')
  word('COLLEGE OF NURSING',u+1,1.09,t+.8,9.81,.86,'#ffffff')
  word('Anhui University of Chinese Medicine',u+1,1.72,t+.8,7.8,.36,'#fffefd')
  const [x,z]=pos(u+6.84,t+.85)
  draw(plane,crestMaterial,x,1.11,z,1.52,1.52,1,angle).castShadow=false
  for(let i=-5;i<=5;i++)B(i*1.99,h-.19,reach*.5,.112,.21,reach+1.63,steel)
 }
 if(type==='science'){
  B(0,h+1.13,reach+.87,portal+1.1,2.23,.18,0x4c4a4e)
  for(let i=-7;i<=7;i++)B(0,h+1.13+i*.139,reach+.99,portal+1.14,.032,.043,0x77747a)
  word('中 西 医 结 合 学 院',0,h+1.15,reach+1.061,19.65,1.86,'#ffe099')
  const [x,z]=pos(-5.29,reach+.141)
  sign('生命科学学院',x,4.08,z,3.42,.98,'#f7f1da','#192f56',angle)
 }
}
