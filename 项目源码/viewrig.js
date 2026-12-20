// Camera-space equipment. The sight centre is the origin of the aiming axis.
// Meshes share the world lighting but occupy a short independent depth range.
function createViewRig({camera,ui,mk,B,S,piece,beam3,bakeRigid,models}){
 const hand=mk(camera),rigs=[],move=new V()
 const dark=0x222830,edge=0x44505a,pad=0x161c24,olive=0x485349,cloth=0x29383a,accent=0xd19855
 const foam=new T.MeshStandardMaterial({color:0x222932,roughness:.91})
 const steel=new T.MeshStandardMaterial({color:0x6b7884,metalness:.4,roughness:.31})
 const tube=(p,c,x,y,z,r,l)=>piece(p,geom('fp-tube',()=>new T.CylinderGeometry(1,1,1,24)),c,x,y,z,r,l,r).rotateX(pi/2)
 const ring=(p,c,x,y,z,r,w)=>piece(p,geom('fp-ring'+w,()=>new T.TorusGeometry(1,w,8,32)),c,x,y,z,r,r,r)
 function limb(p,c,a,b,r,d){
  const v=new V(...b).sub(new V(...a)),g=geom('cuff'+d,()=>new T.CylinderGeometry(1,d,1,16))
  const o=piece(p,g,c,...a,r,v.length(),r)
  o.position.addScaledVector(v,.5);o.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize())
  return o
 }
 function glove(group,x,y,z,left){
  const p=mk(group,x,y,z),k=left?-1:1
  limb(p,cloth,[k*.68,-.74,1.24],[k*.12,-.19,.15],.158,1.38)
  for(let i=0;i<6;i++)limb(p,i===4?edge:i===5?pad:olive,[k*(.22+i*.063),-.29-i*.064,.32+i*.12],[k*(.15+i*.063),-.22-i*.064,.2+i*.12],.174+i*.006,1.06)
  limb(p,foam,[k*.2,-.256,.28],[k*.083,-.12,.04],.14,1.15)
  S(p,foam,0,-.018,0,.14,.151,.208)
  S(p,edge,k*.061,.005,0,.087,.14,.195)
  for(let j=0;j<4;j++){
   const f=.118-.078*j
   S(p,dark,-k*.05,f,-.074,.11,.044,.132)
   S(p,pad,-k*.098,f,-.136,.071,.041,.082)
   B(p,olive,k*.098,f,-.043,.069,.055,.121).rotation.x=-.14
  }
  S(p,dark,-k*.089,.068,.036,.071,.078,.158).rotation.x=.39
  if(left){
   B(p,edge,-.243,-.185,.325,.22,.078,.19).rotation.z=.22
   B(p,pad,-.234,-.147,.325,.192,.024,.165).rotation.z=.22
   for(let j=0;j<4;j++)B(p,0x7ac4a8,-.281+j*.032,-.132+j*.007,.322,.02,.012,.072).rotation.z=.22
  }
 }
 const shared=new Map()
 function front(mat){
  if(shared.has(mat))return shared.get(mat)
  const m=mat.clone();m.fog=false
  m.onBeforeCompile=shader=>{
   shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ngl_Position.z = gl_Position.z*.055-gl_Position.w*.925;')
  }
  shared.set(mat,m);return m
 }
 for(let i=0;i<4;i++){
  const g=mk(hand),body=mk(g),lum=mk(g),grenade=i===2
  rigs.push(g)
  const neon=new T.MeshBasicMaterial({color:[0x90ffda,0x89eeff,0xffcb62,0xe9aeff][i]})
  const rim=grenade?0xc67935:0x427995
  if(i===0||i===3){
   const blade=models[i].clone()
   blade.scale.setScalar(.435);blade.visible=true;g.add(blade)
   glove(body,0,0,0,false)
   for(let j=0;j<12;j++)ring(body,j%4===0?accent:dark,0,-.25+j*.046,0,.084,.104).rotation.x=pi/2
  }else{
   // The receiver, vented shroud, luminous power rail and optical sight.
   const base=grenade?-.45:-.37
   glove(body,.018,base-.232,.035,false)
   glove(body,-.112,base-.156,-.917,true)
   B(body,pad,0,base-.22,0,.172,.448,.199).rotation.x=-.26
   B(body,dark,0,base,-.15,.31,.287,.96)
   B(body,edge,0,base+.108,-.201,.33,.075,.94)
   B(body,foam,0,base-.17,-.41,.22,.21,.25)
   B(body,olive,0,base-.356,-.387,.194,.42,.218).rotation.x=.19
   for(let k of [-1,1]){
    B(body,rim,k*.156,base,-.18,.034,.168,.78)
    B(body,edge,k*.167,base+.035,-.15,.042,.045,.72)
    for(let j=0;j<7;j++)B(body,pad,k*.175,base-.027,-.44+j*.069,.018,.057,.033).rotation.x=-.28
    for(let j=0;j<2;j++)B(body,steel,k*.178,base+.028,.105-j*.526,.02,.044,.045)
   }
   for(let j=0;j<19;j++)B(body,steel,0,base+.16,.239-j*.053,.218,.046,.034)
   B(body,pad,0,base,.328,.281,.261,.04)
   B(body,steel,0,base,.357,.224,.129,.019)
   B(body,dark,0,base,.373,.21,.118,.019)
   for(let j=0;j<5;j++)B(lum,neon,-.069+j*.034,base,.39,.021,.066,.009)
   for(let j=0;j<2;j++)tube(body,edge,-.112+j*.224,base+.092,.358,.017,.016)
   const r=grenade?.215:.126
   tube(body,steel,0,base,-1.011,r,1.14)
   tube(body,pad,0,base,-1.712,r*.62,.601)
   tube(body,edge,0,base,-1.96,r*.8,.223)
   for(let j=0;j<11;j++){
    const z=-.643-j*.096
    tube(body,j%5===0?rim:dark,0,base,z,r*1.15,.073)
    if(j%3===0)tube(lum,neon,0,base,z-.044,r*1.12,.012)
   }
   for(let k of [-1,1]){
    B(body,foam,k*r,base+.055,-1.13,r*.61,.125,.89)
    B(lum,neon,k*r*1.29,base+.055,-1.13,.021,.034,.725)
   }
   B(body,edge,0,base+.192,-.173,.311,.073,.327)
   B(body,pad,0,(base+.23-.12)*.5,-.173,.221,-base-.32,.25)
   for(let j=0;j<4;j++)ring(body,j===2?steel:foam,0,0,-.075-j*.056,.134,.153)
   ring(body,edge,0,0,-.054,.147,.053)
   for(let k of [-1,1]){
    B(body,dark,.141*k,0,-.15,.073,.131,.127)
    B(lum,neon,.138*k,0,-.077,.035,.014,.012)
   }
   B(body,edge,0,.147,-.159,.081,.049,.089)
   const optic=new T.MeshBasicMaterial({color:0x7ae4ed,transparent:true,opacity:.146,depthWrite:false})
   piece(lum,geom('optic',()=>new T.CircleGeometry(1,48)),optic,0,0,-.233,.129,.129,1)
  }
  bakeRigid(body)
  g.traverse(o=>{if(o.isMesh){o.material=front(o.material);o.frustumCulled=false;o.renderOrder=6}})
 }
 hand.visible=false
 let old=-1,draw=0
 function pose(on,i,swing,aim,walk,side,dt){
  hand.visible=on
  if(!on){old=-1;return}
  if(i!==old){draw=old===-1?0:1;old=i}
  draw=Math.max(0,draw-5.5*dt)
  for(let j=0;j<rigs.length;j++)rigs[j].visible=j===i
  const melee=i===0||i===3,zoom=melee?0:aim
  const narrow=clamp(camera.aspect/.94,.46,1),t=1-zoom
  const recoil=Math.pow(swing,4)
  const ratio=Math.tan(camera.fov*pi/360)/.781
  hand.scale.setScalar((melee?.87:1)*Math.min(1,ratio*1.16))
  move.set((melee?.53:.505)*narrow+side,(melee?-.52:-.31)+walk,-1.29)
  hand.position.set(move.x*t*ratio,move.y*t*ratio-draw*.57,-1.29+zoom*.22+recoil*.098)
  hand.rotation.set(melee?-.71-.96*sin(swing*pi):-.093*t+.052*recoil-draw*.5,.144*t,melee?-.44+.84*sin(swing*pi):side*.42*t-.18*draw,'YXZ')
 }
 function muzzle(i){
  return hand.localToWorld(i===0||i===3?new V(0,1,0):new V(0,i===2?-.45:-.37,-2.08))
 }
 return {pose,muzzle,hand}
}
