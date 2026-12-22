// The examination arena shares the game's world, light and player rig.
function createExam({ui,root,player,human,mk,B,S,piece,beam3,bakeRigid,tag,shadowOf,inkG,creamG,input,tone,note,commands}){
 const weapons=[
  ['青岚剑','三连斩 · 穿云剑气','55fce2',.48,58,40,'M9 31 30 10 42 6 38 18 17 39z M7 25 23 41 M13 35 5 43'],
  ['星轨枪','双轨连射 · 电弧','86caff',.11,14,160,'M4 15H36V27H22L17 39H8L12 26H4z M36 18H45V24H36 M14 15V10H26V15 M8 20H29'],
  ['日冕榴弹炮','抛射 · 烈焰震波','ffae52',1.05,156,160,'M5 14H31V29H5z M31 10H40V33H31z M40 16H45V27H40 M13 29 9 40H18L22 29 M12 14V29 M20 14V29'],
  ['紫微法杖','星阵 · 落雷','da98ff',.78,106,160,'M8 42 29 21 M23 10 36 5 43 12 38 25 27 25 23 21z M29 15 34 11 37 14 32 19z M9 34 16 41']
 ]
 const P=player.position,field=new V(311,0,-228),sceneFX=mk(root)
 const base=mk(root),boss=mk(base),device=mk(root),wings=mk(human.o,...(human.wingAt||[0,2.9,.65]))
 const hold=mk(human.arms[1].hand,...(human.grip||[0,-.81,-.25]))
 const weapons3d=weapons.map(()=>mk(hold))
 const icon=i=>'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="'+weapons[i][6]+'"/></svg>'
 ui.insertAdjacentHTML('beforeend',`
 <div id="adventure"><button id="bagBtn" title="背包 B"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="6" y="7" width="20" height="22" rx="6"/><path d="M12 7V4H20V7M7 17H25M12 12H20M12 20V23"/></svg>背包 <kbd>B</kbd></button><button id="callBtn">召唤考试怪 <kbd>Q</kbd></button></div>
 <div id="examHud" hidden><div id="bossTop"><b>卷王 · 期末梦魇</b><span id="bossHP"></span></div><div class="life"><i></i></div><span id="examPrompt"></span></div>
 <div id="loadout" hidden><div id="selfBar"><b>体力</b><div class="life"><i></i></div><span></span></div><div id="slots"></div><div id="gunInfo"></div></div>
 <div id="airKeys"><button id="flyBtn">飞行 <kbd>E</kbd></button><button id="jumpBtn">跳跃 <kbd>J</kbd></button><button id="attackBtn">攻击 <kbd>K</kbd></button></div>
 <div id="bag" hidden><div class="satchel"><div class="bagHead"><div><small>少荃湖　/　装备库</small><h2>随身背包</h2></div><button id="closeBag" aria-label="关闭背包">×</button></div>
 <div id="rack"></div><div id="flightRow"><button id="bagJump">跳跃　J</button><button id="bagFly">飞行 / 滑翔　E</button></div>
 <button id="summon"><span><strong>启用召唤仪</strong><small>原地召唤考试怪物，全地图自由追击</small></span><b>Q　›</b></button>
 <p>选武器自动下车。C 切第一人称，左键射击、右键瞄准。第三人称按住 K 自动锁定。E 飞行或滑翔，按住 J 升高，X 收翼。</p></div></div>
 <div id="damageLayer"></div><div id="resultFX" hidden><small></small><strong></strong><span></span></div>`)
 let weapon=0,armed=false,fighting=false,age=0,health=100,hp=1200,phase='',next=0,warning=0,finished=0
 let altitude=0,vy=0,flight=0,cool=0,swing=0,seq=0,bump=0,flash=0,scald=0
 const tints=weapons.map(w=>parseInt(w[2],16))
 const lamp=color=>new T.MeshBasicMaterial({color})
 const gold=0xffcc65,dark=0x221939,plum=0x57319b,red=0xff3572
 const luminous=tints.map(lamp),whiteLight=lamp(0xfffdeb),warm=lamp(gold),rose=lamp(red)
 const diamond=new T.OctahedronGeometry(1)
 function jewel(p,c,x,y,z,w,h,d=w){return piece(p,diamond,c,x,y,z,w,h,d)}
 function loop(p,c,x,y,z,r,w,flat=true){
  const o=piece(p,geom('examLoop'+w,()=>new T.TorusGeometry(1,w,6,72)),c,x,y,z,r,r,r)
  if(flat)o.rotation.x=pi/2
  return o
 }
 // Equipment faces local -Z; the hand socket counter-rotates the arm pose.
 for(let i=0;i<4;i++){
  const g=weapons3d[i],c=luminous[i]
  B(g,dark,0,-.08,0,.23,1.1,.28)
  B(g,gold,0,-.55,0,.32,.17,.38)
  if(!i){
   B(g,0x154352,0,.49,0,.35,.23,1.65)
   B(g,c,0,.58,0,.38,.08,1.46)
   jewel(g,warm,0,.54,0,.31,.49)
   jewel(g,c,0,2.61,0,.19,2.25,.49)
   jewel(g,whiteLight,.07,2.48,0,.14,2.26,.24)
   for(let k of [-1,1])jewel(g,warm,0,.98,k*.48,.11,.68,.16).rotation.x=k*.44
  }else if(i===3){
   B(g,plum,0,.43,0,.21,4.9,.22);B(g,c,.12,.43,0,.04,4.88,.08)
   loop(g,warm,0,3.12,0,.72,.08,false);jewel(g,c,0,3.12,0,.45,.92)
   for(let k of [-1,1])jewel(g,whiteLight,k*.69,3.24,0,.12,.55)
  }else{
   const r=i===1?.29:.55
   B(g,dark,0,.41,-.64,.66,.75,2.2)
   for(const k of [-1,1]){
    B(g,i===1?0x27668b:0xb24522,k*.32,.48,-.72,.13,.44,1.95)
    B(g,c,k*.4,.48,-.72,.06,.13,1.65)
   }
   B(g,gold,0,.95,-.47,.32,.36,.76)
   beam3(g,inkG,[0,.45,-1.33],[0,.45,-3.1],r)
   for(let j=0;j<4;j++)loop(g,j%2?c:warm,0,.45,-1.73-j*.45,r*1.1,.12,false)
   S(g,c,0,.45,-3.12,r*.85,r*.85,.09)
  }
 }
 const rig=createViewRig({camera:commands.camera,ui,mk,B,S,piece,beam3,bakeRigid,models:weapons3d})
 const fp=rig.hand
 function firstPerson(on,aim=0,walk=0,side=0,dt=0){
  rig.pose(on&&armed,weapon,swing,aim,walk,side,dt)
 }
 const feathers=[]
 for(let k of [-1,1]){
  const wing=mk(wings,k*.3,0,0);feathers.push({wing,k})
  beam3(wing,0x15415e,[0,0,0],[k*4.7,1.7,.7],.17)
  for(let i=0;i<7;i++){
   const len=3.3-i*.18
   const f=mk(wing,k*(4.36-i*.58),1.63-i*.23,.48)
   f.rotation.set(-.55,0,k*(1.24-i*.13))
   jewel(f,i%2?0x168c9c:0x2777ae,0,-len*.37,0,.55,len*.69,.17)
   jewel(f,i%2?luminous[0]:luminous[1],0,-len*.54,.13,.3,len*.71,.12)
   jewel(f,whiteLight,0,-len*.55,.22,.064,len*.68,.05)
  }
 }
 jewel(wings,warm,0,0,.6,.46,.92)
 // Floating exam tome, cap, horns and an orbit of stamped answer sheets.
 const pages=[],eyes=[],fists=[],crown=mk(boss,0,5.4,0)
 B(boss,dark,0,0,0,10.7,8.1,3.3)
 B(boss,0xf7ddaf,0,0,.24,10.48,7.3,3.47)
 B(boss,plum,0,0,2.08,11.05,8.3,.52)
 B(boss,dark,0,0,2.39,9.86,7.02,.19)
 for(const k of [-1,1]){
  B(boss,gold,k*5.11,0,2.44,.22,8.2,.26)
  B(boss,gold,0,k*3.83,2.44,10.23,.22,.26)
  for(let j=0;j<4;j++)B(boss,0xbd925d,k*5.25,0,-1+j*.85,.12,7.2,.09)
  let eye=mk(boss,k*2,.6,2.63);eye.rotation.z=k*.36;eyes.push(eye)
  jewel(eye,rose,0,0,0,1.63,.81,.28)
  jewel(eye,whiteLight,0,0,.24,1,.28,.11)
  jewel(boss,gold,k*4.65,5.37,0,1,2.78,.88).rotation.z=-k*.41
  const hand=mk(boss,k*7,-1,1);fists.push({hand,k})
  S(hand,plum,0,0,0,1.47,1.62,1.52)
  loop(hand,warm,0,.25,0,1.61,.08)
  for(let j=-1;j<=1;j++)jewel(hand,rose,j*.76,-1.2,1.08,.37,1.18)
 }
 for(let i=-3;i<=3;i++)jewel(boss,whiteLight,i*.7,-1.55+.067*i*i,2.6,.38,.56,.17)
 tag(boss,'期 末 考 试',0,2.93,2.65,5.1,1,0,'#291e42','#ffd68a')
 B(crown,dark,0,-.88,0,6,1.42,4)
 B(crown,dark,0,0,0,7,.42,7).rotation.y=.77
 B(crown,gold,0,-.23,0,6.98,.15,6.98).rotation.y=.77
 beam3(crown,gold,[3.2,0,0],[3.35,-2.3,.3],.09)
 jewel(crown,rose,3.35,-2.4,.3,.32,.64)
 for(let j=0;j<8;j++){
  const p=mk(base);pages.push(p)
  B(p,creamG,0,0,0,1.72,2.42,.1)
  B(p,red,0,.87,.07,1.33,.14,.08)
  for(let i=0;i<4;i++)B(p,0x655870,-.08,.48-i*.26,.08,1.1,.078,.06)
  for(let k of [-1,1])B(p,red,.37,-.57,.15,.15,1,.1).rotation.z=k*.74
 }
 const rings=[]
 for(let j=0;j<3;j++){
  const g=mk(device,0,.36+j*.39,0);rings.push(g)
  const r=6+j*1.6
  loop(g,j===1?luminous[3]:warm,0,0,0,r,.017)
  for(let i=0;i<12;i++){
   const h=mk(g,r*sin(i*pi/6),0,r*cos(i*pi/6));h.rotation.y=i*pi/6
   jewel(h,j===2?luminous[3]:warm,0,0,0,.28,j===2?1.11:.44)
   B(h,dark,0,-.23,0,.95,.4,.89)
  }
 }
 const glyphs=new Map()
 function rune(n){
  if(glyphs.has(n))return glyphs.get(n)
  const a=canvas(512,512)
  a.translate(256,256);a.strokeStyle='#fff';a.fillStyle='#fff'
  a.shadowColor='white';a.shadowBlur=8
  for(const [r,w] of [[244,4],[232,1.5],[195,3],[123,2],[116,2]]){
   a.beginPath();a.arc(0,0,r,0,2*pi);a.lineWidth=w;a.stroke()
  }
  a.lineWidth=3
  for(let k=0;k<2;k++){
   a.beginPath()
   for(let i=0;i<6;i++)a.lineTo(194*cos(i*.4*pi),194*sin(i*.4*pi))
   a.stroke();a.rotate(pi)
  }
  for(let j=0;j<36;j++){
   a.rotate(pi/18);a.fillRect(-2,-229,4,j%3?10:23)
   if(j%3===1){a.beginPath();a.moveTo(-8,-209);a.lineTo(0,-219);a.lineTo(8,-209);a.stroke()}
  }
  a.shadowBlur=0;a.textAlign='center';a.textBaseline='middle';a.font='900 120px Microsoft YaHei';a.fillText(n,0,4)
  const tex=new T.CanvasTexture(a.canvas);glyphs.set(n,tex);return tex
 }
 function flat(p,map,color,r,y){
  const o=piece(p,plane,new T.MeshBasicMaterial({map,color,side:T.DoubleSide,transparent:true,depthWrite:false}),0,y,0,r*2,r*2,1)
  o.rotation.x=-pi/2;return o
 }
 const circle=flat(device,rune('试'),0xffd362,10,.27)
 const warningMark=flat(root,rune('罚'),red,9,.35)
 const warningFill=piece(root,new T.CircleGeometry(1,64),new T.MeshBasicMaterial({color:0xe1234f,transparent:true,opacity:.37,depthWrite:false}),0,.22,0,9,9,1)
 warningFill.rotation.x=-pi/2
 const shadow=mk(base);shadowOf(shadow,22,17)
 device.position.copy(field);base.position.copy(field)
 const enemy=new V(),mark=new V()
 let airStrike=false
 // Reusable mesh pool plus a single instanced layer for showers of sparks.
 const pool=[],dust=[],shots=[],up=new V(0,1,0),ax=new V(),mat4=new T.Object3D(),col=new T.Color()
 const sparkle=new T.InstancedMesh(diamond,new T.MeshBasicMaterial(),500)
 sparkle.frustumCulled=false;sceneFX.add(sparkle);sparkle.count=0
 const streak=new T.CylinderGeometry(1,1,1,8),orb=new T.SphereGeometry(1,20,12)
 const ringGeo=new T.TorusGeometry(1,.022,6,96)
 const gradient=canvas(256,256),fill=gradient.createRadialGradient(128,128,0,128,128,128)
 for(const [stop,a] of [[0,1],[.08,.95],[.22,.55],[.5,.18],[1,0]])fill.addColorStop(stop,'rgba(255,255,255,'+a+')')
 gradient.fillStyle=fill;gradient.fillRect(0,0,256,256)
 const glowMap=new T.CanvasTexture(gradient.canvas)
 function echo(geo,color,pos,life,animate,map=null,additive=false){
  let o=pool.find(v=>!v.visible&&v.material.map===map)
  if(!o){
   o=new T.Mesh(geo,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide}))
   pool.push(o);sceneFX.add(o)
  }
  o.visible=true;o.geometry=geo;o.position.copy(pos);o.rotation.set(0,0,0);o.scale.setScalar(1)
  o.material.color.setHex(color);o.material.opacity=1
  o.material.blending=additive?T.AdditiveBlending:T.NormalBlending
  o.life=life;o.age=0;o.act=animate;animate(o,0)
  return o
 }
 function glow(p,c,r,d=.25){
  return echo(plane,c,p,d,(o,t)=>{o.quaternion.copy(commands.camera.quaternion);o.scale.setScalar(r*(1+t));o.material.opacity=1-t},glowMap,true)
 }
 function line(a,b,c,r,d=.17){
  ax.subVectors(b,a)
  const h=ax.length()
  if(h<.001)return
  const o=echo(streak,c,a,d,(o,t)=>{o.scale.set(r*(1-t),h,r*(1-t));o.material.opacity=1-t*t})
  o.position.lerp(b,.5);o.quaternion.setFromUnitVectors(up,ax.normalize())
 }
 function ray(a,b,c,r=.13,d=.17){
  line(a,b,c,r*2,d);line(a,b,0xffffff,r,d*.83)
  const e=new V().subVectors(b,a).normalize()
  const side=new V().crossVectors(e,commands.camera.getWorldDirection(new V())).normalize()
  line(a.clone().addScaledVector(side,r*.9),b.clone().addScaledVector(side,r*.9),0xfffdf2,r*.7,d)
 }
 function circleFX(p,c,r,d=.6,tilt=0,map=null){
  const o=echo(map?plane:ringGeo,c,p,d,(o,t)=>{
   o.scale.setScalar(r*(map?2:1)*(.1+.9*(1-(1-t)**3)))
   o.rotation.set(-pi/2+tilt,0,t*(map?1.4:0));o.material.opacity=Math.min(1,2-2*t)
  },map)
  return o
 }
 function sparks(p,c,n,v=13,g=16){
  for(let i=0;i<n;i++){
   if(dust.length>=500)dust.shift()
   const dir=new V(Math.random()-.5,Math.random()-.26,Math.random()-.5).normalize()
   dust.push({p:p.clone(),dir:dir.multiplyScalar((.26+Math.random())*v),g,c:i%4?c:0xfff4a6,t:0,d:.32+Math.random()*.62})
  }
 }
 function advanceFX(dt){
  for(let o of pool)if(o.visible){
   o.age+=dt
   if(o.age>=o.life){o.visible=false;o.act=null}
   else o.act(o,o.age/o.life)
  }
  let n=0
  for(const a of dust){
   a.t+=dt
   if(a.t>=a.d||a.p.y<0)continue
   a.dir.y-=a.g*dt;a.p.addScaledVector(a.dir,dt)
   const s=(1-a.t/a.d)
   mat4.position.copy(a.p);mat4.quaternion.setFromUnitVectors(up,ax.copy(a.dir).normalize())
   mat4.scale.set(.105*s,(.23+a.dir.length()*.027)*s,.105*s);mat4.updateMatrix()
   sparkle.setMatrixAt(n,mat4.matrix);sparkle.setColorAt(n,col.setHex(a.c))
   dust[n++]=a
  }
  dust.length=sparkle.count=n
  if(n){sparkle.instanceMatrix.needsUpdate=true;sparkle.instanceColor.needsUpdate=true}
 }
 const crescent=(()=>{
  const points=[],indices=[]
  for(let j=0;j<=64;j++){
   const a=(j/64-.5)*pi*1.1
   for(const r of [1,1-.25*sin(pi*j/64)])points.push(r*sin(a),0,-r*cos(a))
   if(j){const n=j*2;indices.push(n-2,n-1,n,n,n-1,n+1)}
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(indices);return g
 })()
 function blast(p,c,big=false){
  const size=big?14:8
  sparks(p,c,big?180:80,24,23);glow(p,c,size*3,.56)
  for(let i=0;i<3;i++){
   circleFX(p,i===1?0xfff7b9:c,size+i*2,.52+i*.08,(i-1)*.48)
   echo(orb,i===0?0xfff4b5:c,p,.32+i*.1,(o,t)=>{
    o.scale.setScalar(size*(.3+i*.2)*Math.sin(pi*t));o.material.opacity=(1-t)*.66
   })
  }
  for(let j=0;j<12;j++){
   const a=pi*j/6,q=p.clone().add(new V(cos(a)*size,Math.random()*size,sin(a)*size))
   line(p,q,c,.21,.42)
  }
  bump=.25;tone(60,.44);tone(117,.2,.035)
 }
 function wound(d,c,where){
  if(!fighting||phase!=='fight')return
  hp=Math.max(0,hp-d);flash=.105;commands.hit()
  sparks(where,c,14,9);glow(where,c,8,.19)
  const node=document.createElement('b')
  node.textContent='−'+d;node.style.color='#'+c.toString(16).padStart(6,'0')
  node.style.left=(45+Math.random()*11)+'%';$('#damageLayer').append(node)
  node.onanimationend=()=>node.remove()
  if(!hp)finish(true)
 }
 function attack(yaw){
  const c=tints[weapon],w=weapons[weapon],forward=new V(-sin(yaw),0,-cos(yaw))
  const live=fighting&&phase==='fight',first=commands.fps()
  const trace=first?commands.shotRay(weapon,enemy,live):null
  let muzzle=first?rig.muzzle(weapon):P.clone().add(new V(cos(yaw),2.85,-sin(yaw))).addScaledVector(forward,1.9)
  let aimed=first?trace.aimed:live
  const assisted=!first&&!live&&!commands.inside()&&commands.assist(muzzle,forward,weapon)
  const hit=first?trace.hit:aimed?enemy.clone():assisted||muzzle.clone().addScaledVector(forward,weapon===0?26:29)
  if(!first&&(weapon===2||weapon===3)&&!aimed&&!assisted)hit.y=commands.floor(hit.x,hit.z)+.6
  const eye=first?trace.from:P.clone().add(new V(0,3.5,0))
  if(commands.contact(eye,muzzle.clone())||muzzle.distanceTo(eye)>eye.distanceTo(hit))muzzle=eye.clone().lerp(hit,.12)
  const obstruction=weapon!==2&&(commands.trace(muzzle,hit)||trace?.wall)
  if(obstruction)aimed=false
  const dir=hit.clone().sub(muzzle).normalize(),dist=muzzle.distanceTo(hit)
  cool=w[3];swing=1;seq++;commands.fired(weapon)
  const dmg=w[4]
  glow(muzzle,c,first?.71:5,.12)
  if(weapon===0){
   const finisher=seq%3===0
   const rad=finisher?9:6.6,speed=Math.min(40,dist),duration=.18+speed/106
   for(let i=0;i<(finisher?6:3);i++){
    const twist=(seq%2?1:-1)*(i>=3?-.85:.54)+i*.045
    const align=new T.Quaternion().setFromUnitVectors(new V(0,0,-1),dir)
    const off=i%3
    echo(crescent,off===1?0xf4fffc:off?0x159aae:c,muzzle,duration,(o,t)=>{
     o.position.copy(muzzle).addScaledVector(dir,t*speed-1.7-off*.78)
     o.quaternion.copy(align);o.rotateZ(twist)
     o.scale.setScalar((rad-off*.25)*(.48+.52*Math.min(t*4,1)))
     o.material.opacity=Math.min(1,(1-t)*4)
    })
   }
   sparks(muzzle,c,16,10);tone(285,.16);tone(552,.19,.052)
   shots.push({type:0,hit,t:0,d:duration*.84,dmg:finisher?dmg*2:dmg,aimed:aimed&&dist<=40,c,wall:obstruction,ground:trace?.ground})
  }else if(weapon===1){
   if(!first&&dist>3)muzzle.addScaledVector(forward,2.4)
   const side=new V(cos(yaw),0,-sin(yaw))
   for(const k of [-1,1])ray(muzzle.clone().addScaledVector(side,k*.21),hit.clone().addScaledVector(side,k*.68),c,.115,.145)
   let prev=muzzle
   for(let i=1;i<=9;i++){
    const q=muzzle.clone().lerp(hit,i/9).addScaledVector(side,(Math.random()-.5)*1.65)
    q.y+=Math.random()-.5;line(prev,q,0xedeaff,.058,.11);prev=q
   }
   sparks(muzzle,c,5,8);tone(485+seq%3*44,.068);tone(107,.08)
   if(aimed)wound(dmg,c,hit)
   else if(obstruction||trace?.ground){glow(hit,c,3,.1);sparks(hit,c,8,7);commands.impact(obstruction,hit,1,trace?.ground,blast)}
  }else if(weapon===2){
   const d=first?clamp(dist/78,.08,2.16):clamp(dist/53,.44,1.22)
   const shell=echo(orb,warm.color.getHex(),muzzle,d+.18,o=>o.scale.setScalar(first?.34:.59))
   shots.push({type:2,from:muzzle,hit,t:0,d,dmg,aimed,c,shell,last:muzzle.clone(),
     arc:first?4.5*d*d:Math.min(d*13,12),ground:!first||trace.ground,wall:trace?.wall})
   circleFX(muzzle,c,first?.77:3.2,.29,pi/2).rotation.y=yaw
   sparks(muzzle,c,23);bump=.13;tone(76,.32);tone(172,.15)
  }else{
   const top=hit.clone();top.y+=21
   circleFX(top,c,10,.68,0,rune('雷'))
   circleFX(hit.clone().setY(commands.floor(hit.x,hit.z)+.29),c,12,.68,0,rune('雷'))
   for(let j=0;j<4;j++){
    let prev=top
    for(let i=1;i<=8;i++){
     const p=top.clone().lerp(hit,i/8)
     if(i<8){p.x+=(Math.random()-.5)*7;p.z+=(Math.random()-.5)*7}
     ray(prev,p,j%2?0x8b41ed:c,.16,.22+j*.045);prev=p
    }
   }
   sparks(hit,c,55,21);glow(hit,c,21,.44);tone(165,.27);tone(830,.16,.09)
   if(!aimed)commands.impact(obstruction,hit,3,!first||trace.ground,blast)
   if(!first||trace.ground||aimed||obstruction)commands.ignite(hit)
   if(aimed)wound(dmg,c,hit)
  }
 }
 function projectiles(dt){
  for(let i=shots.length-1;i>=0;i--){
   const a=shots[i],u=Math.min(1,(a.t+=dt)/a.d)
   let wall=null
   if(a.type===2){
    const p=a.shell.position.copy(a.from).lerp(a.hit,u)
    p.y+=a.arc*4*u*(1-u)
    wall=commands.trace(a.last,p)
    if(wall){a.hit.copy(p);a.aimed=false}
    if(a.last.distanceTo(p)>.36){
     line(a.last,p,a.c,.36,.24);line(a.last,p,0xfff8ca,.25,.32);a.last.copy(p)
     glow(p,a.c,4,.15);sparks(p,a.c,2,4)
    }
   }
   if(u<1&&!wall)continue
   if(a.shell){
    a.shell.visible=false;blast(a.hit,a.c)
    wall=wall||a.wall
    commands.impact(wall,a.hit,2,a.ground,blast)
    if(!wall&&a.ground&&a.hit.y<=commands.floor(a.hit.x,a.hit.z)+1.5)commands.explode(a.hit)
    if(!wall&&enemy.distanceTo(a.hit)<9)a.aimed=true
   }
   if(a.type===0&&!a.aimed&&(a.wall||a.ground)){
    commands.impact(a.wall,a.hit,0,a.ground,blast)
    sparks(a.hit,a.c,19,11);glow(a.hit,a.c,7,.18)
   }
   if(a.aimed&&enemy.distanceTo(a.hit)<10)wound(a.dmg,a.c,a.hit)
   shots.splice(i,1)
  }
 }
 function finish(win){
  phase=win?'win':'lose';finished=0
  if(win){
   blast(enemy,0xffce58,true);circleFX(field.clone().setY(.4),0xffdb65,21,1.32,0,rune('满'))
   tone(523,.22);tone(659,.28,.15);tone(784,.41,.3)
  }else{tone(131,.43);tone(92,.52,.18)}
  const fx=$('#resultFX')
  fx.hidden=false;fx.querySelector('small').textContent=win?'少荃湖  /  考试通过':'少荃湖  /  补考机会'
  fx.querySelector('strong').textContent=win?'卷王已击败':'体力耗尽'
  fx.querySelector('span').textContent=age.toFixed(1)+' 秒　·　Q 再战　/　F 回校园'
  refresh()
 }
 function exam(dt,t){
  age+=dt;const g=hp<600
  if(phase==='spawn'&&age>=1.5){phase='fight';next=age+1.8}
  if(phase==='fight'){
   const dx=P.x-field.x,dz=P.z-field.z,L=Math.max(.01,Math.hypot(dx,dz))
   const speed=(g?13:9)+clamp((L-45)*.63,0,52)
   const f=clamp((L-23)*1.35,-9,speed)
   const orbit=(g?8:5)*cos(age*.62)
   const x=field.x+(dx*f+dz*orbit)*dt/L,z=field.z+(dz*f-dx*orbit)*dt/L
   commands.pursue(field,x,z,dt)
  }
  if(phase==='fight'&&age>scald&&commands.burning(field.x,field.z)&&field.y<3){
   scald=age+.58;wound(8,0xffad42,enemy)
  }
  base.position.copy(field)
  device.visible=age<3.5
  if(device.visible)device.scale.setScalar(Math.min(1,(3.5-age)*1.4))
  const scale=phase==='spawn'?1-(1-Math.min(1,age/1.5))**3:phase==='win'?Math.max(0,1-finished*2):1
  boss.scale.setScalar(scale);boss.rotation.y=Math.atan2(P.x-field.x,P.z-field.z)+(phase==='spawn'?pi*4*(1-scale):0)
  boss.position.set(0,8.7+Math.max(0,P.y-field.y)*.71+sin(t*2)*.65+flash*7,0);enemy.copy(field).add(boss.position)
  boss.rotation.z=sin(t*2)*.055
  shadow.visible=scale>.1
  for(let j=0;j<8;j++){
   const a=j*pi/4+t*(g?1.5:.83),p=pages[j]
   p.visible=scale>.2;p.position.set(sin(a)*10,5+2.1*sin(2*a),cos(a)*10);p.rotation.set(.15,a,.26*sin(a))
  }
  for(const {hand,k} of fists)hand.position.y=-1+sin(t*4+k)*.68+(warning?3:0)
  for(const eye of eyes)eye.scale.y=warning?1.7:1
  for(let i=0;i<3;i++)rings[i].rotation.y=t*(i%2?-.91:.62)
  circle.rotation.z=-t*.32
  if(phase==='fight'&&age>=next&&!warning){
   warning=g?.91:1.28;mark.copy(P)
   airStrike=!!flight&&altitude>4
   if(!airStrike)mark.y=commands.roofAt(P.x,P.z,P.y)
   else circleFX(mark.clone().setY(mark.y+2),red,6.2,warning,pi/2)
   tone(226,.24);tone(226,.22,.26)
  }
  if(phase==='fight'&&warning){
   warning=Math.max(0,warning-dt)
   const r=g?10:8
   for(const a of [warningMark,warningFill]){a.position.set(mark.x,mark.y+(a===warningFill?.15:.2),mark.z)}
   const s=1-warning/(g?.91:1.28)
   warningMark.scale.set(2*r,2*r,1);warningMark.rotation.z=t*2
   warningFill.scale.set(r*s,r*s,1)
   if(!warning){
    const q=mark.clone().setY(mark.y+.6)
    ray(enemy,q,red,.51,.28);circleFX(q,red,r,.52);glow(q,red,15);sparks(q,red,65,17)
    next=age+(g?1.45:2.15);tone(81,.32)
    if(!invincibleNow()&&Math.abs(P.y-mark.y)<3.1&&Math.hypot(P.x-q.x,P.z-q.z)<r){
     health=Math.max(0,health-commands.reduce(25));bump=.45;ui.classList.add('damaged')
     if(!health)finish(false)
    }
   }
  }
  warningMark.visible=warningFill.visible=!!warning&&phase==='fight'
  if(phase==='win'||phase==='lose')finished+=dt
  $('#bossHP').textContent=hp+' / 1200'
  $('#bossTop + .life i').style.width=hp/12+'%'
  $('#selfBar i').style.width=health+'%';$('#selfBar span').textContent=health
  $('#examPrompt').textContent=phase==='spawn'?'召唤仪启动中':phase!=='fight'?'挑战结束':warning?(airStrike?'空中锁定 · 升高或侧移':'红圈即将爆发 · 跳跃或移出'):weapon===0&&enemy.distanceTo(P)>39?'靠近至 40 m 内释放剑气':g?'狂暴阶段 · 注意红圈':commands.freeAim()?'自由瞄准 · 右键举枪':'辅助锁定 · 按住攻击连发'
 }
 const invincibleNow=()=>commands.invincible()
 function refresh(){
  const on=armed||fighting
  ui.classList.toggle('armed',armed);ui.classList.toggle('exam',fighting)
  ui.classList.toggle('aloft',!!(flight||altitude));ui.classList.toggle('onFoot',commands.walk())
  $('#examHud').hidden=!fighting;$('#loadout').hidden=!on;$('#selfBar').hidden=!fighting
  $('#callBtn').innerHTML=fighting?(phase==='fight'||phase==='spawn'?'退出挑战 <kbd>F</kbd>':'再次召唤 <kbd>Q</kbd>'):'召唤考试怪 <kbd>Q</kbd>'
  $('#summon strong').textContent=fighting?'重新召唤':'启用召唤仪'
  $('#flyBtn').innerHTML=(flight===1?'滑翔':flight===2?'收翼':'飞行')+' <kbd>E</kbd>'
  $('#jumpBtn').innerHTML=(flight?'升高':'跳跃')+' <kbd>J</kbd>'
  $('#touchR .slide').textContent=commands.walk()?'跳跃':'漂移'
  $('#touchL .turbo').textContent=commands.walk()?'奔跑':'加速'
  $('#touchR [data-action]').textContent=fighting?'退出':'换乘'
  for(let i=0;i<4;i++){
   weapons3d[i].visible=armed&&i===weapon
   for(let btn of ui.querySelectorAll('[data-gear="'+i+'"]'))btn.setAttribute('aria-pressed',String(i===weapon&&armed))
  }
  $('#gunInfo').textContent=weapons[weapon][0]+'　∞　·　按住攻击'
  hold.visible=armed;device.visible=base.visible=fighting
 }
 function bag(show){
  if(show){commands.pause();refresh()}
  $('#bag').hidden=!show
  if(!show)commands.resume()
 }
 function equip(i){
  const fromBag=!$('#bag').hidden
  if(!armed){commands.dismount();armed=true}
  if(weapon!==i){seq=0;swing=0;cool=Math.min(.15,cool)}
  weapon=i
  if(fromBag)bag(false)
  refresh();tone(380+90*i,.1)
 }
 function summon(){
  if(fighting&&['fight','spawn'].includes(phase)&&$('#bag').hidden){note('挑战进行中 · F 退出');return}
  commands.arena()
  armed=fighting=true;phase='spawn';health=100;hp=1200
  base.visible=device.visible=true
  commands.spawn(field)
  device.position.copy(field);device.scale.setScalar(1)
  enemy.copy(field).setY(9);refresh();exam(0,0)
  const g=field.clone().setY(.3)
  circleFX(g,0xe983ff,19,1.45,0,rune('试'))
  sparks(g,0xffdd72,150,23,4);glow(enemy,0xe995ff,36,1.3)
  for(let k=-4;k<=4;k++){
   const q=g.clone().add(new V(sin(k*.7)*8,0,cos(k*.7)*8))
   line(q,q.clone().setY(23),0xc788ff,.15,1)
  }
  tone(110,.8);tone(220,.72,.24);tone(440,.42,.54)
 }
 function reset(){
  phase='';scald=age=warning=finished=cool=seq=swing=flash=bump=0;armed=fighting=false
  altitude=flight=vy=P.y=0
  human.o.rotation.x=human.o.rotation.z=0
  for(let {arm} of human.arms)arm.rotation.z=0
  $('#bag').hidden=$('#resultFX').hidden=true;$('#damageLayer').replaceChildren()
  ui.classList.remove('damaged')
  warningFill.visible=warningMark.visible=fp.visible=wings.visible=hold.visible=false;shots.length=dust.length=sparkle.count=0
  for(let o of pool){o.visible=false;o.act=null}
  refresh()
 }
 function leap(){
  if(!commands.walk())commands.dismount()
  commands.manual()
  if(!altitude&&!flight){
   vy=23;altitude=.01
   circleFX(P.clone().setY(P.y+.18),0x72fff1,3.6,.35);tone(330,.12)
  }else if(!flight){flight=2;vy=2}
  refresh()
 }
 function fly(){
  if(!commands.walk())commands.dismount()
  commands.manual()
  flight=(flight+1)%3
  vy=flight===1?17:flight===2?0:-3
  if(flight)altitude=Math.max(.05,altitude)
  tone(flight?554:240,.17)
  if(flight===1){sparks(P.clone().setY(P.y+2),0x61fff2,36,10);circleFX(P.clone().setY(P.y+.18),0x61fff2,6,.4)}
  refresh()
 }
 function land(y){
  P.y=y;altitude=vy=flight=0;refresh();tone(135,.16)
  circleFX(P.clone().setY(y+.15),0xd1fff4,2.8,.28)
 }
 function air(dt){
  if(!commands.walk()||commands.inside())return
  const ground=commands.roofAt(P.x,P.z,P.y)
  if(!altitude&&!flight&&!vy&&P.y<=ground+.48)return
  const rising=input.has('KeyJ')||input.has('Space')
  if(flight){
   const target=rising?21:flight===2?-4:P.y<12?12:0
   vy+=(target-vy)*Math.min(1,6*dt)
  }else vy-=dt*36
  let y=Math.min(105,P.y+vy*dt)
  if(vy>0){
   const ceiling=commands.solidAt(P.x,P.z,y)
   if(ceiling&&ceiling.low>P.y){
    y=Math.max(P.y,ceiling.low-4.83);vy=0
   }
  }else if(y<=ground+.02){
   if(commands.canLand(P.x,P.z,ground)){land(ground);return}
   flight=1;y=ground+.82;vy=14;refresh();note('移到空地再降落')
  }
  P.y=y;altitude=Math.max(.01,P.y-ground)
 }
 function support(y){
  if(!commands.walk()){P.y=y;return}
  if(!altitude&&!flight){
   if(P.y>y+.62){altitude=P.y-y;vy=0;refresh()}
   else P.y=y
  }else if(y>P.y+.001&&vy<=0&&commands.canLand(P.x,P.z,y))land(y)
 }
 function hover(y){
  P.y=y;flight=1;altitude=Math.max(.01,y-commands.roofAt(P.x,P.z,y));vy=0;refresh()
 }
 function step(dt,t,yaw){
  if(!armed&&!altitude&&!flight&&!dust.length&&!pool.some(o=>o.visible)){wings.visible=false;human.o.rotation.x=0;for(let {arm} of human.arms)arm.rotation.z=0;return}
  cool=Math.max(0,cool-dt);swing=Math.max(0,swing-dt*3.4);bump=Math.max(0,bump-dt);flash=Math.max(0,flash-dt)
  if(bump<.18)ui.classList.remove('damaged')
  if(fighting)exam(dt,t)
  if(armed&&(!fighting||phase==='fight')&&(input.has('KeyK')||input.has('MouseFire'))&&!cool)attack(yaw)
  projectiles(dt);advanceFX(dt)
  if(!commands.walk())return
  wings.visible=!!flight
  human.o.rotation.x=flight?-.26:0
  if(flight)for(const {wing,k} of feathers)wing.rotation.z=k*(.04+sin(t*(flight===1?6:2))*(flight===1?.23:.07))
  if(altitude)for(const {leg,lower,k} of human.legs){leg.rotation.x=k*.27+.28;lower.rotation.x=-.94}
  for(const {arm,hand,k} of human.arms){
   arm.rotation.z=flight?k*.92:0
   if(k===1&&armed){
    const melee=weapon===0||weapon===3
    arm.rotation.z=.19
    arm.rotation.x=melee?.76+.66*swing:1.3+swing*.18
    hand.rotation.x=.12
    hold.rotation.set(-arm.rotation.x-.12+(melee?-.26-1.58*sin(swing*pi):0),0,melee?-.66+swing*1.45:0,'XYZ')
   }
  }
 }
 function key(code){
  if(code==='KeyB'){bag($('#bag').hidden);return true}
  if(!$('#bag').hidden&&['Escape','KeyP','KeyM'].includes(code)){bag(false);return true}
  if(/^Digit[1-4]$/.test(code)){equip(Number(code[5])-1);return true}
  if(code==='KeyQ'){summon();return true}
  if(!$('#bag').hidden)return true
  if(code==='KeyE'){fly();return true}
  if(code==='KeyX'&&altitude){flight=0;vy=-7;refresh();return true}
  if(code==='KeyJ'||(code==='Space'&&commands.walk())){
   if(!flight)leap()
   return true
  }
  if(code==='KeyK'){
   if(!armed)equip(weapon)
   if(!cool&&(!fighting||phase==='fight'))attack(commands.yaw())
   return true
  }
  if(code==='KeyF'&&fighting){commands.exit();return true}
  if(code==='KeyR'&&fighting){phase='retry';summon();return true}
  if(altitude&&['KeyF','KeyG'].includes(code)){note('先按 X 收翼落地');return true}
  if(fighting&&['KeyG'].includes(code))return true
  if(armed&&code==='KeyF'){armed=false;refresh();return true}
  return false
 }
 function buildGear(i,detail){
  const [name,desc,c]=weapons[i]
  const b=document.createElement('button');b.dataset.gear=i;b.style.setProperty('--tone','#'+c)
  b.setAttribute('aria-label',name);b.title=name+' · '+desc
  b.innerHTML='<kbd>'+(i+1)+'</kbd>'+icon(i)+(detail?'<b>'+name+'</b><span>'+desc+'</span><em>∞ 无限</em>':'')
  b.onclick=()=>commands.action('Digit'+(i+1));return b
 }
 for(let i=0;i<4;i++){
  $('#rack').append(buildGear(i,true));$('#slots').append(buildGear(i,false))
 }
 for(const [id,code] of [['bagBtn','KeyB'],['closeBag','KeyB'],['summon','KeyQ'],['flyBtn','KeyE'],['bagJump','KeyJ'],['bagFly','KeyE']]){
  $('#'+id).onclick=()=>{if(id.startsWith('bag')&&id!=='bagBtn')bag(false);commands.action(code)}
 }
 $('#callBtn').onclick=()=>commands.action(fighting&&['fight','spawn'].includes(phase)?'KeyF':'KeyQ')
 for(const [id,code] of [['jumpBtn','KeyJ'],['attackBtn','KeyK']]){
  const b=$('#'+id)
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);commands.action(code);input.add(code)}
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>input.delete(code)
 }
 return {support,hover,firstPerson,key,get altitude(){return altitude},step,air,reset,refresh,get fighting(){return fighting},get armed(){return armed},get flight(){return flight},
  get active(){return !$('#bag').hidden},get shake(){return sin(age*93)*bump},get target(){return enemy},get phase(){return phase},
  get hp(){return hp},get health(){return health},get weapon(){return weapon}}
}

