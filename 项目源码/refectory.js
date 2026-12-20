// The north hall is raised above its B1 storefront. Measurements are an
// estimate from the aerial plan, the plaza photos and the player's description.
function northEntrance({B,F,word,pos,body,base}){
 const dark=0x394551,cream=0xeae3d9,rail=0xc4cacb,shale=0x716e69,granite=0xa49e95
 const text=(s,u,h,t,w,d,c,b)=>{const [x,z]=pos(u,t);sign(s,x,h,z,w,d,c,b)}
 const pole=(u,h,t,v,H,T,r=.075,c=rail)=>{const [x,z]=pos(u,t),[X,Z]=pos(v,T);rod(x,h,z,X,H,Z,r,c,8)}
 const [x,z]=pos(0,0)
 plaza(x,z+5.9,70,11.7)
 for(let j=-5;j<=5;j++)rect(x+j*6.33,z+6.13,.2,11.6,'#7c7a73')
 for(let j=0;j<3;j++)rect(x,z+2.35+j*4.45,69,.26,'#867f76')
 // Recessed glazed wall, three double doors, a continuous band of transoms.
 for(let i=-6;i<=6;i++){
  const u=i*2.19
  F(u,base+3.26,.9,2.19,6.42,'strip',(i+6)%4)
  B(u-1.07,base+3.24,.99,.126,6.42,.16,dark)
  if(i%4===0)for(const k of [-1,1]){
   B(u+k*1.06,base+2.18,1.04,2.05,4.43,.122,0x466473)
   B(u+k*.38,base+1.98,1.22,.093,1.49,.16,0xe3d8b0)
   B(u+k*1.06,base+.38,1.22,2.07,.47,.1,rail)
  }
 }
 for(const u of [-13.75,-5.61,5.61,13.75]){
  B(u,base+3,3.18,.91,6.28,1.07,cream,true)
  B(u,base+.6,3.18,1.05,1.26,1.21,dark)
  B(u,base+3.64,3.74,.44,3.16,.12,0xb9ac95)
 }
 B(0,base+6.29,2.18,29.98,.59,5.56,dark,true)
 B(0,base+6.76,4.69,30.21,1.68,.8,cream)
 B(0,base+7.54,4.65,30.46,.18,1.18,shale)
 word('北  食  堂',0,base+6.74,5.14,9.45,1.65,'#713c24')
 for(let u of [-10,0,10]){
  B(u,base+5.93,3.68,5.93,.09,.33,0xffedbc)
  text(u<0?'北一食堂':u?'北三风味':'北二食堂',u,base+4.97,1.28,4.81,.94,'#fff8e4','#305049')
 }
 // One exact footprint per tread. Heights include the granite coping.
 const tread=(t,len,y,idx)=>{
  B(0,y*.5,t,26.46,y,len,shale)
  B(0,y-.069,t,26.62,.138,len+.028,idx%2?0xbcb8af:0xb3b1aa)
  B(0,y+.006,t+len*.5-.084,26.41,.016,.096,idx===1||idx===7?0xdfb457:0x777b7b)
  for(let u=-12;u<=12;u+=3)B(u,y+.004,t,.024,.011,len,0x848383)
  const [x,z]=pos(0,t)
  body.boxes.push({x,z,w:13.29,d:len/2,a:0,top:y,low:0,owner:body,stair:true})
 }
 tread(1.94,3.88,base,0)
 const rise=base/12,run=.552
 for(let i=0;i<12;i++)tread(3.88+(i+.5)*run+(i>=6?1.14:0),run,(12-i)*rise,i+1)
 tread(3.88+6*run+.57,1.14,6*rise,6)
 for(let u of [-13.06,-4.33,4.33,13.06]){
  const edge=Math.abs(u)>10
  const profile=[[3.68,base],[4.19,base],[7.14,base/2],[8.36,base/2],[11.59,.28],[11.94,.28]]
  for(let j=0;j<5;j++){
   const [t,y]=profile[j],[v,h]=profile[j+1]
   for(const dy of edge?[.34,.94,1.63]:[.87,1.63])pole(u,y+dy,t,u,h+dy,v,dy<1?.051:.104)
   if(edge)pole(u,y+.12,t,u,h+.12,v,.19,0x777b7a)
   const n=Math.ceil((v-t)/1.51)
   for(let i=0;i<n;i++){
    const q=t+(v-t)*i/n,b=y+(h-y)*i/n
    pole(u,b-.22,q,u,b+1.63,q,.085);B(u,b+.027,q,.32,.155,.32,rail)
   }
  }
  pole(u,.02,11.94,u,1.91,11.94,.085)
 }
 body.porch={x,z:z+3.75,nx:0,nz:1,stairs:true}
 // Under the dining hall: a separate shop on the plaza, beneath the first floor.
 const shop=-24.6
 body.market={x:x+shop,z:z+3.05,nx:0,nz:1}
 for(const k of [-1,1]){
  B(k*24.6,1.78,.41,17.17,3.61,.89,0x3b464a)
  for(let i=-3;i<=3;i++){
   const u=k*24.6+i*2.22
   F(u,1.86,.912,2.18,3.39,'strip',(i+4)%4)
   B(u-1.07,1.83,1,.129,3.47,.15,rail)
  }
  B(k*24.6,5.56,1.48,17.92,.4,3.56,dark,true)
  B(k*24.6,4.51,2.97,17.76,1.63,.64,k<0?0x245847:0x866143)
  B(k*24.6,3.84,2.89,15.88,.097,.31,0xffe8ae)
  word(k<0?'B1   地 下 超 市':'校园生活服务',k*24.6,4.52,3.32,13.31,1.56,'#fff7d6')
  B(shop+k*1.35,1.8,1.23,2.65,3.57,.16,0x2a4750)
  B(shop+k*.46,1.87,1.39,.094,1.15,.16,0xe4d1ac)
  B(shop+k*1.37,.49,1.32,2.66,.19,.16,0xf2c75a)
 }
 text('←  地超入口',-16.38,2.1,3.38,4.36,1.42,'#eff6dd','#24584b')
 B(-16.38,1.46,3.23,4.56,2.87,.27,0x394f4b,true)
 for(const u of [-16.83,16.83]){
  B(u,.59,7.4,3.2,1.14,6.32,0x89867c,true)
  B(u,1.16,7.4,3.39,.2,6.52,cream)
  B(u,1.29,7.4,3.04,.14,6.22,0x594939)
  for(let j=0;j<14;j++){
   const v=4.87+j*.381
   oval(x+u+.43*sin(j*43),1.53,v+z,1.03,.65,.78,j%3?0x546c36:0x839651)
   for(let k of [-1,1])oval(x+u+k*.83,1.8+.15*sin(j),v+z,.22,.19,.31,j%2?0xb44939:0xe4b345)
  }
 }
}
function southEntrance({B,F,word,pos}){
 // West-facing arcade, with three glazed vestibules in the long facade.
 const ash=0x35444b,cream=0xf5e9d6,wood=0x935934
 for(const k of [-1,1]){
  for(let i=0;i<9;i++){
   const u=k*(8.4+i*2.9)
   B(u,5.89,3,.17,.26,4.44,wood)
   B(u,5.65,4.61,.28,.17,.22,0xffdd93)
   if(i%3!==0)continue
   for(let j of [-1,1]){
    B(u+j*1.48,2.66,1.22,2.89,4.61,.1,0x3b525b)
    B(u+j*.38,2.62,1.35,.092,1.32,.13,0xdfd4b4)
    B(u+j*1.48,1.5,1.38,2.84,.21,.08,0x847b67)
   }
  }
  for(let i=0;i<13;i++){
   const u=k*(34.63+i*1.17)
   B(u,9.11,.82,.35,17.82,1.37,i%4?0x8a8172:cream)
   if(i%3===0)B(u,1.74,1.67,.11,2.9,.29,0xd4aa61)
  }
  const u=k*21.95
  B(u,4.59,4.89,10.24,1.36,.43,ash)
  word(k<0?'1F 南一　2F 南二':'3F  岐黄社区',u,4.61,5.14,8.24,1.14,'#ffedc9')
  for(let t of [-1,1])B(u+t*4.6,5.55,4.88,.079,.92,.079,ash)
  B(k*23.26,.43,6.56,13,.86,1.53,0x969389,true)
  for(let i=0;i<8;i++)oval(257.41,1.13,94+k*23.26+i*1.52-5.37,.82,.67+.11*cos(i),1.24,i%2?0x598353:0x456238)
 }
 for(let u of [-13.7,13.7]){
  B(u,2.39,4.87,3.81,4.8,.26,ash)
  const [x,z]=pos(u,5.02)
  for(let j=0;j<3;j++){
   sign(['3F 岐黄社区','2F 南二食堂','1F 南一食堂'][j],x,3.74-j*1.23,z,3.44,1.03,'#fff8d9',j===1?'#aa6939':'#32584a',-pi/2)
  }
 }
}
