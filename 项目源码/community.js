// Three reference views of the service counter and reading lounge are in
// 参考资料/实景考据/实景-1-0, -1 and -4. Corridors are condensed to fit the room.
function buildCommunity({g,shell,B,S,piece,tag,beam3,furnishing}){
 const pale=0xf8f1de,honey=0xd4ab72,wood=0xa57a46,steel=0x434a4d
 const tones=[0x96896e,0x9ab197,0xb36c35,0xe4d7b9,0xce9149,0x93a3a1]
 const sign=canvas(1540,458)
 sign.fillStyle='#f8f1e4';sign.fillRect(0,0,1540,458)
 sign.textAlign='center';sign.font='bold 76px KaiTi,Microsoft YaHei';sign.fillStyle='#2d3030'
 sign.fillText('大学生“一站式”岐黄社区服务大厅',770,97)
 sign.font='900 253px Arial';sign.shadowColor='#8d785a';sign.shadowBlur=8;sign.shadowOffsetY=9
 for(const [i,c] of ['A','H','U','C','M'].entries()){
  sign.fillStyle=['#476c96','#d69039','#e3b429','#72964f','#ce9338'][i]
  sign.fillText(c,360+i*205,378)
 }
 piece(g,plane,texture(sign),0,5.87,-14.48,22.66,6.22,1)
 for(let i=-2;i<=2;i++){
  tag(g,'0'+(i+3)+' 号窗口',i*4.85,9.54,-13.74,4.89,.95,0,'#262521','#e96847')
  B(shell,0x24201f,i*4.85,9.61,-14.12,4.93,1.18,.62)
 }
 for(let i=-16;i<=16;i++){
  B(shell,0xc8bda0,i*1.22,10.48,0,.154,.47,29.8)
 }
 const cyl=(o,c,x,y,z,r,h)=>piece(o,geom('community',()=>new T.CylinderGeometry(1,1,1,20)),c,x,y,z,r,h,r)
 for(let k of [-1,1]){
  furnishing(11.88*k,-10.08,8.36,2.29,2.95,'wood','服务台',o=>{
   B(o,honey,0,1.01,0,8.11,2.02,2.64)
   B(o,pale,0,2.08,0,8.41,.24,2.99)
   B(o,0xffdf97,0,1.936,1.396,8.11,.104,.15)
   for(let i=-12;i<=12;i++)B(o,wood,.32*i,1,1.38,.056,1.79,.071)
   B(o,steel,0,2.714,.52,1.59,.98,.145)
   B(o,0x839ea4,0,2.718,.603,1.39,.815,.033)
  })
  cyl(shell,pale,17.66*k,5.33,-11.67,1.1,10.66)
  cyl(shell,steel,17.66*k,.18,-11.67,1.112,.36)
  furnishing(15.8*k,-2.79,6.13,7.21,2,'wood','阅读书架',o=>{
   B(o,wood,0,3.56,-.74,6.27,7.09,.29)
   for(let j=-1;j<=1;j++)B(o,honey,3.04*j,3.6,0,.143,7.2,1.86)
   for(let i=0;i<6;i++){
    B(o,honey,0,.22+i*1.36,0,6.21,.17,1.91)
    if(i===5)break
    B(o,0xffebaf,0,.22+(i+1)*1.36-.1,.65,6.11,.1,.12)
    for(let n=0;n<16;n++){
     const size=.7+.36*Math.abs(sin(i*3+n*7))
     const u=(n-7.5)*.347
     B(o,tones[(i*3+n)%6],u,.304+i*1.36+size*.5,.14,.277,size,.78).rotation.z=n%6===3?.13:0
     B(o,pale,u,.53+i*1.36,.55,.221,.053,.019)
    }
   }
  })
  for(let i=0;i<2;i++){
   furnishing(12.91*k,1.9+i*7.33,8.56,2.57,5.78,'wood','阅读桌',o=>{
    cyl(o,steel,0,.77,0,.245,1.54)
    cyl(o,steel,0,.108,0,1.02,.214)
    cyl(o,honey,0,1.71,0,1.78,.26)
    for(let j=0;j<4;j++){
     const t=j*pi*.5+.64
     cyl(o,tones[(i+j+2)%6],cos(t)*2.93,.683,sin(t)*2.93,.824,1.34)
     cyl(o,0xc6af81,cos(t)*2.93,.047,sin(t)*2.93,.768,.09)
    }
    B(o,0x4b8078,.43,1.96,.69,1.05,.15,1.27)
    B(o,pale,.43,1.96,.69,1.06,.081,1.282)
    cyl(o,pale,-.36,2.18,-.27,.29,.729)
    for(let n=0;n<6;n++)S(o,0x679754,-.36+cos(n)*.32,2.67,-.27+sin(n)*.32,.11,.456,.16).rotation.z=.78*cos(n)
   })
  }
 }
 furnishing(-8.77,-2.26,1.88,4.31,1.86,'metal','红色邮筒',o=>{
  for(const [y,r,h,c] of [[.22,.82,.44,steel],[2.17,.68,3.69,0xab211b],[3.81,.76,.18,0x721411],[4,.85,.25,0xbd2e1c]])cyl(o,c,0,y,0,r,h)
  S(o,0xb42c1e,0,4.11,0,.86,.21,.86)
  B(o,0x261c18,0,3.27,.66,.98,.18,.083)
  piece(o,plane,crestMaterial,0,2.34,.696,.72,.72,1)
 })
}
function upperDining({index,g,shell,B,S,piece,tag,beam3,furnishing}){
 for(let k of [-1,1]){
  if(index===2){
   for(let j=0;j<6;j++){
    const t=10.9*k,z=j*4.4-11
    B(shell,0x7d5338,t,10.09,z,18.13,.31,.49)
    beam3(shell,0x202728,[t,10,z],[t,7.76,z],.033)
    piece(shell,geom('food-round',()=>new T.CylinderGeometry(.41,.77,.86,12)),0xcb763e,t,7.65,z,1,1,1)
    S(shell,0xffda80,t,7.15,z,.55,.173,.55)
   }
  }
  for(let i=0;i<3;i++){
   const z=i*8-9
   B(shell,index===2?0xad6a30:0x506977,k*18.82,1.47,z,1.21,2.94,6.43)
   for(let j=-4;j<=4;j++)S(shell,[0x798a43,0x4c753a,0x637742][(j+4)%3],k*18.82,3.17,z+j*.639,.48,.671+.29*sin(j),.51)
  }
  tag(g,index===2?'特色风味':'北二食堂',k*14.88,8.46,-14.62,6.34,1.68,0,index===2?'#953f2e':'#28506b','#f7d38a')
 }
}

