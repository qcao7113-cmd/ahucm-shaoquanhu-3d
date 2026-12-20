// The inscription is sampled from the university's front view. The rear
// profile, position along the shore and path geometry are reconstructions.
function makePondWalk(){
 const x=98,z=74.1
 const first=part.children.length
 const stoneGeo=new T.BoxGeometry(4.93,8.46,2.51,19,31,9),p=stoneGeo.attributes.position
 for(let i=0;i<p.count;i++){
  const u=p.getX(i)/2.465,v=p.getY(i)/4.23,t=p.getZ(i)/1.255
  const h=(1+v)*.5,side=Math.abs(u)**6,edge=Math.abs(v)**9
  const n=.078*sin(u*8.4+4*v)+.046*cos(t*6.24-v*14)+.031*sin(u*5.6-v*16)
  const wide=1-.31*h**2-.151*h**8
  const X=u*wide*2.465+.53*h*h+.066*cos(v*4.7)+(n-.12*u)*side
  const y=v*4.23+edge*(.103*cos(u*2.17+t*.6)-.088*u-.26*u*u)+n*.39
  const Z=t*1.255*(1-.34*h*h)-(.32*side+.18*edge)*t+n*(.4+.94*side)
  p.setXYZ(i,X,y,Z)
 }
 stoneGeo.computeVertexNormals()
 const rock=canvas(384,512),pixels=rock.createImageData(384,512)
 let randomState=793
 const random=()=> (randomState=randomState*48271%2147483647)/2147483647
 for(let i=0;i<384*512;i++){
  const u=i%384,v=(i/384)|0
  const r=random(),vein=sin(u*.039+v*.029+sin(u*.029))
  const val=13*vein+7*cos(v*.063+sin(u*.17+v*.1))+7*sin(u*.33+v*.24)+39*(r-.49)
  pixels.data.set([202+val,162+val,132+val,255],4*i)
 }
 rock.putImageData(pixels,0,0)
 const rough=texture(rock)
 rough.bumpMap=rough.map;rough.bumpScale=.18
 draw(stoneGeo,rough,x,4.14,z)
 const letters=canvas(253,717),mat=texture(letters)
 mat.alphaTest=.47;mat.polygonOffset=true;mat.polygonOffsetFactor=-1
 const ready=new Promise((yes,no)=>{
  const pic=new Image()
  pic.onload=()=>{letters.drawImage(pic,0,0);mat.map.needsUpdate=true;yes()}
  pic.onerror=no;pic.src=pondInk
 })
 const words=new T.PlaneGeometry(2.47,7,10,27),a=words.attributes.position
 for(let j=0;j<a.count;j++){
  const h=(a.getY(j)+4.23)/8.46
  a.setZ(j,1.35*(1-.34*h*h))
 }
 words.computeVertexNormals()
 draw(words,mat,x+.484,4.29,z).castShadow=false
 for(let j=0;j<14;j++){
  const t=2*pi*j/14
  oval(x+2.76*cos(t),.28,z+1.44*sin(t),.59+.26*sin(j*1.7),.37+.13*cos(j*4),.53,[0x958677,0xad9583,0xc4a891][j%3],t)
 }
 const obj=markProp(first,'一鉴塘文化石')
 obj.collider={x,z,w:2.51,d:1.34,a:0,low:0,top:8.31,height:8.31,owner:obj}
 const start=part.children.length
 const board=canvas(720,448)
 board.beginPath()
 for(const [u,v] of [[0,124],[119,0],[601,0],[720,124],[720,324],[601,448],[119,448],[0,324]])board.lineTo(u,v)
 board.closePath();board.fillStyle='#822525';board.fill()
 board.lineWidth=7;board.strokeStyle='#f9deb1';board.stroke()
 board.fillStyle='#ffedd6';board.textAlign='center'
 board.font='bold 46px KaiTi,serif';board.fillText('一 鉴 塘 记',360,95)
 board.font='29px KaiTi,serif'
 ;['半亩方塘一鉴开，天光云影共徘徊。','问渠那得清如许？为有源头活水来。','朱熹《观书有感》','安徽中医药大学  ·  少荃湖校区'].forEach((s,i)=>board.fillText(s,360,182+i*57))
 const plaque=texture(board);plaque.alphaTest=.6;plaque.side=T.DoubleSide
 draw(plane,plaque,92.56,4.1,74.25,4.6,2.91,1)
 cy(92.56,1.56,74.17,.108,3.12,0x65221b)
 markProp(start,'一鉴塘记','metal')
 // The viewing platform and two runs of slack chain beside the water.
 const deck=part.children.length
 for(let i=0;i<28;i++)box(110.58+i*.776,.11,67.4,.758,.217,9.72,[0x986946,0xb2835c,0xa07450,0x91613e][i%4])
 for(let i=0;i<6;i++){
  const u=110.75+4.1*i
  cy(u,1.24,62.74,.14,2.31,0x8a4931,1,9)
  cy(u,2.42,62.74,.17,.144,0xb99671)
  if(i===5)continue
  for(let y of [1.31,2.19])for(let m=0;m<6;m++){
   const at=t=>[u+t*4.1,y-.287*sin(t*pi),62.74]
   rod(...at(m/6),...at((m+1)/6),.035,0x584840,4)
  }
 }
 markProp(deck,'一鉴塘亲水木栈道','wood')
 // The drooping branches use the same vertex range as the trunk.
 for(const [u,v] of [[84,65],[134,55],[83,20]]){
  const begin=part.children.length
  cy(u,4.05,v,.535,8.1,0x664f3f,.69)
  cy(u,.97,v,.58,1.96,0xe9dfc3,.92)
  const groups=[[],[],[]],light=[0x708f38,0x8cae4a,0x488049]
  for(let j=0;j<12;j++){
   const t=j*2.397,dx=cos(t),dz=sin(t),h=9.13+j*.411,w=4.62+1.66*sin(j)
   rod(u,5.31+j*.22,v,u+dx*w*.77,h,v+dz*w*.77,.119,0x5c5033)
   for(let k=-4;k<=4;k++){
    const reach=w*(1+.17*cos(k+j))
    const tip=s=>[u+dx*reach*(.76+.34*sin(s*1.91))-dz*(k*.42+.2*sin(s*6)),h+.85*cos(k*4)-(4.2+1.89*cos(j+k*2))*s*s,v+dz*reach*(.76+.34*sin(s*1.91))+dx*(k*.42+.2*sin(s*6))]
    for(let i=0;i<6;i++){
     const a=tip(i/6),b=tip((i+1)/6)
     const width=.19*(1-i*.112)
     const c=[a[0]-dz*width,a[1]-.15,a[2]+dx*width]
     const d=[b[0]+dz*width,b[1]-.29,b[2]-dx*width]
     groups[(k+j+i+9)%3].push(...a,...b,...c,...c,...b,...a,...a,...d,...b,...b,...d,...a)
    }
   }
  }
  groups.forEach((pts,i)=>meshSurface(pts,light[i]))
  const willow=markProp(begin,'塘边垂柳','wood')
  willow.collider={x:u,z:v,a:0,w:.53,d:.53,low:0,top:8,height:8,owner:willow}
 }
 return ready
}
