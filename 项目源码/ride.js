// 少荃湖骑行记 · original third-person campus playground
;(()=>{
const ui=document.createElement('section')
ui.id='ride'
ui.innerHTML=`
<div id="way"><span></span><strong></strong><i></i></div>
<div class="gamehead"><div class="gbrand"><canvas class="campusSeal" width="282" height="282" aria-hidden="true"></canvas><div><span>少荃湖骑行记</span><small>安徽中医药大学</small></div></div>
<div class="gbtns"><button id="autoBtn" aria-pressed="false">自动骑行</button><button id="modeBtn">模式</button><button id="camBtn" title="切换视角 C">视角</button><button id="pauseBtn" aria-label="暂停" title="暂停 P">Ⅱ</button></div></div>
<div class="quest"><div id="flag">✦</div><div><strong id="mission"></strong><span id="guideLine"></span></div><div class="score"><span id="counter"></span><span id="clockRide"></span></div></div>
<div id="toast"></div><div id="artLoad" hidden>正在加载写实材质…</div>
<div id="reticle" hidden aria-hidden="true"><span></span><i></i><i></i><i></i><i></i></div>
<div id="gunHint" hidden>点击画面控制视角　·　左键攻击　右键瞄准　Esc 暂停</div>
<button id="rmap" aria-label="打开校园地图"><canvas width="410" height="410"></canvas><span>北</span></button>
<div id="speedbox"><div><strong id="km">00</strong> km/h</div><div id="vehicle"></div><div class="bar"><div></div></div><div id="driveState"></div><div id="charge"><i></i></div></div>
<div id="keys"><kbd>W S</kbd> 前进 / 倒车　<kbd>A D</kbd> 转向　<kbd>Shift</kbd> 加速　<kbd>空格</kbd> 刹车 / 漂移　<span id="rideShortcut"><kbd>F</kbd> 换乘</span>　<kbd>C</kbd> 视角　<kbd>M</kbd> 地图</div>
<div id="touchL"><button class="turbo" data-drive="ShiftLeft">加速</button><button data-drive="KeyA">◀</button><button data-drive="KeyD">▶</button></div>
<div id="touchR"><button class="slide" data-drive="Space">漂移</button><button data-action="KeyF">换乘</button><button data-drive="KeyS">▼</button><button data-drive="KeyW">▲</button></div>
<div id="sheet" hidden><div id="sbox"><small>安徽中医药大学　/　少荃湖校区</small><h2></h2><p></p>
<div id="routePanel" hidden><canvas id="atlas" width="858" height="858"></canvas>
<div id="pinsRide"><div id="spotFind"><input id="spotQuery" type="search" placeholder="搜索学院、楼名或地标" aria-label="搜索目的地" autocomplete="off"><span></span></div>
<div id="spotTabs"></div><div id="placesRide"></div><strong id="pinTitle"></strong><span id="pinHint"></span>
<button id="goRide">设为目的地</button><button id="warpRide">立即前往</button><button id="cancelRide">返回八站路线</button></div></div>
<button id="pauseArt" aria-pressed="false"><span>经典画风</span><em id="artNote">经典色彩 · 点击切换至写实画风</em><b>Y</b></button>
<button id="invBtn" aria-pressed="false"><span><b>无敌模式　<kbd>V</kbd></b><span>手动驾驶可撞飞设施、车辆和楼体。破坏会触发通缉，本局不计纪录。</span></span><i></i></button>
<div class="options"><button id="resume">继续探索</button><button id="resetRide">回到南门</button><button id="selectMode">切换模式</button><button id="night">切换日照</button><button id="soundBtn">音效开</button><button id="returnMap">查看沙盘</button></div></div></div>`
document.body.append(ui)
emblemReady.then(()=>$('.campusSeal').getContext('2d').drawImage(seal,0,0))
const rideButton=document.createElement('button')
rideButton.textContent='骑车逛校园';rideButton.id='startRide';rideButton.className='glass'
$('.actions').prepend(rideButton)
const root=new T.Group();scene.add(root);root.visible=false
const carCam=new T.PerspectiveCamera(59,1,.28,1600)
root.add(carCam)
const mk=(parent,x=0,y=0,z=0)=>{let o=new T.Group();parent.add(o);o.position.set(x,y,z);return o}
const cache=new Map()
function paint(c){
 if(c.isMaterial)return c
 if(!cache.has(c))cache.set(c,new T.MeshStandardMaterial({color:c,roughness:.66}))
 return cache.get(c)
}
const round=new T.SphereGeometry(1,20,14)
function piece(p,g,c,x,y,z,w,h,d){
 const o=new T.Mesh(g,paint(c));p.add(o);o.position.set(x,y,z);o.scale.set(w,h,d);return o
}
const B=(p,c,x,y,z,w,h,d)=>piece(p,cube,c,x,y,z,w,h,d)
const S=(p,c,x,y,z,w,h,d)=>piece(p,round,c,x,y,z,w,h,d)
function beam3(p,c,a,b,r){
 let v=new V(...b).sub(new V(...a)),o=piece(p,geom('arm',()=>new T.CylinderGeometry(1,1,1,9)),c,...a,r,v.length(),r)
 o.position.addScaledVector(v,.5);o.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize());return o
}
const mint=0x30b49e,lemon=0xffbb31,creamG=0xfff9e8,inkG=0x203044,rubber=0x202835,skin=0xf0ad73,orange=0xef7642
const shadeMat=new T.MeshBasicMaterial({map:new T.CanvasTexture((()=>{
 const c=canvas(128,128),g=c.createRadialGradient(64,64,2,64,64,64)
 g.addColorStop(0,'#141f2cd1');g.addColorStop(.68,'#192c3a71');g.addColorStop(1,'#172c3700')
 c.fillStyle=g;c.fillRect(0,0,128,128);return c.canvas
})()),transparent:true,depthWrite:false})
function shadowOf(p,w,d){
 let o=piece(p,plane,shadeMat,0,.087,0,w,d,1);o.rotation.x=-pi/2
}
function wheel(p,x,z,r=.68){
 let h=mk(p,x,r+.05,z)
 let g=geom('rim',()=>new T.TorusGeometry(.78,.22,9,20))
 piece(h,g,rubber,0,0,0,r,r,r).rotation.y=pi/2
 S(h,0xa8b2b7,0,0,0,.22,r*.62,r*.62)
 for(let j=0;j<3;j++)B(h,inkG,0,0,0,.46,.09,r*1.02).rotation.x=j*pi/3
 S(h,stone,0,0,0,.249,.12,.12);return h
}
function tag(p,txt,x,y,z,w,h,a=0,bg='#1e4341',fg='#ffffff'){
 const c=canvas(Math.ceil(w/h*96),96);c.fillStyle=bg;c.fillRect(0,0,c.canvas.width,96)
 c.fillStyle=fg;c.textAlign='center';c.font='bold 70px Microsoft YaHei';c.fillText(txt,c.canvas.width/2,74,c.canvas.width*.95)
 const m=piece(p,plane,texture(c),x,y,z,w,h,1);m.rotation.y=a;return m
}
function scoot(p,c){
 const o=mk(p)
 const wheels=[wheel(o,0,1.23),wheel(o,0,-1.37)]
 B(o,inkG,0,.72,0,1.38,.27,3)
 S(o,c,0,1.23,1.02,.94,.71,1.24)
 S(o,inkG,0,1.86,.93,.82,.25,1)
 B(o,creamG,0,1.15,2.05,1.09,.15,.21)
 S(o,0xe73630,0,1.48,2.09,.51,.15,.13)
 tag(o,'安中  059',0,.99,2.17,.92,.31)
 S(o,c,0,1.51,-1.17,.93,1.13,.49).rotation.x=-.15
 S(o,c,0,1.31,-1.58,.54,.33,.79)
 B(o,rubber,0,2.63,-1.23,2.36,.15,.21)
 S(o,creamG,0,2.57,-1.25,.78,.43,.46)
 S(o,lemon,0,2.6,-1.66,.36,.29,.13)
 S(o,creamG,0,2.6,-1.77,.27,.21,.09)
 for(let k of [-1,1]){
  beam3(o,rubber,[k*.83,2.6,-1.14],[k*1.22,3.27,-1.3],.055)
  S(o,inkG,k*1.25,3.28,-1.3,.26,.21,.09)
  S(o,pale,k*1.25,3.28,-1.23,.219,.176,.05)
  S(o,lemon,k*.53,1.48,2,.13,.11,.1)
  S(o,lemon,k*.55,2.06,-1.52,.125,.12,.1)
 }
 return {o,wheels}
}
function person(p,guard=false){
 const o=mk(p),body=mk(o),legs=[],arms=[]
 const coat=guard?0xa9cf45:0x185b57
 S(body,coat,0,2.52,.29,.78,.99,.57)
 S(body,inkG,0,1.99,.32,.7,.45,.57)
 for(let k of [-1,1]){
   let leg=mk(body,k*.47,1.99,.4)
   beam3(leg,inkG,[0,0,0],[0,-.78,-.03],.237)
   let lower=mk(leg,0,-.78,-.03)
   beam3(lower,0x2c4055,[0,0,0],[0,-.87,0],.206)
   S(lower,creamG,0,-.92,-.18,.27,.227,.49)
   B(lower,0xbc7747,0,-1.04,-.18,.5,.097,.8)
   legs.push({leg,lower,k})
   const arm=mk(body,k*.64,3,.25)
   beam3(arm,coat,[0,0,0],[k*.22,-.69,.12],.235)
   S(arm,coat,k*.22,-.69,.12,.245,.24,.24)
   let hand=mk(arm,k*.22,-.69,.12)
   beam3(hand,guard?inkG:creamG,[0,0,0],[0,-.73,-.25],.183)
   S(hand,skin,0,-.81,-.25,.207,.231,.23)
   arms.push({arm,hand,k})
 }
 if(!guard){
  S(body,orange,0,2.66,.83,.68,.72,.38)
  B(body,0xad482f,0,2.42,1.13,.94,.46,.12)
  tag(body,'AHUCM',0,2.87,1.21,.91,.29,0,'#ffdb88','#273538')
  for(let k of [-1,1])beam3(body,0x884332,[k*.46,3.22,.63],[k*.49,2.12,.89],.079)
 }else{
  B(body,creamG,0,2.6,.31,1.53,.14,1.11)
  tag(body,'校园巡逻',0,2.73,.92,1.16,.39)
 }
 const head=mk(body,0,4.17,.07)
 S(head,0x392f2a,0,.02,.04,1.13,1.12,1.05)
 S(head,skin,0,-.14,-.29,1.02,.96,.94)
 for(let k of [-1,1]){
  S(head,0x332920,k*.42,-.16,-1.16,.091,.146,.06)
  S(head,white,k*.4,-.11,-1.219,.024,.039,.017)
  S(head,0xe68862,k*.63,-.36,-1.006,.133,.073,.041)
  S(head,0x382d25,k*.4,.107,-1.146,.211,.04,.054).rotation.z=-k*.11
  S(head,skin,k*1.02,-.27,-.39,.177,.226,.135)
 }
 const hair=mk(head)
 for(let i=-1;i<=1;i++)S(hair,0x432f27,i*.47,.56,-.98,.37,.32,.19)
 S(head,0x964e34,0,-.5,-1.172,.172,.042,.036)
 const hat=mk(head)
 if(guard){
  S(hat,inkG,0,.84,0,1.34,.57,1.31)
  S(hat,0x24262b,0,.53,-1.08,1.14,.11,.71)
  S(hat,lemon,0,.87,-1.27,.21,.19,.06)
 }else{
  const shell=geom('shell',()=>new T.SphereGeometry(1,32,16,0,2*pi,0,1.84))
  piece(hat,shell,creamG,0,.35,.12,1.39,1.31,1.39)
  S(hat,mint,0,.35,.12,1.419,.091,1.407)
  S(hat,creamG,0,.45,-1.06,1.28,.104,.65)
  for(let i of [-1,1]){
    S(hat,creamG,i*1.113,-.025,.016,.291,.69,.69)
    S(hat,mint,i*1.359,.08,.02,.073,.34,.333)
    S(hat,lemon,i*1.41,.08,.02,.05,.16,.16)
  }
  for(let j=-1;j<=1;j++)for(let i=0;i<13;i++){
    let a=i*.129
    B(hat,j===0?mint:lemon,j*.204,.35+1.323*sin(a),.12+1.4*cos(a),j===0?.24:.066,.19,.04).rotation.x=-a
  }
  S(hat,mint,0,.77,1.442,.41,.405,.099)
  S(hat,creamG,0,.78,1.52,.295,.29,.052)
  for(let k of [-1,1])S(hat,0x237955,k*.106,.78,1.58,.071,.176,.026).rotation.z=-k*.62
 }
 const actor={o,animate,arms,legs,body,head,hat,guard,cut:0}
 function animate(ride,t,v){
   actor.riding=ride
   actor.realHead?.()
   if(actor.cuts)actor.cuts.forEach((c,i)=>c.visible=!ride&&i===actor.cut)
   const step=sin(t)*Math.min(1,Math.abs(v)*.23)
   hat.visible=ride||guard;hair.visible=!hat.visible
   body.position.set(0,ride?.12:.09+.1*Math.abs(step),ride?0:-.32)
   body.rotation.x=ride?-.064:0
   for(let {leg,lower,k} of legs){
    leg.rotation.x=ride?1.36:k*step*.72
    lower.rotation.x=ride?-1.16:Math.min(0,k*step*.58)
   }
   for(let {arm,hand,k} of arms){
    arm.rotation.x=ride?.94:-k*step*.63
    hand.rotation.x=ride?.47:.13
   }
 }
 animate(true,0,0)
 return actor
}
// 奶龙：圆滚滚的黄色小龙，穿安徽中医药大学校服。关节结构与 person 一致，
// 所以驾驶、跳跃、飞行和答题都沿用同一套动画。
function nailong(p){
 const o=mk(p),body=mk(o),legs=[],arms=[]
 const fur=0xffbd2b,belly=0xfff2d2,claw=0x6b4a33,iris=0x1f7a4a,ink=0x241b16,eyeWhite=0xfffdf3
 const cloth=0x1c6157,trim=0x30b49e,cuff=0xfff9e8,boot=0xfffdf6
 // 圆身体与奶白肚皮
 S(body,fur,0,1.86,0,.86,.90,.80)
 S(body,belly,0,1.80,-.52,.62,.72,.34)
 // 校服外套：球壳留出前襟，肚皮从中露出
 piece(body,geom('dragonVest',()=>new T.SphereGeometry(1,36,22,pi*1.5+.58,2*pi-1.16,.52,2.30)),cloth,0,1.86,0,.91,.95,.85)
 piece(body,geom('dragonCollar',()=>new T.TorusGeometry(1,.15,10,40)),cuff,0,2.62,.02,.46,.46,.46).rotation.x=pi/2
 // 背后校名，随外套弧面弯折
 const print=canvas(768,168)
 print.fillStyle='#1c6157';print.fillRect(0,0,768,168)
 print.fillStyle='#fff9e8';print.textAlign='center';print.textBaseline='middle'
 print.font='bold 104px "Microsoft YaHei", sans-serif'
 print.fillText('安徽中医药大学',384,92,700)
 piece(body,geom('dragonPrint',()=>new T.CylinderGeometry(1,1,1,40,1,true,-.78,1.56)),texture(print),0,2.02,0,.89,.26,.89)
 // 尾巴
 beam3(body,fur,[0,1.52,.66],[0,1.14,1.16],.12)
 S(body,fur,0,1.12,1.20,.10,.10,.13)
 for(const k of [-1,1]){
  // 校服长裤、薄荷侧条与白球鞋
  const leg=mk(body,k*.31,1.06,.03)
  beam3(leg,cloth,[0,0,0],[0,-.28,0],.295)
  S(leg,cloth,0,-.26,0,.30,.26,.30)
  B(leg,trim,k*.275,-.22,.02,.03,.22,.075)
  const lower=mk(leg,0,-.28,0)
  beam3(lower,cloth,[0,0,0],[0,-.30,0],.25)
  S(lower,boot,0,-.44,-.12,.26,.16,.40)
  B(lower,trim,0,-.515,-.13,.245,.045,.38)
  legs.push({leg,lower,k})
  // 袖子、袖口与三只小爪
  const arm=mk(body,k*.72,2.24,.02)
  beam3(arm,cloth,[0,0,0],[k*.34,-.32,.02],.20)
  S(arm,cloth,k*.34,-.32,.02,.21,.21,.21)
  const hand=mk(arm,k*.34,-.34,.02)
  S(hand,cuff,0,.01,0,.185,.075,.185)
  S(hand,fur,0,-.11,-.01,.185,.17,.175)
  for(let j=-1;j<=1;j++){
   const c=piece(hand,geom('dragonClaw',()=>new T.ConeGeometry(1,1,7)),claw,j*.07,-.22,-.08,.034,.10,.034)
   c.rotation.x=pi
  }
  arms.push({arm,hand,k})
 }
 // 大脑袋：一只眼睛一枚绿瞳，配一条简单的笑
 const head=mk(body,0,3.44,.02)
 S(head,fur,0,0,0,.90,.86,.82)
 for(const k of [-1,1]){
  S(head,fur,k*.86,.04,.02,.11,.16,.13)
  S(head,eyeWhite,k*.29,.09,-.70,.185,.245,.11)
  S(head,iris,k*.29,.085,-.775,.115,.155,.07)
  S(head,ink,k*.29,.08,-.805,.054,.08,.045)
  S(head,0xffffff,k*.325,.155,-.835,.03,.04,.02)
  S(head,ink,k*.075,-.24,-.805,.022,.016,.012)
 }
 piece(head,geom('dragonSmile',()=>new T.TorusGeometry(1,.075,8,28,1.9)),ink,0,-.38,-.655,.22,.22,.22).rotation.z=pi+(pi-1.9)/2
 const hair=mk(head)
 const hat=mk(head)
 // 骑行时自动戴上的薄荷头盔，只压住头顶并留出帽檐和下颌带
 piece(hat,geom('dragonHelm',()=>new T.SphereGeometry(1,30,18,0,2*pi,0,1.32)),trim,0,.02,0,.93,.95,.93)
 B(hat,cuff,0,.46,-.86,.92,.07,.30)
 B(hat,lemon,0,.86,-.14,.34,.07,.30)
 for(const k of [-1,1])beam3(hat,cuff,[k*.66,.34,-.06],[k*.52,-.28,-.07],.032)
 const actor={o,animate,arms,legs,body,head,hat,cut:0,dragon:true,grip:[0,-.13,-.01],wingAt:[0,2.30,.68]}
 function animate(ride,t,v){
  actor.riding=ride
  if(actor.cuts)actor.cuts.forEach(c=>c.visible=false)
  const step=sin(t)*Math.min(1,Math.abs(v)*.23)
  hat.visible=ride
  body.position.set(0,ride?.55:.09+.1*Math.abs(step),ride?0:-.30)
  body.rotation.x=ride?-.06:0
  for(const {leg,lower,k} of legs){
   leg.rotation.x=ride?1.28:k*step*.6
   lower.rotation.x=ride?-1.02:Math.min(0,k*step*.5)
  }
  for(const {arm,hand,k} of arms){
   arm.rotation.x=ride?.34:-k*step*.55
   hand.rotation.x=ride?.22:.12
  }
 }
 animate(true,0,0)
 return actor
}
function cart(p){
 const o=mk(p),wheels=[]
 B(o,0x154d42,0,.87,0,4.78,.62,8.5)
 B(o,mint,0,1.48,0,4.93,.94,8.68)
 B(o,white,0,5.45,0,5.42,.31,9.13)
 B(o,mint,0,5.22,0,5.38,.21,9.05)
 for(let k of [-1,1]){
  for(let j of [-1,1])wheels.push(wheel(o,k*2.42,j*2.85,.79))
  for(let z of [-4,-1.5,1.5,4])B(o,inkG,k*2.29,3.42,z,.16,3.93,.16)
  B(o,creamG,k*1.71,1.54,-4.39,.82,.41,.18)
  B(o,0xee5532,k*1.88,1.42,4.37,.66,.33,.16)
 }
 tag(o,'少荃湖  ·  校园巴士',0,1.52,4.36,3.05,.59)
 tag(o,'校园巴士',0,4.82,-4.14,3.53,.73,pi)
 for(let z of [-2.59,0,2.59]){
  B(o,0x3b5356,0,2.34,z,4.3,.31,1.5)
  B(o,0x455959,0,2.92,z+.64,4.3,1.33,.31)
  for(let k of [-1,1]){
   S(o,k>0?lemon:blue,k,3.08,z,.58,.81,.49)
   S(o,skin,k,4.03,z,.48,.57,.44)
   S(o,0x342f2e,k,4.33,z+.07,.52,.41,.47)
  }
 }
 shadowOf(o,8,12)
 return {o,wheels}
}

const player=mk(root),human=nailong(player),scooter=scoot(player,mint),bus=cart(player)
const groundContact=mk(root)
shadowOf(groundContact,5.45,6.5)
const hunter=mk(root),watchman=person(hunter,true),police=scoot(hunter,0x335376)
shadowOf(hunter,5,7)
const beacon=mk(root)
let gem=piece(beacon,new T.OctahedronGeometry(1),lemon,0,6.53,0,1.6,2.66,1.6)
let hoop=piece(beacon,new T.TorusGeometry(6.5,.28,8,48),new T.MeshBasicMaterial({color:0xffc73c}),0,.45,0,1,1,1)
hoop.rotation.x=pi/2
const npcBus=cart(root)
// Offset the centreline to the right of travel and round off intersections.
const centreline=[[57,306],[-295,306],[-310,294],[-310,-164],[-113,-164],[-113,127],[-60,174],[-60,306],[57,306],[57,275],[163,275],[249,184],[334,184],[334,16],[162,16],[162,81],[57,162]]
function rightOf(a,b){
 const dx=b[0]-a[0],dz=b[1]-a[1],dist=Math.hypot(dx,dz)
 return [-dz/dist,dx/dist]
}
const traffic=centreline.map((p,i,v)=>{
 const a=rightOf(v[(i+v.length-1)%v.length],p),b=rightOf(p,v[(i+1)%v.length])
 const scale=2.48/Math.max(.84,1+a[0]*b[0]+a[1]*b[1])
 return [p[0]+(a[0]+b[0])*scale,p[1]+(a[1]+b[1])*scale]
})
let stopNum=0
npcBus.o.position.set(-85,0,303.52)
let crowd=[]
for(let [x,z,x2,z2] of [[-12,361,-12,310],[11,342,11,256],[-13,181,-13,303],[71,132,-64,132],[-63,91,56,91],[-260,302,-73,302],[-259,311,-79,311],[-111,11,-289,11],[170,21,393,21],[398,-296,398,10],[90,-159,-181,-159],[44,-171,-200,-171]]){
 let p=mk(root),npc=person(p);p.scale.setScalar(.77)
 p.traverse(o=>{if(o.geometry===round)o.geometry=geom('crowdSkin',()=>new T.SphereGeometry(1,9,7))})
 shadowOf(p,4,4);crowd.push({p,npc,x,z,x2,z2,t:random(),dir:1,length:Math.hypot(x-x2,z-z2)})
}
// Bake rigid siblings once; joints and wheels stay animated.
function bakeRigid(group){
 for(const node of group.children.slice())if(node.isGroup)bakeRigid(node)
 const list=group.children.filter(o=>o.isMesh&&!o.material.map)
 if(list.length<2)return
 const pos=[],nor=[],col=[],idx=[],pt=new V(),mat=new T.Matrix3(),merged=new T.BufferGeometry()
 for(const o of list){
  let g=o.geometry,{position,normal}=g.attributes,base=pos.length/3
  structureRange(o.structure,merged,base,position.count)
  o.updateMatrix();mat.getNormalMatrix(o.matrix)
  for(let i=0;i<position.count;i++){
   pt.fromBufferAttribute(position,i).applyMatrix4(o.matrix).toArray(pos,pos.length)
   pt.fromBufferAttribute(normal,i).applyNormalMatrix(mat).toArray(nor,nor.length)
   o.material.color.toArray(col,col.length)
  }
  if(group.userData.district)collectProp(o,merged,pos,base,pos.length/3,'街区设施')
  for(let i=0;i<(g.index?.count||position.count);i++)idx.push(base+(g.index?g.index.getX(i):i))
  group.remove(o)
 }
 let g=merged
 for(const [key,v] of [['position',pos],['normal',nor],['color',col]])g.setAttribute(key,new T.Float32BufferAttribute(v,3))
 g.setIndex(idx);group.add(new T.Mesh(g,painted))
}
for(const obj of [scooter.o,bus.o,human.o,watchman.o,police.o,npcBus.o,...crowd.map(n=>n.p)])bakeRigid(obj)
const backdrop=mk(root)
function batchBoxes(geo,mat,points){
 const o=new T.InstancedMesh(geo,mat,points.length),dummy=new T.Object3D()
 points.forEach(([x,y,z,w,h,d,c],i)=>{
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.updateMatrix()
  o.setMatrixAt(i,dummy.matrix);o.setColorAt(i,new T.Color(c))
 })
 backdrop.add(o)
}
const buildings=[],hills=[],puffs=[]
for(let j=0;j<89;j++){
 const a=j*2.4,r=1040+random()*190,w=26+random()*19,h=25+random()**2*94
 const x=r*sin(a),z=r*cos(a),c=pick([0x83a2b8,0x83a9b6,0x79989e])
 buildings.push([x,h/2-3,z,w,h,32,c],[x,h-2,z,w+1,2,33,0x7490a2],[x,h,z,w*.5,7,16,c])
 for(let k=7;k<h-5;k+=7)buildings.push([x,k,z,w+.4,2.8,32.4,0x4e768e])
}
for(let i=0;i<142;i++){
 const a=i*2.4,r=985+random()*137
 hills.push([r*sin(a),-7,r*cos(a),48+random()*82,13+random()*34,62,pick([0x659682,0x568a83,0x78a875,0x63987f])])
}
for(let j=0;j<25;j++){
 let a=j*2.4,r=420+random()*230,H=85+random()*132
 for(let k=0;k<5;k++)puffs.push([sin(a)*r+k*27,H+random()*9,cos(a)*r,44,9+random()*18,22,0xfffdf9])
}
const base=new T.MeshStandardMaterial({roughness:1})
batchBoxes(cube,base,buildings);batchBoxes(ball,base,hills);batchBoxes(new T.SphereGeometry(1,10,6),base,puffs)
const cloudsDrift=backdrop.children.at(-1)
const farBase=B(backdrop,0x9fbd73,0,-.42,0,2600,.73,2600)

// Boost lanes and movable objects in world coordinates.
const pads=[],props=[],padPaint=canvas(256,448)
padPaint.fillStyle='#143c48';padPaint.fillRect(0,0,256,448)
const band=padPaint.createLinearGradient(0,0,0,448)
band.addColorStop(0,'#127d83');band.addColorStop(1,'#19cdb0')
padPaint.fillStyle=band;padPaint.fillRect(9,8,238,432)
for(let k of [5,241]){
 padPaint.fillStyle='#ffd24a'
 for(let j=0;j<9;j++)padPaint.fillRect(k,6+j*49,10,40)
}
for(let j=0;j<3;j++){
 padPaint.beginPath()
 for(let [x,y] of [[128,14],[222,86],[222,130],[128,62],[34,130],[34,86]])padPaint.lineTo(x,y+j*137)
 padPaint.closePath();padPaint.fillStyle=j===0?'#ffed78':'#f7fff7';padPaint.fill()
}
const padTex=new T.CanvasTexture(padPaint.canvas);padTex.colorSpace=T.SRGBColorSpace;padTex.anisotropy=4
const padMat=new T.MeshBasicMaterial({map:padTex})
for(const [x,z,a] of [[-530,348,0],[-530,-107,0],[-302,-532,-pi/2],[130,-532,-pi/2],[632,-90,pi],[632,250,pi],[290,552,pi/2],[-225,552,pi/2],[548,16,-pi/2],[-60,252,0],[-113,79,0],[-113,-42,0],[-182,-164,pi/2],[-310,-65,pi],[-310,205,pi],[-134,306,pi/2],[57,208,pi],[404,-167,pi],[334,118,pi],[310,16,pi/2],[112,275,-pi/2],[162,50,pi],[34,-164,-pi/2],[-10,284,0]]){
 let p=mk(root,x,0,z);p.rotation.y=a
 piece(p,plane,padMat,0,.1,0,7.6,14,1).rotation.x=-pi/2
 pads.push({x,z,a,p,ready:0,inside:false})
}
const coneShape=new T.CylinderGeometry(.12,.63,1.86,12)
const stripeShape=new T.CylinderGeometry(.28,.394,.42,12)
function obstacle(x,z,heavy=false,a=0){
 const o=mk(root,x,0,z),body=mk(o)
 if(!heavy){
  B(body,0x313942,0,.12,0,1.5,.24,1.5)
  piece(body,coneShape,0xff5918,0,1.16,0,1,1,1)
  piece(body,stripeShape,white,0,1.35,0,1.13,1,1.13)
 }else{
  B(body,0xe55229,0,.48,0,4.4,.96,1.74)
  B(body,0xf47133,0,1.43,0,4.18,1.16,1)
  for(const i of [-1,0,1])B(body,white,i*1.24,1.4,0,.55,.83,1.048).rotation.z=-.38
  for(const i of [-1,1])B(body,dark,i*1.16,2.06,0,.47,.15,.61)
 }
 bakeRigid(body);shadowOf(o,heavy?6:2.8,heavy?3.6:2.8)
 o.rotation.y=a
 props.push({o,body,x,z,a,heavy,vx:0,vz:0,vy:0,spin:0,reset:0,r:heavy?2.12:.8})
}
for(const [x,z,a] of [[-65,211,0],[-118,-65,0],[52,232,0],[-233,-169,pi/2],[399,-117,0],[-305,141,0],[167,33,0],[107,310,pi/2],[-93,301,pi/2],[213,-222,0]]){
 for(let k=0;k<3;k++)obstacle(x+sin(a)*k*3,z+cos(a)*k*3)
}
for(const [x,z,a] of [[-54,184,pi/2],[-119,95,pi/2],[-314,62,pi/2],[398,96,pi/2],[340,71,pi/2],[-186,311,0],[104,-159,0],[409,-222,pi/2]])obstacle(x,z,true,a)
function restore(b){
 b.vx=b.vy=b.vz=b.spin=b.reset=b.contact=0
 b.o.position.set(b.x,0,b.z);b.o.rotation.y=b.a;b.body.rotation.x=b.body.rotation.z=0;b.body.position.y=0
}
// West loop: gates on the straights give the rider room to choose a line.
const lapRoad=[[-60,273],[-60,174],[-113,127],[-113,-164],[-310,-164],[-310,294],[-297,306],[-60,306],[-60,273]]
const gates=[
 [-60,208,0,'林荫直道','左弯后接右弯'],
 [-113,86,0,'图书馆西路','直行 · 连续加速毯'],
 [-113,-122,0,'药园西侧','前方左转 · 向西'],
 [-176,-164,pi/2,'药园北路','顺箭头压过加速毯'],
 [-269,-164,pi/2,'西北弯','前方左转 · 向南'],
 [-310,16,pi,'西门直道','留意水马和路锥'],
 [-310,249,pi,'西南弯','前方左转 · 向东'],
 [-215,306,-pi/2,'小草坪北路','靠左避开水马'],
 [-103,306,-pi/2,'南门西弯','前方左转 · 冲线'],
 [-60,273,0,'终点','最后冲刺']
]
let race=false,gateIndex=0,slides=0,padCount=0,peak=0
const gantry=mk(root),sunGold=new T.MeshBasicMaterial({color:0xffd44a})
for(const j of [-1,1]){
 B(gantry,dark,7*j,4.75,0,.55,9.5,.64)
 for(let i=0;i<5;i++)B(gantry,0xffbd2e,7*j,i*1.8+1,0,.64,.92,.68)
 B(gantry,dark,j*7,.32,0,1.4,.64,1.7)
}
B(gantry,0x114247,0,9.6,0,14.75,2.3,.84)
for(let j of [-1,1])for(let i=0;i<4;i++)for(let y=0;y<3;y++)
 B(gantry,(i+y)%2?0xf5fff8:0x14292f,j*(4.85+i*.65),8.96+y*.64,0,.65,.64,.9)
bakeRigid(gantry)
B(gantry,sunGold,0,.115,0,14,.023,1.14)
B(gantry,sunGold,0,8.38,0,14.65,.16,.94)
const signs=gates.map((g,i)=>{
 const group=mk(gantry),name=i===gates.length-1?'终点  FINISH':'少荃湖  /  '+String(i+1).padStart(2,'0')
 for(let j of [-1,1])tag(group,name,0,9.63,j*.46,8.56,1.48,j>0?0:pi,'#114247')
 group.visible=false;return group
})
const raceKey='shaoquan.westLoop.v1'
function bestLap(){try{return Number(localStorage.getItem(raceKey))||Infinity}catch{return Infinity}}
function lapTime(t){const cs=Math.round(t*100);return Math.floor(cs/6000)+':'+((cs%6000)/100).toFixed(2).padStart(5,'0')}
function showGate(){
 const [x,z,a]=gates[gateIndex]
 gantry.position.set(x,0,z);gantry.rotation.y=a
 signs.forEach((s,i)=>s.visible=i===gateIndex)
 navQuest=-1
}
function lapUpdate(p){
 peak=Math.max(peak,pace)
 const [x,z,a]=gates[gateIndex]
 if(Math.abs((p.x-x)*cos(a)-(p.z-z)*sin(a))<7.5&&Math.abs((p.x-x)*sin(a)+(p.z-z)*cos(a))<2.5){
  if(gateIndex===gates.length-1){
   const pb=bestLap(),record=!usedInvincible&&rideTime<pb
   if(record)try{localStorage.setItem(raceKey,String(rideTime))}catch{}
   end(record?'西环计时 · 新纪录':'西环计时 · 完赛','本圈 '+lapTime(rideTime)+(usedInvincible?'　无敌体验 · 不计纪录':'　最佳 '+lapTime(Math.min(pb,rideTime)))+'。最高时速 '+Math.round(peak*1.55)+' km/h，触发 '+padCount+' 次加速毯，漂移冲刺 '+slides+' 次。')
   return
  }
  gateIndex++;showGate();tone(661,.11);tone(881,.15,.08)
 }
 navigate()
 const [, , ,name,hint]=gates[gateIndex]
 $('#clockRide').textContent=lapTime(rideTime)
 $('#mission').textContent='西环 · '+name
 $('#guideLine').textContent=started?hint:'前进开始计时 · 依次穿门'
 $('#counter').textContent=(gateIndex+1)+' / '+gates.length
 $('#way').hidden=false
}
const targets=[[-183,369,'小草坪','到纪念字朝龙子湖路的一面'],[-10,222,'华佗像','穿过南门的林荫大道'],[0,94,'图书馆','抵达楼前广场'],[150,31,'湖畔双檐亭','绕过东侧水面'],[-5,-91,'药园','到种植畦南边集合'],[308,-203,'田径场','穿过跑道进入足球场'],[290,316,'大草坪','寻找圆形步道'],[0,346,'南门','回到起点，完成校园一圈']]
const input=new Set(),mapCanvas=$('#rmap canvas'),mapCtx=mapCanvas.getContext('2d')
const destinations=[
 [495,16,'望湖桥','顺着桥面加速毯往东开',-pi/2],
 [0,509,'杏林街','沿店铺橱窗自由漫步',0],
 [310,-532,'北郊花田','向南看花田与风车',pi],
 [-530,370,'西环快线','沿直道向北加速',0],
 [549,297,'滨水公园','沿木栈道前往水岸',0],
 [-26,408,'南门广场','正对校徽与校训石',0],
 [548,247,'游船码头','按 I 登船，航行至望湖桥时桥面升起',0],
 [113,493,'知味小馆','走到绿色门牌旁，按 I 进店',0],
 [65,493,'杏林商店','靠近店门按 I，购买能量包',0],
 [0,94,'图书馆','正门台阶前按 I，进馆阅读',0],
[151,-157,'北食堂','欢迎来到北食堂！沿台阶向上进入各层食堂，左侧可前往地下商业街。',0],
 [249,94,'南食堂','三层南食堂和岐黄社区，朝东进入',-pi/2],
 [159,112,'针灸推拿学院','至精楼 · 斜向门廊',-2.22],
 [116,266,'中医学院','至精楼 · 南侧内院',0],
 [188,113,'中西医结合学院','至精楼 · 教学北翼',-.64],
 [160,-100,'护理学院','惟是楼 · 北侧内院',0],
 [147,-39,'经管学院','惟是楼 · 医药经济管理学院',0],
 [241,-88,'马克思主义学院','惟是楼 · 东侧入口',pi/2],
 [198,10,'信息工程学院','惟是楼 · 医药信息工程学院',0],
 [-181,-45,'药学院','惟新楼 · 药园西侧',0],
 [-245,4,'人文与国际教育','惟新楼 · 西门北侧',0],
 [-217,173,'公共教学楼 A','至诚楼 · 双院教学区',0],
 [-172,307,'公共教学楼 B','至诚楼 · 小草坪北面',0],
 [225,185,'研究生院','沿斜坡道朝西北方向走',.68],
 [334,157,'南区公寓','环路东侧的四栋公寓',-.95],
 [-108,-165,'北区公寓','沿路向北，前方是北区 2 栋',0],
 [348,-150,'田径场','草地、跑道和西侧看台',1.26],
 [292,335,'大草坪','环形步道与白色帐篷',0],
 [-196,372,'小草坪','校园字母装置，南门西侧',-.72],
 [0,252,'华佗像','华佗大道 · 南门与图书馆之间的铜像',0],
 [144,38,'湖畔双檐亭','人工湖畔，沿弧形小径向西',.37],
 [0,-91,'药园','药圃、草药名牌与北侧公寓',0],
 [140,-289,'校医院','总务处一楼，北食堂以北',0],
 [-91,-248,'太极花园','北区学生公寓之间的花园',0],
 [59,341,'大学生活动中心','大草坪西侧的活动场馆',-pi/2],
 [-272,294,'人体科学馆','公共教学楼 B 区西侧',0],
 [423,-98,'中草药种植基地','田径场东面的长条形药用植物种植区',0],
 [99,85,'一鉴塘','图书馆东侧人工湖，文化石与亲水栈道',.09],
 [125,-170,'地下超市','北食堂 B1 · 地超，面向大台阶左手边，进店选购补给',0],
 [246,115,'体育健康学院','至精楼 · 运动训练与体能测评',pi/2]
]
let waypoint=null,selection=null
const target=()=>race?gates[gateIndex]:waypoint||targets[Math.min(quest,targets.length-1)]
function showChoice(spot){
 selection=spot
 atlasUI.choose(spot)
 radar(true)
}
const atlasUI=createCampusAtlas(destinations,showChoice)
function startExplore(fast){
 const point=selection
 if(!point||exam.fighting)return
 if(race||hunt){
  const p=player.position.clone(),dir=yaw
  reset();player.position.copy(p);yaw=camYaw=dir
 }
 guideOn(false);navQuest=-1;nav=[];nearStep=0
 if(fast){
  lake.reset();rooms.leave(false);exam.reset();wanted.clear();usedAssist=true;waypoint=null;changeRide(point.door||point[2]==='游船码头'||destinations.indexOf(point)>=9?1:0)
  player.position.set(point[0],point.door?.stairs?stairY(point[0],point[1]):environment.floor(point[0],point[1]),point[1])
  yaw=camYaw=point[4];view=0;pace=orbit=slip=0;lift=mode===1?-.065:.12;boom=16
  manualAim=false;ungrab();rooms.updateOutside(true);contextUI()
  }else{
  waypoint=point
  if(exam.altitude||player.position.y>1)usedFlight=true
 }
 resume();note(fast?'已抵达 · '+point[2]:'开始导航 · '+point[2]+'　G 自动前往')
}
$('#atlas').onclick=e=>{
 if(exam.fighting)return
 const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)*1284/r.width-592,z=(e.clientY-r.top)*1284/r.height-642
 const spot=atlasUI.hit(x,z)
 if(spot)showChoice(spot)
}
$('#goRide').onclick=()=>startExplore(false)
$('#warpRide').onclick=()=>startExplore(true)
$('#cancelRide').onclick=()=>{guideOn(false);waypoint=null;navQuest=-1;resume()}

const worldMap=canvas(1024,1024)
worldMap.drawImage(ctx.canvas,0,0,1024,1024)
worldMap.scale(1024/858,1024/858);worldMap.translate(379,429)
const walls=solids.slice()
function wall(x,z,w,d,a=0,height=23){const b={x,z,w,d,a,height};walls.push(b);return b}
for(let k of [-1,1]){
 wall(k*39,69,18,8)
 wall(k*51,41,15,17)
}
wall(0,54,60,5)
for(const b of gateSections){
 if(b.low<6.8)walls.push(b)
 else{
  for(const cell of b.boxes)if(cell.low<6.8)walls.push(cell)
  // Overhead solids participate in shots, roofs and ceiling checks, never block lanes.
  const overhead=b===southFrame?b.boxes.filter(q=>q.low>6.8):[b]
  walls.push(...overhead.map(cell=>({...cell,owner:b,boxes:[],above:true})))
 }
}
const portico=solids.find(b=>b.name==='图书馆'&&b.z===34)
for(const b of walls)if(!b.ranges&&((b.z===69&&Math.abs(b.x)===39)||(b.z===41&&Math.abs(b.x)===51)||(b.x===0&&(b.z===54||b.z===67)))){
 b.owner=portico;b.height=b.z===41?56:b.z===54?17:6
 b.low=0;b.top=b.height
}
for(const object of new Set(sceneryObjects))if(object.collider)walls.push(object.collider)
for(let b of walls){
 if(b.above)continue
 worldMap.save();worldMap.translate(b.x,b.z);worldMap.rotate(-b.a)
 worldMap.fillStyle='#516e76';worldMap.fillRect(-b.w,-b.d,b.w*2,b.d*2)
 worldMap.fillStyle='#f4eedd';worldMap.fillRect(-b.w+1,-b.d+1,b.w*2-2,b.d*2-3)
 worldMap.restore()
}
const district=createDistrict({root,mk,B,S,beam3,tag,bakeRigid,wall,worldMap})
let dockState=null
function wet(x,z,r=0){
 const boardwalk=(z>29.7&&z<54.7&&Math.abs(x-124-(54-z)*.478)<3.17)||(x>110.18&&x<131.92&&z>62.52&&z<72.28)
 return (!boardwalk&&((x-108)/(25+r))**2+((z-37)/(31+r))**2<1)||
 (!(Math.abs(x-548)<5.15&&Math.abs(z-222)<25.12&&dockState?.visible)&&Math.abs(z-16)>9.9-r&&((x-548)/(61+r))**2+((z-16)/(223+r))**2<1)
}
function touches(b,x,z,r){
 if(Math.abs(x-b.x)>b.w+b.d+r||Math.abs(z-b.z)>b.w+b.d+r)return false
 let u=(x-b.x)*cos(b.a)-(z-b.z)*sin(b.a),v=(x-b.x)*sin(b.a)+(z-b.z)*cos(b.a)
 return Math.abs(u)<b.w+r&&Math.abs(v)<b.d+r
}
const intact=b=>!(b.owner||b).demolished
const travelHeight=n=>n===2?6.8:n===1?4.82:5.7
const collide=(x,z,r,list=walls,planning=false,h=4.82)=>list.some(b=>!b.above&&!(b.low>=h-.02)&&intact(b)&&(planning||!b.fallen)&&touches(b,x,z,r))
// Each small cell holds only obstacles close enough to touch a vehicle.
const bins=new Map(),keyAt=(x,z)=>Math.floor(x/16)*128+Math.floor(z/16)
const buildingBoxes=walls.flatMap(b=>b.boxes||[])
for(const b of [...walls,...trunks,...buildingBoxes]){
 const w=Math.abs(cos(b.a)*b.w)+Math.abs(sin(b.a)*b.d)+5
 const d=Math.abs(sin(b.a)*b.w)+Math.abs(cos(b.a)*b.d)+5
 for(let i=Math.floor((b.x-w)/16);i<=Math.floor((b.x+w)/16);i++)
 for(let j=Math.floor((b.z-d)/16);j<=Math.floor((b.z+d)/16);j++){
  const k=i*128+j
  if(!bins.has(k))bins.set(k,[])
  bins.get(k).push(b)
 }
}
const noObstacles=[]
const vicinity=(x,z)=>bins.get(keyAt(x,z))||noObstacles
function surfaceHeight(b,x,z){
 if(!b.tilt)return b.top
 const {dx,dz,co,si,base}=b.tilt,u=x-b.x,v=z-b.z
 return Math.min(b.top,base+dx*clamp(u*co-v*si,-b.w,b.w)+dz*clamp(u*si+v*co,-b.d,b.d))
}
function stairY(x,z){
 let height=0
 for(const b of vicinity(x,z))if(b.stair&&intact(b)&&touches(b,x,z,.001))height=Math.max(height,b.top)
 return height
}
function roofAt(x,z,y,r=.65){
 let best=environment.floor(x,z)
 for(const b of vicinity(x,z)){
  if(!b.top||b.top<=best||!intact(b)||!touches(b,x,z,b.stair?.001:r))continue
  const top=surfaceHeight(b,x,z)
  if(top<=y+.5&&top>best)best=top
 }
 return best
}
function solidAt(x,z,y,r=.65,h=4.82,trees=true){
 for(const b of vicinity(x,z)){
  if(!intact(b)||b.fallen||(!trees&&b.tree)||!touches(b,x,z,b.stair&&trees?.001:r))continue
  if(b.top){
   if(y<surfaceHeight(b,x,z)-.02&&y+h>b.low+.02)return b
  }else if(y<(b.tree?15:b.height||23))return b
 }
 return null
}
function fits(x,z,y,r,h=4.82){
 return x>=-570&&x<=670&&z>=-620&&z<=620&&!solidAt(x,z,y,r,h)
}
function outside(x,z,r){
 return x< -570||x>670||z< -620||z>620||wet(x,z,r)
}
function blocked(x,z,r,n=mode){
 return outside(x,z,r)||collide(x,z,r,vicinity(x,z),false,travelHeight(n))
}
let active=false,frozen=false,mode=0,view=0,quest=0,remaining=0,pace=0,yaw=0,camYaw=0,lift=.12,orbit=0,runT=0,gameT=0,last=0,angle=0,targetV=0,sound=true,ac,trail=[],hunt=false,startChase=false,chaseGap=0,notice=0,fin=false
// Surface grain and shallow ripples, confined to the pond and the coarse grass/road texture.
const sceneClock={value:0}
const terrain=parts.find(p=>p.name==='地形沙盘').children.find(o=>o.material.map).material
terrain.onBeforeCompile=shader=>{
 shader.uniforms.campusTime=sceneClock
 shader.fragmentShader='uniform float campusTime;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
  #include <map_fragment>
  vec2 pt=vec2(vMapUv.x*858.-379.,429.-vMapUv.y*858.);
  float grain=fract(52.982*fract(dot(floor(pt*14.),vec2(.06711056,.00583715))));
  float grass=smoothstep(.035,.18,diffuseColor.g-diffuseColor.r);
  diffuseColor.rgb*=(1.+(grain-.5)*mix(.11,.26,grass)*smoothstep(0.,.1,1./(1.+length(fwidth(pt)))));
  if(distance(pt,vec2(108.,37.))<36.&&diffuseColor.b>diffuseColor.r+.10&&diffuseColor.g>diffuseColor.r+.11){
    float a=sin(pt.y*4.+sin(pt.x*.83+campusTime)+campusTime*1.8)+sin(pt.y*2.85-pt.x*.33-campusTime*1.1);
    diffuseColor.rgb+=vec3(.17,.23,.21)*smoothstep(1.55,2.,a);
  }`)
}
const luminous=canvas(96,96),glow=luminous.createRadialGradient(48,48,0,48,48,48)
glow.addColorStop(0,'#fff9c9');glow.addColorStop(.18,'#ffdd92ac');glow.addColorStop(.48,'#ffab5050');glow.addColorStop(1,'#ffba5b00')
luminous.fillStyle=glow;luminous.fillRect(0,0,96,96)
const aura=new T.SpriteMaterial({map:new T.CanvasTexture(luminous.canvas),transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.74})
const lamps=mk(root)
for(const [x,y,z] of [...lanternLocations,...district.lights]){
 let sprite=new T.Sprite(aura);lamps.add(sprite);sprite.scale.set(8,8,1);sprite.position.set(x,y,z)
}
const beamTex=canvas(128,256)
for(let y=0;y<256;y++){
 const half=56-y*.17
 for(let x=0;x<128;x++){
  const edge=Math.max(0,1-Math.abs(x-64)/half)
  if(edge>0){beamTex.fillStyle='rgba(255,233,170,'+Math.min(.85,Math.sin(y/256*pi)*edge**.65)+')';beamTex.fillRect(x,y,1,1)}
 }
}
const spill=new T.MeshBasicMaterial({map:new T.CanvasTexture(beamTex.canvas),transparent:true,blending:T.AdditiveBlending,opacity:.64,depthWrite:false})
const pool=piece(groundContact,plane,spill,0,.108,-11,12,20,1);pool.rotation.x=-pi/2
const flakes=new T.BufferGeometry(),petals=[]
for(let i=0;i<140;i++)petals.push((i%2?1:-1)*(8+random()*13),random()*10,138+random()*166)
flakes.setAttribute('position',new T.Float32BufferAttribute(petals,3))
const drifting=new T.Points(flakes,new T.PointsMaterial({color:0xffb2ba,size:.23,transparent:true,opacity:.86,depthWrite:false}))
root.add(drifting)
function scenery(){
 realism.frame(lobby.active)
 sceneClock.value=gameT
 for(const r of district.rotors)r.rotation.z=gameT*.63
 pool.visible=lamps.visible&&mode!==1
 cloudsDrift.rotation.y=gameT*.0014
 const a=flakes.attributes.position
 drifting.visible=player.position.z>65&&Math.abs(player.position.x)<130
 if(drifting.visible)for(let i=0;i<a.count;i++){
  a.setXYZ(i,petals[i*3]+sin(i+gameT*.69)*3,(petals[i*3+1]+gameT*(.86+i%4*.15))%10*-1+10,petals[i*3+2]+cos(gameT*.5+i)*1.3)
 }
 a.needsUpdate=true
}
let sky
function gradient(){
 let a=canvas(4,512),g=a.createLinearGradient(0,0,0,512),eve=document.body.classList.contains('evening')
 lamps.visible=eve
 g.addColorStop(0,eve?'#5969a7':'#509de0');g.addColorStop(.47,eve?'#ffbd8a':'#d5f0ff');g.addColorStop(.59,eve?'#ffe3b9':'#fff9de')
 a.fillStyle=g;a.fillRect(0,0,4,512)
 sky?.dispose();sky=new T.CanvasTexture(a.canvas);sky.colorSpace=T.SRGBColorSpace
 scene.background=sky;scene.fog=new T.FogExp2(eve?0xffdbb8:0xd4ecf5,.00215)
 realism.light(eve)
}
function tone(f=550,d=.1,delay=0){
 if(!sound||!ac)return
 const osc=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay
 osc.type='sine';osc.frequency.value=f;g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.001,t+d)
 osc.connect(g);g.connect(ac.destination);osc.start(t);osc.stop(t+d)
}
// Build the electric drive and tyre hiss once, after a user gesture.
let soundRig
function audioOn(){
 if(!sound||!window.AudioContext)return
 if(!ac){
  ac=new AudioContext()
  const motor=ac.createOscillator(),vol=ac.createGain(),wind=ac.createBufferSource()
  const filter=ac.createBiquadFilter(),hiss=ac.createGain()
  vol.gain.value=hiss.gain.value=0
  motor.type='triangle';motor.connect(vol);vol.connect(ac.destination);motor.start()
  const noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),data=noise.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  wind.buffer=noise;wind.loop=true;wind.connect(filter)
  filter.type='bandpass';filter.Q.value=.85;filter.connect(hiss);hiss.connect(ac.destination);wind.start()
  soundRig={motor,vol,hiss,filter}
 }
 if(ac.state==='suspended')ac.resume()
}
function mixDrive(){
 if(!soundRig)return
 const {vol,hiss,motor,filter}=soundRig,t=ac.currentTime
 const speed=active&&sound&&!frozen&&mode!==1?Math.min(1,Math.abs(pace)/54):0
 const skid=Math.min(1,Math.abs(slip)/16)
 motor.frequency.setTargetAtTime((mode===2?54:115)+(mode===2?125:310)*speed,t,.07)
 vol.gain.setTargetAtTime(speed*(mode===2?.031:.016),t,.042)
 filter.frequency.setTargetAtTime(330+450*speed+1330*skid,t,.046)
 hiss.gain.setTargetAtTime(speed*(.044+skid*.12+(boostTime?.055:0)),t,.05)
}
function note(msg){
 $('#toast').textContent=msg;notice=gameT+2;$('#toast').classList.add('on')
}
function changeRide(n){
 if(n!==1)ungrab()
 clearDrive()
 mode=n
 exam.refresh()
 scooter.o.visible=n===0;bus.o.visible=n===2;human.o.visible=n!==2
 $('#vehicle').textContent=['小电驴','步行','校园巴士'][mode]
 human.animate(mode===0,0,0)
}
function swap(){
 guideOn(false)
 let n=(mode+1)%3
 if(player.position.y>1){note('请先回到地面再换乘');return}
 if(race){note('西环计时使用小电驴');return}
 if(hunt){note('追逐时请保持骑行');return}
 if(blocked(player.position.x,player.position.z,n===2?3.5:1.2,n)){note('请到更开阔的位置换乘');return}
 pace=0;changeRide(n)
 note(['已换乘小电驴','已下车 · 按住 Shift 跑步','校园巴士 · 注意转弯半径'][n])
 tone(370);tone(560,.1,.08)
}
let invincible=false,usedInvincible=false
function toggleInvincible(){
 invincible=!invincible
 if(invincible)usedInvincible=true
 else if(!started&&!startChase&&!rideTime)usedInvincible=false
 $('#invBtn').setAttribute('aria-pressed',String(invincible))
 ui.classList.toggle('invincible',invincible)
 if(!frozen)note(invincible?'无敌已开启 · 本局不计纪录':'无敌已关闭')
 tone(invincible?784:392,.14)
}
function reset(h=false,lap=false){
 ungrab();manualAim=false;ads=recoil=hitTime=strafeTilt=0;gunHint.hidden=reticle.hidden=true
 ui.classList.remove('fps')
 wanted.reset();rooms.reset();lake.reset();hits.reset();extraBattery=0;useBtn.hidden=true
 exam.reset();environment.reset();collapse.reset();streets.reset()
 clearImpacts();usedInvincible=invincible;usedFlight=false
 race=lap;gateIndex=slides=padCount=peak=0
 gantry.visible=race
 ui.classList.toggle('racing',race)
 waypoint=null;selection=null;lastMap=-1;boom=17
 $('#toast').classList.remove('on')
 $('#rideShortcut').innerHTML=race||h?'<kbd>R</kbd> 重开':'<kbd>F</kbd> 换乘'
 $('#guideLine').textContent=''
 $('#resetRide').textContent=lap||h?'重新开始':'回到南门'
 guideOn(false);usedAssist=false;nextPause=0
 npcBus.o.position.set(0,0,303.52);stopNum=1
 navTime=0;navQuest=-1;navMode=-1;nav=[];rideTime=0;started=false;nearStep=0
 changeRide(0)
 for(const b of props)restore(b)
 for(const pad of pads){pad.ready=0;pad.inside=false}
 view=0;lift=.12;orbit=0;pace=0;quest=0;hunt=h;fin=false;startChase=false;remaining=30;chaseGap=37
 hunter.visible=h;beacon.visible=!hunt&&!race;angle=0;notice=0
 player.position.set(0,0,343);yaw=camYaw=0
 if(h){player.position.set(-60,0,299);hunter.position.set(-60,0,337)}
 if(race){player.position.set(-60,0,273);showGate()}
 trail=[]
 for(let j=0;j<40;j++)trail.push({x:-60,z:337-j})
 $('#selectMode').textContent='切换模式'
 ui.classList.toggle('chasing',hunt)
 $('#flag').textContent=race?'⚑':h?'!':'✦'
 input.clear()
}
function openSheet(kind='pause',title='',desc=''){
 ungrab();frozen=true;input.clear();mixDrive()
 $('#sheet').hidden=false
 $('#sbox h2').textContent=title||(kind==='map'?'校园地图':'稍作休息')
 $('#sbox p').textContent=desc||(kind==='map'?(hunt?'红点是巡逻员。顺着青色双箭头冲过加速毯。':'沿黄线前往金色标记，青色双箭头是加速毯。上北下南。'):'W / S 前进和倒车，A / D 转向，Shift 加速。直行按空格刹车，转弯时按住空格漂移，蓄力后松开冲刺。顺着青色箭头压过加速毯可回充。F 换乘，C 切换镜头，M 地图，R 重置，G 自动骑行。')
 $('#routePanel').hidden=kind!=='map';$('#sbox').classList.toggle('bigmap',kind==='map')
 $('#resetRide').textContent=exam.fighting||race||hunt?'重新挑战':'回到南门'
 $('#resume').textContent=fin?'再玩一次':'继续游戏'
 if(kind==='pause'&&(exam.fighting||mode===1))$('#sbox p').textContent='J 或空格跳跃，E 飞行 / 滑翔，按住 J 升高，X 收翼。B 背包，1–4 换武器，按住 K 攻击。Q 召唤考试怪。挑战中 A / D 侧移，F 返回校园。'
 $('#invBtn').hidden=$('#pauseArt').hidden=kind!=='pause'
 if(kind==='map'){
   $('#pinsRide').hidden=exam.fighting;$('#cancelRide').hidden=!waypoint
   $('#sbox p').textContent=exam.fighting?'红色标记为考试怪。按 M 关闭地图。':race||hunt?'选择目的地或传送将结束当前挑战，进入自由探索。':'选择目的地后按 G 可自动骑行。青色箭头标示加速毯。'
   if(!exam.fighting)atlasUI.open(waypoint||destinations.find(v=>v[2]===target()[2])||destinations[5]);else radar(true)
 }
}
function resume(){
 if(fin)reset(hunt,race)
 $('#sheet').hidden=true;frozen=false;last=performance.now();input.clear()
}
function end(title,desc){
 fin=true;openSheet('finish',title,desc)
 tone(621,.24);tone(852,.32,.16)
}
function enter(){
 if(active)return
 stop();aside.hidden=info.hidden=true
 active=true;document.body.classList.add('playing')
 trunkFade.value=1; root.visible=true;contact.visible=false;gradient();adjust();last=performance.now();openLobby(0);playFrame(last)
 if(realism.wanted)setArt(true,false)
}
function leave(){
 ungrab();wanted.reset();rooms.reset();lake.reset();hits.reset();collapse.reset();streets.reset()
 realism.set(false);styleLabels(false);realism.light(document.body.classList.contains('evening'))
 environment.reset()
 clearImpacts()
 active=false;frozen=false;input.clear();mixDrive()
 trunkFade.value=0; root.visible=false;contact.visible=true;scene.background=null;scene.fog=null
 document.body.classList.remove('playing','detail')
 camera.fov=29;isHome=true;isPlan=false;selected=null;resize();refresh();render()
}
function adjust(){
 if(!active)return
 renderer.setPixelRatio(Math.min(1.45,devicePixelRatio,1740/innerWidth));renderer.setSize(innerWidth,innerHeight)
 carCam.aspect=innerWidth/innerHeight;carCam.updateProjectionMatrix()
}
function radar(full=false){
 let a=full?$('#atlas').getContext('2d'):mapCtx,w=a.canvas.width
 const {x,z}=player.position,s=full?1:1.34
 const X=u=>full?(u+592)*w/1284:(u-x)*s+w/2,Y=v=>full?(v+642)*w/1284:(v-z)*s+w/2
 a.fillStyle='#d0e1cf';a.fillRect(0,0,w,w)
 a.drawImage(district.map,X(-592),Y(-642),full?w:1284*s,full?w:1284*s)
 for(const b of collapse.destroyed){
  a.save();a.translate(X(b.x),Y(b.z));a.rotate(-b.a)
  const k=full?w/1284:s
  a.fillStyle='#968b77';a.fillRect(-b.w*k,-b.d*k,b.w*2*k,b.d*2*k);a.restore()
 }
 if(race){
  a.beginPath()
  for(const [u,v] of lapRoad)a.lineTo(X(u),Y(v))
  a.strokeStyle='#f7fff9';a.lineWidth=8;a.stroke()
  a.strokeStyle='#165457';a.lineWidth=4;a.stroke()
  for(const [u,v] of gates){a.beginPath();a.arc(X(u),Y(v),6,0,2*pi);a.fillStyle='#137562';a.fill()}
 }
 if(!exam.fighting&&!hunt&&nav.length){
  a.save();a.lineJoin='round';a.lineCap='round'
  a.beginPath();a.moveTo(X(x),Y(z))
  for(let i=nearStep+1;i<nav.length;i++)a.lineTo(X(nav[i].x),Y(nav[i].z))
  a.strokeStyle='#154638';a.lineWidth=full?10:14;a.stroke()
  a.strokeStyle='#ffdb47';a.lineWidth=full?6:8;a.stroke()
  a.restore()
 }
 for(const d of rooms.doors)if(!d.b.demolished){
  a.fillStyle='#186f57';a.beginPath();a.arc(X(d.x),Y(d.z),full?2.57:3,0,pi*2);a.fill()
 }
 for(const c of streets.all)if(c.o.visible&&(!full||c.body)){
  a.fillStyle=c.body?'#a93520':'#2c4654';a.fillRect(X(c.o.position.x)-3,Y(c.o.position.z)-3,6,6)
 }
 if(lake.boat.visible){
  const p=lake.boat.position
  a.beginPath();a.arc(X(p.x),Y(p.z),full?6:10,0,pi*2);a.fillStyle='#136191';a.fill();a.lineWidth=2;a.strokeStyle='white';a.stroke()
 }
 for(const pad of pads){
  if(pad.demolished)continue
  a.save();a.translate(X(pad.x),Y(pad.z));a.rotate(-pad.a);a.lineJoin='round'
  a.beginPath()
  for(let y of [-4,4]){a.moveTo(-8,y+4);a.lineTo(0,y-3);a.lineTo(8,y+4)}
  a.lineWidth=8;a.strokeStyle='#10434a';a.stroke()
  a.lineWidth=4;a.strokeStyle=pad.ready>gameT?'#9aa9a6':'#5affed';a.stroke();a.restore()
 }
 for(const {o} of wanted.active){
  a.beginPath();a.arc(X(o.position.x),Y(o.position.z),full?4:6.5,0,2*pi)
  a.fillStyle='#dc3646';a.fill();a.strokeStyle='#fff1db';a.lineWidth=2;a.stroke()
 }
 let [u,v]=target()
 if(hunt){u=hunter.position.x;v=hunter.position.z}
 if(exam.fighting){u=exam.target.x;v=exam.target.z}
 let px=X(u),py=Y(v),r=Math.hypot(px-205,py-205)
 if(!full&&r>174){px=(px-205)/r*174+205;py=(py-205)/r*174+205}
 a.beginPath();a.arc(px,py,full?13:14,0,pi*2);a.fillStyle=hunt||exam.fighting?'#ef5946':'#ffc135';a.fill();a.lineWidth=5;a.strokeStyle='#fff';a.stroke()
 if(full&&!exam.fighting)atlasUI.draw(a,X,Y,selection,[X(x),Y(z)],[px,py])
 a.save();a.translate(X(x),Y(z));a.rotate(-yaw);a.fillStyle='#006958';a.beginPath();a.moveTo(0,-25);a.lineTo(18,18);a.lineTo(0,10);a.lineTo(-18,18);a.closePath();a.lineWidth=6;a.strokeStyle='white';a.stroke();a.fill();a.restore()
}

// Grid pathfinding in the same coordinates as the collision model.
const gridSize=429,unit=3,mapCost=new Float32Array(gridSize*gridSize)
const cell=(x,z)=>Math.round((z+642)/unit)*gridSize+Math.round((x+592)/unit)
const center=id=>({x:(id%gridSize)*unit-592,z:Math.floor(id/gridSize)*unit-642})
const navCanvas=canvas(gridSize,gridSize)
navCanvas.drawImage(district.map,0,0,gridSize,gridSize)
const pixels=navCanvas.getImageData(0,0,gridSize,gridSize).data
function grid(width){
 for(let i=0;i<mapCost.length;i++){
  let {x,z}=center(i),k=i*4
  mapCost[i]=x< -568||x>668||z< -618||z>618||wet(x,z,width+1)?0:pixels[k+1]-pixels[k+2]>45?1.67:1
 }
 for(let b of [...trunks,...walls,...buildingBoxes]){
  if(b.low>=travelHeight(mode)-.02)continue
  let r=Math.ceil((b.w+b.d+width)/3)+1,id=cell(b.x,b.z)
  for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
    let n=id+i*gridSize+j
    if(mapCost[n]){
     const p=center(n)
     if(collide(p.x,p.z,width,[b],true,travelHeight(mode)))mapCost[n]=0
    }
  }
 }
}
const distArr=new Float32Array(mapCost.length),parentArr=new Int32Array(mapCost.length)
let nav=[],navTime=0,navMode=-1,navQuest=-1,navCell=-1
const grids=[]
function routeFrom(from,end){
 const heap=[]
 function push(id,d){
   const point=center(id),f=d+Math.hypot(end.x-point.x,end.z-point.z)/unit
   let i=heap.length
   while(i>0){
    let j=(i-1)>>1
    if(heap[j].f<=f)break
    heap[i]=heap[j];i=j
   }
   heap[i]={id,f,d}
 }
 function pop(){
  const out=heap[0],last=heap.pop()
  if(heap.length){
   let i=0
   while(i*2+1<heap.length){
    let j=i*2+1
    if(j+1<heap.length&&heap[j+1].f<heap[j].f)j++
    if(heap[j].f>=last.f)break
    heap[i]=heap[j];i=j
   }
   heap[i]=last
  }
  return out
 }
 let start=cell(from.x,from.z),near=Infinity
 for(let r=1;r<6&&!mapCost[start];r++){
  for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
   let n=cell(from.x,from.z)+i*gridSize+j
   if(mapCost[n]){
    let p=center(n),d=Math.hypot(p.x-from.x,p.z-from.z)
    if(d<near){start=n;near=d}
   }
  }
 }
 if(!mapCost[start])return []
 distArr.fill(Infinity);distArr[start]=0;push(start,0)
 while(heap.length){
  const {id,d}=pop()
  if(d>distArr[id]+.0001)continue
  const pt=center(id)
  if(Math.hypot(pt.x-end.x,pt.z-end.z)<7.3){
    let path=[pt]
    for(let n=id;n!==start;){n=parentArr[n];path.push(center(n))}
    return path.reverse()
  }
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const next=id+i*gridSize+j
   if(!mapCost[next]||(i===0&&j===0))continue
   if(i*j&&(!mapCost[id+i*gridSize]||!mapCost[id+j]))continue
   const score=d+mapCost[next]*(i*j?1.414214:1)+(i*j?.003:0)
   if(score<distArr[next]-.00001){
    parentArr[next]=id;distArr[next]=score;push(next,score)
   }
  }
 }
 return []
}
function navigate(){
 if(hunt)return
 if(navMode!==mode){navMode=mode;navCell=-1;navTime=0
  if(!grids[mode]){grid([2.43,1.76,4.55][mode]);grids[mode]=mapCost.slice()}
  else mapCost.set(grids[mode])
 }
 const cur=cell(player.position.x,player.position.z)
 if(navQuest===quest&&(assisted||cur===navCell||navTime>gameT))return
 navCell=cur
 navTime=gameT+.19;navQuest=quest
 const [x,z]=target()
 nav=routeFrom(player.position,{x,z})
}
let rideTime=0,started=false
const fmt=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')
function complete(){
 if(usedFlight){end('八站打卡完成','本次探索用时 '+fmt(rideTime)+'。飞行探索不计入个人最佳。');return}
 if(usedInvincible){end('八站打卡完成','用时 '+fmt(rideTime)+'。本局开启过无敌模式，不计入个人最佳。');return}
 if(usedAssist){end('八站打卡完成','本次导览用时 '+fmt(rideTime)+'，经过小草坪、图书馆、药园和田径场，回到了南门。自动骑行不计入个人最佳。');return}
 let best=rideTime
 try{
   best=Math.min(Number(localStorage.getItem('shaoquan.rideTime'))||Infinity,rideTime)
   localStorage.setItem('shaoquan.rideTime',String(best))
 }catch{}
 end('八站打卡完成','用时 '+fmt(rideTime)+' · 个人最佳 '+fmt(best)+'。从小草坪出发，绕过药园和田径场，你又回到了南门。')
}

// The map and the road use the same route. Orient the HUD to the camera.
const arrowTex=canvas(128,96)
arrowTex.beginPath()
for(let [x,y] of [[64,7],[119,51],[119,86],[64,48],[9,86],[9,51]])arrowTex.lineTo(x,y)
arrowTex.closePath();arrowTex.strokeStyle='#524526';arrowTex.lineWidth=9;arrowTex.lineJoin='round';arrowTex.stroke()
arrowTex.fillStyle='#ffcf39';arrowTex.fill()
const arrowMap=new T.CanvasTexture(arrowTex.canvas);arrowMap.colorSpace=T.SRGBColorSpace
const arrowMat=new T.MeshBasicMaterial({map:arrowMap,transparent:true,opacity:.89,depthWrite:false})
const arrows=Array.from({length:9},()=>piece(root,plane,arrowMat,0,.18,0,3.5,2.6,1))
let nearStep=0
function guidance(){
 if(lake.sailing||rooms.active||lake.swimming){for(const a of arrows)a.visible=false;return}
 if(exam.fighting||player.position.y>2){
  for(const a of arrows)a.visible=false
  if(!exam.fighting){
   const [x,z]=target(),p=player.position
   $('#way strong').textContent=Math.round(Math.hypot(p.x-x,p.z-z))+' m'
   $('#way i').style.transform='rotate('+(camYaw-Math.atan2(p.x-x,p.z-z))+'rad)'
  }
  return
 }
 let pos=player.position
 nearStep=0
 let best=Infinity
 for(let i=0;i<Math.min(nav.length,7);i++){
  let d=(pos.x-nav[i].x)**2+(pos.z-nav[i].z)**2
  if(d<best){best=d;nearStep=i}
 }
 let j=0
 if(!hunt){
  const [x,z]=target()
  const goal=nav[nearStep+4]||{x,z}
  $('#way i').style.transform='rotate('+(camYaw-Math.atan2(pos.x-goal.x,pos.z-goal.z))+'rad)'
  let length=0,prev=pos
  for(let i=nearStep+1;i<nav.length;i++){
   const p=nav[i]
   length+=Math.hypot(p.x-prev.x,p.z-prev.z);prev=p
   if(length<6||i%3||j>=arrows.length||i>=nav.length-1)continue
   if(pads.some(b=>Math.abs((p.x-b.x)*cos(b.a)-(p.z-b.z)*sin(b.a))<5&&Math.abs((p.x-b.x)*sin(b.a)+(p.z-b.z)*cos(b.a))<8.5))continue
   const a=arrows[j++],q=nav[i+1],r=nav[i-1]
   a.visible=true;a.position.set(p.x,.18,p.z)
   a.rotation.set(-pi/2,Math.atan2(r.x-q.x,r.z-q.z),0,'YXZ')
  }
  $('#way strong').textContent=Math.round(length+Math.hypot(x-prev.x,z-prev.z))+' m'
 }
 for(;j<arrows.length;j++)arrows[j].visible=false
}
let assisted=false,usedAssist=false,nextPause=0,tripStuck=0
function guideOn(v){
 assisted=v
 $('#autoBtn').textContent=v?'接管骑行':'自动骑行'
 $('#autoBtn').setAttribute('aria-pressed',String(v))
 if(v){
  usedAssist=true;clearDrive()
  navQuest=-1;navigate();tripStuck=0;nextPause=0
  pace=0;started=true
  note('自动骑行中 · 方向键随时接管')
 }
}
function safeSegment(a,b,r,trafficToo=false){
 const l=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.86)
 for(let k=1;k<=l;k++){
  const x=a.x+(b.x-a.x)*k/l,z=a.z+(b.z-a.z)*k/l
  if(blocked(x,z,r))return false
  if(trafficToo&&Math.hypot(x-npcBus.o.position.x,z-npcBus.o.position.z)<r+3.85)return false
 }
 return true
}
// Follow the visible route. Smooth only corners that the current vehicle can clear.
function pilot(p,r,dt,max){
 if(nextPause>gameT)return {speed:0,turn:0}
 // Consume every passed waypoint, including those skipped while rounding a corner.
 let closest=0,bestGap=Infinity
 for(let i=0;i<Math.min(7,nav.length);i++){
   const gap=Math.hypot(nav[i].x-p.x,nav[i].z-p.z)
   if(gap<bestGap){bestGap=gap;closest=i}
 }
 if(closest)nav.splice(0,closest)
 while(nav.length>1&&Math.hypot(nav[0].x-p.x,nav[0].z-p.z)<1.9)nav.shift()
 if(!nav.length){guideOn(false);note('附近没有通路，请移动到路面');return {speed:0,turn:0}}
 let reach=0
 for(let i=Math.min(6,nav.length-1);i>0;i--){
  if(safeSegment(p,nav[i],r+.25,true)){reach=i;break}
 }
 const aim=nav[reach]
 let dx=p.x-aim.x,dz=p.z-aim.z
 const gap=Math.hypot(dx,dz)
 let turn=Math.atan2(dx,dz)-yaw
 turn=Math.atan2(sin(turn),cos(turn))
 const scale=Math.min(1,dt*7.5),amount=clamp(turn*scale,-2.4*dt,2.4*dt)
 yaw+=amount
 let speed=Math.min(max*.9,gap*3.5)*clamp(1.18-Math.abs(turn)*1.4,0,1)
 const projected={x:p.x-sin(yaw)*speed*dt,z:p.z-cos(yaw)*speed*dt}
 if(!safeSegment(p,projected,r+.025)){
  speed=0;navQuest=-1
 }
 if(Math.abs(turn)>.83)speed=0
 return {speed,turn:clamp(turn*2,-1,1)}
}
// Slip is the velocity perpendicular to the wheels, positive to the rider's right.
let slip=0,driftTime=0,boostTime=0,energy=1,burn=false,tired=false,boostName='',refillAt=0,kick=0,driftGrace=0
const stateLabel=$('#driveState'),meter=$('#charge i'),vehicle=$('#vehicle')
function clearDrive(){
 slip=driftGrace=driftTime=boostTime=kick=refillAt=angle=0;burn=tired=false;energy=1
 trailFX.clear()
}
function surge(duration,name){
 boostTime=Math.max(boostTime,duration);boostName=name
 pace=Math.max(pace,mode===2?35:46)
 tone(485,.12);tone(728,.16,.063);tone(970,.16,.13)
}
function drive(dt,gas,steer,brake,shift,max){
 const motor=mode!==1
 driftGrace=steer?.12:Math.max(0,driftGrace-dt)
 const drifting=motor&&brake&&(steer||driftTime&&driftGrace>0)&&gas>=0&&pace>(driftTime?7:11)
 const stopping=brake&&!drifting
 boostTime=Math.max(0,boostTime-dt)
 if(stopping||gas<0)boostTime=0
 if(drifting){
  if(!driftTime)tone(175,.18)
  if(steer)driftTime=Math.min(1.6,driftTime+dt)
 }else{
  if(!brake&&gas>=0&&pace>8&&driftTime>=.36){
   slides++
   surge(.42+driftTime*.7,driftTime>=1?'强力出弯':'出弯冲刺')
  }
  driftTime=0
 }
 if(!shift||energy>=.5)tired=false
 const use=motor&&shift&&!tired&&!brake&&gas>=0&&!boostTime
 if(use){
  if(!burn)tone(384,.16)
  energy=Math.max(0,energy-dt*(extraBattery>gameT?.14:.31));refillAt=gameT+.65
  if(!energy)tired=true
 }else if(gameT>refillAt)energy=Math.min(1,energy+dt*.17)
 burn=use
 const thrust=boostTime>0||burn
 targetV=stopping?0:drifting?max*.86:thrust?max*(boostTime?1.68:1.48):gas>0?max:gas<0?-max*.47:0
 const accel=stopping?61:!motor?47:drifting?9:thrust?39:mode===2?13:gas?21:14
 pace+=clamp(targetV-pace,-accel*dt,accel*dt)
 const grip=1-.19*Math.min(1,Math.abs(pace/max))
 const turn=steer*dt*(mode===1?2.78:mode===0?2.12:1.32)*(pace<-.5?-1:1)*grip*(drifting?1.48:1)
 yaw+=turn
 // Rotate the old velocity into the new frame, then let tyre grip recover.
 slip=(slip*cos(turn)+pace*sin(turn))*Math.exp(-dt*(drifting?2.55:motor?22:70))
 slip=clamp(slip,-.68*Math.abs(pace),.68*Math.abs(pace))
}
// The campus is batched by landmark. Cache and transform only the span that
// was actually struck, and always start from the original pose (no drift).
const impacts=new Set(),point=new V(),rot=new T.Quaternion()
let impactView=0
function pose(a,angle=0,travel=0,y=0){
 const {nx,nz,axis}=a.motion
 rot.setFromAxisAngle(axis,angle)
 if(a.moveRig)a.moveRig(rot,nx*travel,y,nz*travel)
 if(a.npc){
  a.npc.o.quaternion.copy(rot)
  a.p.position.set(a.motion.x+nx*travel,y,a.motion.z+nz*travel)
  return
 }
 const {position,normal}=a.g.attributes,{P,N}=a.motion
 if(angle||travel||y){
  for(let i=0;i<P.length;i+=3){
   point.set(P[i]-a.x,P[i+1],P[i+2]-a.z).applyQuaternion(rot)
   position.setXYZ((a.start+i)/3,point.x+a.x+nx*travel,point.y+y,point.z+a.z+nz*travel)
   point.fromArray(N,i).applyQuaternion(rot).toArray(normal.array,a.start+i)
  }
 }else{
  position.array.set(P,a.start);normal.array.set(N,a.start)
 }
 for(const attr of [position,normal]){
  attr.addUpdateRange(a.start,P.length);attr.needsUpdate=true
 }
}
function putBack(a){
 pose(a)
 if(!a.npc)renderer.shadowMap.needsUpdate=true
 a.motion=null;a.fallen=false;impacts.delete(a)
}
function clearImpacts(){
 for(const a of impacts)putBack(a)
 impactView=0;fragments.length=0;burstMesh.visible=false;burstMesh.count=0
 for(const n of [...crowd,...bystanders]){n.safeUntil=0;n.offset=0}
}
// One pooled draw for leaves, blossom petals and short-lived red droplets.
const fragments=[],burstMesh=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial(),192)
burstMesh.visible=false;burstMesh.frustumCulled=false;root.add(burstMesh)
const fragmentPose=new T.Object3D(),tint=new T.Color()
function burst(a,x,z,nx,nz,person){
 const palette=person?[0xdd1733,0xb51632,0xfc3846]:a.pink?[0xffb3c1,0xffe4dc,0xff94b3]:[0x528a35,0xa6ca48,0xe0cf65]
 for(let j=0;j<(person?17:26);j++){
  const theta=j*2.4,speed=2+Math.random()*6,u=cos(theta)*speed,v=sin(theta)*speed
  if(fragments.length>=192)fragments.shift()
  fragments.push({x:x+u*(person?.055:.25),z:z+v*(person?.055:.25),y:person?1.5+Math.random():4+Math.random()*4,
   vx:u+nx*4,vz:v+nz*4,vy:1+Math.random()*(person?6:4),life:person?.76+Math.random()*.4:1.4+Math.random(),
   size:(.08+Math.random()*.105)*(person?1:1.65),color:palette[j%3],person,theta})
 }
}
function particles(dt){
 if(!fragments.length&&!burstMesh.visible)return
 let count=0
 for(const f of fragments){
  f.life-=dt
  if(f.life<=0)continue
  f.vy-=(f.person?24:11)*dt
  f.x+=f.vx*dt;f.z+=f.vz*dt;f.y+=f.vy*dt
  const landed=f.y<.077
  if(landed){f.y=.077;f.vx=f.vy=f.vz=0}
  const s=f.size*Math.min(1,f.life*4)
  fragmentPose.position.set(f.x,f.y,f.z)
  fragmentPose.rotation.set(landed?0:gameT*6+f.theta,f.theta,landed?0:f.life*5)
  if(landed)fragmentPose.scale.set(s*1.58,.026,s*1.3)
  else fragmentPose.scale.set(s,f.person?s*1.48:s*.32,s)
  fragmentPose.updateMatrix()
  burstMesh.setMatrixAt(count,fragmentPose.matrix)
  burstMesh.setColorAt(count,tint.setHex(f.color))
  fragments[count++]=f
 }
 fragments.length=burstMesh.count=count
 burstMesh.visible=count>0;burstMesh.instanceMatrix.needsUpdate=true
 if(burstMesh.instanceColor)burstMesh.instanceColor.needsUpdate=true
}
function knock(a,nx,nz,speed,remote=false){
 const person=!!(a.npc||a.person),{x,z}=a.npc?a.p.position:a
 // Deflect toward the side that was struck, so the rider clears the fall.
 const side=Math.sign((z-player.position.z)*nx-(x-player.position.x)*nz)||-1
 const launch=invincible&&mode!==1&&!assisted&&!remote
 const a0=side*(launch?.19:person?.84:.26),dx=nx*cos(a0)-nz*sin(a0)
 nz=nz*cos(a0)+nx*sin(a0);nx=dx
 const axis=new V(nz,0,-nx)
 const m=a.motion={x,z,nx,nz,axis,age:0,person,launch,push:launch?clamp(11+.32*speed,12,30):clamp(speed*.13,1.2,5.2)}
 if(a.npc){
  axis.applyAxisAngle(new V(0,1,0),-a.p.rotation.y)
  a.npc.animate(false,0,0)
 }else{
  m.P=a.g.attributes.position.array.slice(a.start,a.end)
  m.N=a.g.attributes.normal.array.slice(a.start,a.end)
 }
 a.fallen=true;impacts.add(a)
 wanted.damage(person?'person':'tree')
 if(!remote)impactView=1
 burst(a,x,z,nx,nz,person)
 if(!invincible&&!remote){
  const loss=(person?.12:.36)*(mode===2?.58:1)
  pace*=1-loss;slip*=1-loss;kick=Math.max(kick,person?.32:.8)
 }
 tone(person?135:85,.18)
 if(!person)tone(167,.095,.065)
}
function settle(dt,p){
 impactView=Math.max(0,impactView-dt*.92)
 for(const a of impacts){
  const m=a.motion,t=m.age+=dt
  if(!m.person){
   if(!m.down){
    const u=Math.min(1,t/.55)
    const bounce=t>.55?.13*Math.sin((t-.55)*19)*Math.max(0,1-(t-.55)/.33):0
    if(m.launch){
     const s=Math.min(1,t/1.31)
     pose(a,1.46*s,m.push*s,4*s*(1-s)*8.7+.21*s)
    }else pose(a,1.36*u*(.48+.52*u)-bounce)
    if(t>=(m.launch?1.32:.88)){m.down=true;renderer.shadowMap.needsUpdate=true}
   }else if(t>20&&Math.hypot(p.x-a.x,p.z-a.z)>90)putBack(a)
  }else if(t<3.4){
   const f=Math.min(1,t/.33),stand=clamp((t-1.9)/.65,0,1),back=clamp((t-2.55)/.85,0,1)
   const tilt=f*(2-f)*(1-stand*stand*(3-2*stand))
   if(a.npc&&back>0)a.npc.animate(false,gameT*7,4)
   const air=m.launch?Math.min(1,t/1.17):f
   pose(a,1.51*tilt,m.push*(1-(1-Math.min(1,t/(m.launch?1.55:.54)))**3)*(1-back*back*(3-2*back)),.47*tilt+(m.launch?6.35:.62)*sin(air*pi))
  }else{
   a.safeUntil=gameT+1
   putBack(a)
  }
 }
 particles(dt)
}
// Only actual vehicle movement can trigger collisions; path queries and
// bouncing barriers must never be able to knock down scenery.
function movePlayer(p,dx,dz,r,dt){
 const speed=Math.hypot(dx,dz)/(dt||1),motor=mode!==1&&!assisted&&speed>.1
 const nx=motor?dx/(speed*dt):0,nz=motor?dz/(speed*dt):0
 if(motor&&invincible&&!outside(p.x+dx,p.z+dz,r)){
  const x=p.x+dx,z=p.z+dz
  hits.ram(x,p.y,z,r,travelHeight(mode),nx,nz,speed,vicinity(x,z),touches)
 }
 function hit(x,z){
  if(!motor)return blocked(x,z,r)
  const nearby=bins.get(keyAt(x,z))||noObstacles
   if(outside(x,z,r)||solidAt(x,z,p.y,r,mode===2?6.8:5.7,false))return true
  for(const b of nearby)if(b.tree&&!b.fallen&&touches(b,x,z,r))knock(b,nx,nz,speed)
  return false
 }
 const x=p.x,z=p.z
 if(dx&&!hit(p.x+dx,p.z))p.x+=dx
 else if(!invincible&&Math.abs(dx)>.001)pace*=.6
 if(dz&&!hit(p.x,p.z+dz))p.z+=dz
 else if(!invincible&&Math.abs(dz)>.001)pace*=.6
 if(!motor)return
 const u=p.x-x,v=p.z-z,len=Math.hypot(u,v)
 if(len<.001)return
 function check(a){
  if(a.fallen||a.safeUntil>gameT)return
  const q=a.npc?a.p.position:a
  const sx=q.x-x,sz=q.z-z,along=(sx*u+sz*v)/len
  if(along<0)return
  const k=Math.min(1,along/len)
  if((sx-u*k)**2+(sz-v*k)**2<(r+(a.w||.59))**2)knock(a,u/len,v/len,speed)
 }
 for(const a of flowerTrees)check(a)
 if(speed>3||invincible){
  for(const a of bystanders)check(a)
  for(const a of crowd)if(a.p.visible)check(a)
 }
}

function roadPhysics(p,r,dt,brake){
 kick*=Math.exp(-dt*10)
 for(const pad of pads){
  if(pad.demolished)continue
  const dx=p.x-pad.x,dz=p.z-pad.z
  const inside=Math.abs(dx*cos(pad.a)-dz*sin(pad.a))<3.8&&Math.abs(dx*sin(pad.a)+dz*cos(pad.a))<7
  if(inside&&!pad.inside&&mode!==1&&!assisted&&pace>1&&gameT>=pad.ready&&!brake&&cos(yaw-pad.a)>.4){
   padCount++
   pad.ready=gameT+2.4;energy=Math.min(1,energy+.33);surge(1.38,'加速毯')
  }
  pad.inside=inside
 }
 const vx=-sin(yaw)*pace+cos(yaw)*slip,vz=-cos(yaw)*pace-sin(yaw)*slip
 for(const b of props){
  if(b.demolished)continue
  const q=b.o.position,h=b.heavy
  const dx=q.x-p.x,dz=q.z-p.z
  b.o.visible=dx*dx+dz*dz<220*220
  if(b.reset&&gameT>b.reset&&Math.hypot(b.x-p.x,b.z-p.z)>23&&dx*dx+dz*dz>225){restore(b);continue}
  const radius=b.r+r
  if(Math.abs(p.y-q.y)<2.4&&dx*dx+dz*dz<radius*radius&&q.y<2.5){
   const len=Math.hypot(dx,dz),nx=len>.01?dx/len:-sin(yaw),nz=len>.01?dz/len:-cos(yaw)
   const approach=(vx-b.vx)*nx+(vz-b.vz)*nz
   if(approach>.25){
    const launched=invincible&&!assisted&&mode!==1
    const power=launched?clamp(approach*1.5,27,81):clamp(approach*(h?.78:1.32),3,h?32:68)
    if(launched&&!b.reset)wanted.damage('road')
    b.vx+=nx*power;b.vz+=nz*power
    b.reset=gameT+12
    if(gameT>=(b.contact||0)){
     b.contact=gameT+.45
     b.vy=launched?Math.min(30,power*.54):Math.min(h?4:13,power*(h?.14:.31))
     b.spin=(vx*nz-vz*nx>0?1:-1)*(h?.15:.24)*power
     if(!assisted&&!invincible){
      const loss=(h?.47:.085)*(mode===2?.54:1)
      pace*=1-loss;slip*=1-loss;kick=Math.min(1,approach/24)*(h?1:.4)
      if(h){boostTime=driftTime=0;energy=Math.max(0,energy-.08)}
      tone(h?94:214,.17)
     }
    }
   }
  }
  if(!b.reset)continue
  const drag=Math.exp(-dt*(q.y>0?.67:h?2.35:3.25))
  b.vx*=drag;b.vz*=drag;b.spin*=drag
  if(blocked(q.x+b.vx*dt,q.z,b.r*.7))b.vx*=-.51
  else q.x+=b.vx*dt
  if(blocked(q.x,q.z+b.vz*dt,b.r*.7))b.vz*=-.51
  else q.z+=b.vz*dt
  b.vy-=dt*32;q.y+=b.vy*dt
  const surfaceY=environment.floor(q.x,q.z)
  if(q.y<surfaceY){q.y=surfaceY;b.vy=b.vy< -2?-b.vy*.36:0}
  b.o.rotation.y+=b.spin*dt
  b.body.rotation.z=h?.07*b.vy:Math.sign(b.spin||1)*Math.min(1.47,Math.abs(b.body.rotation.z)+dt*Math.abs(b.spin))
  b.body.position.y=h?0:.7*Math.abs(sin(b.body.rotation.z))
 }
}
// A fixed ring of track segments keeps long sessions at two draw calls.
function ribbons(color,opacity,lifetime,width){
 const count=176,stamp=new Float64Array(count),base=new Float32Array(count*3)
 let head=0,prev=[],last=0,live=0
 const mat=new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false})
 const mesh=new T.InstancedMesh(plane,mat,count),dummy=new T.Object3D()
 mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(mesh)
 function clear(){prev=[];live=head=mesh.count=0;stamp.fill(0);mesh.visible=false}
 function tick(on,p,dist,offset,h){
  if(!on)prev=[]
  if(!on&&!live)return
  if(on&&gameT-last>.018){
   last=gameT
   for(const side of offset?[-1,1]:[0]){
    const x=p.x+dist*sin(yaw)+side*offset*cos(yaw),z=p.z+dist*cos(yaw)-side*offset*sin(yaw)
    const old=prev[side]
    if(old){
     const len=Math.hypot(x-old.x,z-old.z)
     if(len>.01&&len<6){
      const j=head*3
      base[j]=(x+old.x)/2;base[j+1]=(z+old.z)/2;base[j+2]=Math.atan2(x-old.x,z-old.z)
      stamp[head]=gameT+lifetime;dummy.position.set(base[j],h,base[j+1])
      dummy.rotation.set(-pi/2,base[j+2],0,'YXZ')
      dummy.scale.set(width,len+.07,1);dummy.updateMatrix();mesh.setMatrixAt(head,dummy.matrix)
      mesh.count=Math.max(mesh.count,head+1);head=(head+1)%count
     }
    }
    prev[side]={x,z}
   }
  }
  live=0
  for(let i=0;i<mesh.count;i++){
   const life=(stamp[i]-gameT)/lifetime
   mesh.setColorAt(i,tint.setScalar(Math.max(0,life)))
   if(life<=0){mesh.instanceMatrix.array[i*16+13]=-10;continue}
   live++
   const s=width*clamp(life*2,0,1)
   mesh.instanceMatrix.array[i*16]=cos(base[i*3+2])*s
   mesh.instanceMatrix.array[i*16+2]=-sin(base[i*3+2])*s
  }
  mesh.visible=!!live
  if(mesh.count)mesh.instanceColor.needsUpdate=mesh.instanceMatrix.needsUpdate=true
 }
 const tint=new T.Color()
 clear();return {tick,clear}
}
const tracks=ribbons(0x353131,.6,2.7,.33),jets=ribbons(0x57fff9,.84,.26,.27)
const trailFX={
 clear(){tracks.clear();jets.clear()},
 step(p){
  tracks.tick(driftTime>0,p,mode===2?2.6:1.2,mode===2?1.76:0,.128)
  jets.tick((burn||boostTime>0)&&!driftTime&&pace>15,p,mode===2?4.2:1.74,mode===2?1.68:.61,.59)
 }
}
function dashboard(max){
 const velocity=mode===1?Math.hypot(pace,slip):Math.abs(pace)
 $('#km').textContent=String(Math.round(velocity*1.55)).padStart(2,'0')
 if(mode===1)$('#vehicle').textContent=player.position.y>1?(exam.flight===2?'滑翔':exam.flight?'飞行':exam.altitude?'腾空':'屋顶')+' · '+Math.round(player.position.y)+' m':'步行'
 $('.bar div').style.width=Math.min(100,100*Math.abs(pace)/(mode===1?max:max*1.68))+'%'
 ui.classList.toggle('boost',!!(burn||boostTime)&&!driftTime)
 ui.classList.toggle('sliding',!!driftTime)
 ui.classList.toggle('walking',mode===1)
 stateLabel.textContent=driftTime?(driftTime>=1?'强力漂移':driftTime>=.36?'松开冲刺':'漂移蓄力'):boostTime?boostName+' '+boostTime.toFixed(1)+'s':(burn?'加速中':tired?'充能中':'加速')+'  '+Math.round(energy*100)+'%'
 meter.style.width=(driftTime?Math.min(1,driftTime):energy)*100+'%'
}
function update(dt){
 gameT+=dt
 hits.step(dt);wanted.step(dt)
 if(fin)return
 if(enterWorldTick(dt)){environment.update(dt,gameT);collapse.update(dt);return}
 exam.air(dt);if(exam.flight)usedFlight=true
 const down=k=>Number(input.has(k))
 const shift=down('ShiftLeft')||down('ShiftRight')
 let gas=Math.max(down('KeyW'),down('ArrowUp'))-Math.max(down('KeyS'),down('ArrowDown'))
 if(shift&&mode!==1&&!gas)gas=1
 if(!hunt){if(gas)started=true;if(started)rideTime+=dt}
 let steer=Math.max(down('KeyA'),down('ArrowLeft'))-Math.max(down('KeyD'),down('ArrowRight'))
 const max=mode===0?32:mode===1?(lake.swimming?(shift?13:7):exam.flight?(shift?52:32):exam.fighting?(shift?20:14):shift?(rooms.boost?21:15):(rooms.boost?11:8))*(aiming()?.61:1):25
 const brake=mode!==1&&down('Space')
 if(exam.flight===2&&!gas)gas=1
 if(assisted&&(shift||brake||gas||steer)){guideOn(false);note('已切换为手动驾驶')}
 // The route follower supplies its own speed.
 const pos=player.position,r=mode===2?3.35:mode===1?.65:1.25
 const oldX=pos.x,oldZ=pos.z
 if(exam.fighting||(fps()&&!assisted)){
   if(exam.fighting&&(!fps()||!manualAim))yaw=Math.atan2(pos.x-exam.target.x,pos.z-exam.target.z)
   if(fps()&&(down('ArrowRight')||down('ArrowLeft'))){
    manualAim=true;yaw+=steer*dt*1.96;steer=0
   }
   const norm=Math.max(1,Math.hypot(steer,gas))
   pace+=(gas*max/norm-pace)*Math.min(1,dt*11)
   slip+=(-steer*max/norm-slip)*Math.min(1,dt*11)
 }else if(assisted){
   const control=pilot(pos,r,dt,max)
   pace=control.speed;steer=control.turn
 }else{
  drive(dt,gas,steer,brake,shift,max)
 }
 angle+=((mode===0?clamp(steer*pace*.006+slip*.016,-.52,.52):0)-angle)*Math.min(1,dt*7)

 let dx=(-sin(yaw)*pace+cos(yaw)*slip)*dt,dz=(-cos(yaw)*pace-sin(yaw)*slip)*dt
 const busP=npcBus.o.position,bx=pos.x-busP.x,bz=pos.z-busP.z
 const sep=Math.hypot(bx,bz),clearance=3.6+r
 const ramming=invincible&&mode!==1&&!assisted&&Math.hypot(pace,slip)>.1
 if(!ramming&&!streets.shuttle.broken&&pos.y<5&&sep>.01&&sep<clearance+Math.hypot(dx,dz)){
  // Slide along the bus on grazing contact; leave enough room to steer away.
  let nx=bx/sep,nz=bz/sep,inward=nx*dx+nz*dz
  if(inward<0&&sep+inward<clearance){
   const lateral=dx*nz-dz*nx,slide=Math.sign(lateral||1)*Math.max(Math.abs(lateral),.38*Math.hypot(dx,dz))
   const normal=Math.min(0,clearance-sep)
   dx=normal*nx+slide*nz;dz=normal*nz-slide*nx
   if(!invincible)pace*=Math.exp(-dt*1.45)
  }
 }
 if(mode===1){
  function free(x,z){
   const y=roofAt(x,z,pos.y,r)
   if(assisted&&wet(x,z,r)&&y<.5)return false
   return fits(x,z,Math.max(pos.y,y),r)
  }
  if(free(pos.x+dx,pos.z))pos.x+=dx
  else if(!invincible&&Math.abs(dx)>.001)pace*=.76
  if(free(pos.x,pos.z+dz))pos.z+=dz
  else if(!invincible&&Math.abs(dz)>.001)pace*=.76
 }else movePlayer(pos,dx,dz,r,dt)
 if(collapse.physics.slabs.length&&dt){
  const h=mode===1?4.8:mode===2?6.8:5.7
  const contact=collapse.physics.interact(pos,r,h,(pos.x-oldX)/dt,(pos.z-oldZ)/dt,dt,mode!==1,
   (x,z)=>!ramming&&fits(x,z,pos.y,r,h)&&(pos.y>1||!wet(x,z,r)))
  if(contact>.1&&!assisted&&!invincible){
   pace*=1-Math.min(.14,contact*.016);kick=Math.max(kick,Math.min(.8,contact*.045))
  }
 }
 if(exam.fighting){
  const q=exam.target
  if(Math.hypot(pos.x-q.x,pos.z-q.z)<11){pos.x=oldX;pos.z=oldZ}
 }
 settle(dt,pos)
 if(assisted&&gameT>nextPause){
  tripStuck=Math.hypot(oldX-pos.x,oldZ-pos.z)<dt*.16?tripStuck+dt:0
  if(tripStuck>2.5){navQuest=-1;tripStuck=0}
 }
 const surfaceY=mode===1?roofAt(pos.x,pos.z,pos.y):environment.floor(pos.x,pos.z)
 const rise=surfaceY-(mode===1?pos.y:environment.floor(oldX,oldZ))
 if(exam.altitude<.25&&Math.abs(rise)>.001&&!invincible&&!assisted){
  pace*=Math.exp(-Math.max(0,rise)*.135);kick=Math.max(kick,Math.min(.65,Math.abs(rise)*1.8))
 }
 exam.support(surfaceY)
 roadPhysics(pos,r,dt,brake||gas<0)
 trailFX.step(pos)
 player.rotation.set(0,yaw,angle,'YXZ')
 groundContact.position.copy(pos).setY(surfaceY);groundContact.rotation.y=yaw;groundContact.children[0].visible=mode!==2
 const gait=mode===1?Math.hypot(pace,slip):pace
 runT+=Math.abs(gait)*dt*1.2
 human.animate(mode===0,runT,gait)
 exam.step(dt,gameT,yaw)
 rooms.updateOutside(!exam.fighting&&!race&&!hunt&&!exam.altitude)
 lake.step(dt,mode===1,exam.altitude||exam.flight,pace,exam.armed)
 if(lake.swimming)groundContact.children[0].visible=false
 streets.step(dt,{racing:race||hunt,assisted,radius:r,pace,blocked,special:ramming||lake.swimming||exam.altitude})
 environment.update(dt,gameT);collapse.update(dt)
 for(let w of mode===2?bus.wheels:scooter.wheels)w.rotation.x-=pace*dt*1.42
 for(let n of crowd){
  if(n.motion||n.service)continue
  if(collapse.physics.debrisNear(n.p.position.x,n.p.position.z,3)&&(n.retreat||0)<gameT){
   n.dir*=-1;n.retreat=gameT+3.5
  }
  n.t+=dt*n.dir*(n.retreat>gameT?8.3:3.94)/n.length
  if(n.t>=1||n.t<=0){n.dir*=-1;n.t=clamp(n.t,0,1)}
  n.p.position.set(n.x+(n.x2-n.x)*n.t,0,n.z+(n.z2-n.z)*n.t)
  // Yield to approaching riders, with a smooth return to the footpath.
  const horizontal=n.z===n.z2,distToPlayer=n.p.position.distanceTo(pos)
  const sideways=horizontal?n.p.position.z-pos.z:n.p.position.x-pos.x
  if(distToPlayer>11)n.passSide=sideways<0?-1:1
  // Walkers can sidestep slow vehicles but have less time at high speed.
  const reaction=assisted||mode===1?1:clamp(1.3-Math.abs(pace)/32,.16,1)
  n.offset=((n.offset||0)+(dt*5)*((n.passSide||1)*reaction*clamp((12-distToPlayer)*.55,0,mode===2?4.5:2.9)-(n.offset||0)))
  if(horizontal)n.p.position.z+=n.offset;else n.p.position.x+=n.offset
  n.p.rotation.y=Math.atan2(n.x-n.x2,n.z-n.z2)+(n.dir<0?pi:0)
  n.p.visible=Math.abs(n.p.position.x-pos.x)<145&&Math.abs(n.p.position.z-pos.z)<145
  if(n.p.visible)n.npc.animate(false,gameT*6+n.x,6)
 }
 let busPos=npcBus.o.position,tx=traffic[stopNum][0]-busPos.x,tz=traffic[stopNum][1]-busPos.z
 let dist=Math.hypot(tx,tz)
 if(streets.shuttle.broken){}else if(dist<1)stopNum=(stopNum+1)%traffic.length
 else{
  npcBus.o.rotation.y=Math.atan2(-tx,-tz)
  const gapX=pos.x-busPos.x,gapZ=pos.z-busPos.z
  const ahead=(tx*gapX+tz*gapZ)/dist,side=Math.abs(tx*gapZ-tz*gapX)/dist
  if(ahead<=0||ahead>9||side>=r+3.6){
    busPos.x+=tx/dist*13*dt;busPos.z+=tz/dist*13*dt
    for(let w of npcBus.wheels)w.rotation.x-=dt*17
  }
 }
 if(exam.fighting){
   $('#way').hidden=true
 }else if(hunt){
   if(gas)startChase=true
   if(startChase){
    remaining-=dt
    if(Math.hypot(pos.x-trail.at(-1).x,pos.z-trail.at(-1).z)>.65)trail.push({x:pos.x,z:pos.z})
    let distance=(Math.min(32,24+gameT%5*.84+(30-remaining)*.18)+Math.min(8,Math.max(0,(trail.length-50)*.31)))*dt
    while(distance>.001&&trail.length){
     let pt=trail[0],h=hunter.position,dx=pt.x-h.x,dz=pt.z-h.z
     let gap=Math.hypot(dx,dz)
     if(gap<.01){trail.shift();continue}
     let step=Math.min(distance,gap)
     h.x+=dx/gap*step;h.z+=dz/gap*step;distance-=step
     hunter.rotation.y=Math.atan2(-dx,-dz)
     if(step>=gap-.001)trail.shift()
    }
    if(!trail.length)trail.push({x:pos.x,z:pos.z})
    chaseGap=pos.distanceTo(hunter.position)
    if(!invincible&&chaseGap<3.85){end('被巡逻员追上了','坚持了 '+(30-remaining).toFixed(1)+' 秒。试试在路口提前转向，避开树木和建筑。');return}
    if(remaining<=0){end('挑战成功','你完成了 30 秒的校园追逐挑战！');return}
   }
   $('#mission').textContent='保安追逐'
   $('#guideLine').textContent=startChase?'巡逻员距你 '+Math.round(chaseGap)+' m':'按前进出发，坚持 30 秒'
   $('#counter').textContent=Math.ceil(remaining)+' s'
   $('#way').hidden=true
 }else{
  if(race)lapUpdate(pos)
  else{
  let [x,z,name,hint]=target()
  let d=Math.hypot(x-pos.x,z-pos.z)
  if(d<9&&waypoint){
    guideOn(false);pace=0;waypoint=null;navQuest=-1
    tone(660,.16);note('已抵达 · '+name)
    ;[x,z,name,hint]=target()
  }else if(d<9){
    tone(560,.18);tone(820,.18,.12)
    note(name+'  ·  已打卡')
    if(quest===targets.length-1){complete();return}
    quest++
    if(assisted)nextPause=gameT+1.5
    ;[x,z,name,hint]=targets[quest]
  }
  navigate()
  $('#clockRide').textContent=fmt(rideTime)
  $('#mission').textContent='前往'+name
  $('#guideLine').textContent=nav.length?hint:mode===2?'道路狭窄，按 F 换乘':'向开阔处移动，重新规划路线'
  $('#counter').textContent=waypoint?'导航':(quest+1)+' / '+targets.length
  beacon.position.set(x,0,z);gem.rotation.y=gameT*2;gem.position.y=6.3+sin(gameT*3)*.63
  $('#way').hidden=false
  }


 }
 dashboard(max);contextUI()
 if(gameT>notice)$('#toast').classList.remove('on')
}
// Dither just the small area between the player and the camera, leaving shadows intact.
const playerEye={value:new V()},trunkFade={value:0}
for(const group of parts.filter(g=>['行道树与绿篱','街景与校园生活','小草坪','湖畔双檐亭'].includes(g.name))){
 for(const m of group.children){
  if(m.material!==painted)continue
  const mat=m.material=painted.clone()
  mat.onBeforeCompile=shader=>{
   shader.uniforms.eyePoint=playerEye
   shader.uniforms.fadeEnable=trunkFade
   shader.vertexShader='varying vec3 pointWorld;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npointWorld=(modelMatrix*vec4(transformed,1.)).xyz;')
   shader.fragmentShader='varying vec3 pointWorld; uniform vec3 eyePoint; uniform float fadeEnable;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
   #include <clipping_planes_fragment>
   if(fadeEnable>0.5&&pointWorld.y>1.){
    vec3 ray=cameraPosition-eyePoint;
    float along=dot(pointWorld-eyePoint,ray)/max(dot(ray,ray),.01);
    float r=length(pointWorld-eyePoint-along*ray);
    float threshold=mix(3.6,1.5,along);
    if(along>0.02&&along<1.03&&r<threshold*1.7){
     float f=smoothstep(threshold*.72,threshold*1.7,r);
     if(fract(dot(floor(gl_FragCoord.xy),vec2(.381966,.61803))+.13)>f)discard;
    }
   }`)
  }
 }
}
let boom=17
// Free look on foot, shoulder camera on a vehicle.
let drag=null,manualAim=false,ads=0,recoil=0,hitTime=0,stepPhase=0,strafeTilt=0,wasLocked=false,buttonDown=false
const fps=()=>view===3&&mode===1
const aiming=()=>fps()&&exam.armed&&(input.has('Aim')||input.has('KeyZ'))
const reticle=$('#reticle'),gunHint=$('#gunHint')
function ungrab(){
 drag=null;buttonDown=false;wasLocked=false
 if(document.pointerLockElement===surface)document.exitPointerLock()
 input.delete('MouseFire');input.delete('Aim')
}
function lookMove(x,y,factor=1){
 if(!fps()||frozen||!active||!(x||y))return
 const speed=.00255*factor*(1-.54*ads)
 manualAim=true
 yaw-=clamp(x,-480,480)*speed
 lift=clamp(lift+clamp(y,-480,480)*speed,-1.41,1.44)
 camYaw=yaw
 if(assisted)guideOn(false)
}
function firstCamera(dt){
 const p=player.position,foot=mode===1,look=foot?yaw:yaw+orbit
 const walk=foot&&!exam.altitude?Math.min(1,Math.hypot(pace,slip)/12):0
 ads+=((aiming()?1:0)-ads)*(1-Math.exp(-dt*17))
 recoil*=Math.exp(-dt*13)
 hitTime=Math.max(0,hitTime-dt)
 strafeTilt+=((foot?clamp(slip*.0016,-.022,.022):angle*.067)-strafeTilt)*(1-Math.exp(-dt*9))
 stepPhase+=dt*(6+walk*5)
 const sway=sin(stepPhase)*walk*(1-ads*.8)
 const bounce=sin(stepPhase*2)*walk*(1-ads*.86)
 const height=lake.swimming?1.51:mode===2?4.4:foot?4.37:4.71
 camYaw=look
 carCam.position.set(p.x-.13*sin(look),p.y+height+bounce*.048+kick*.082,p.z-.13*cos(look))
 if(exam.fighting&&!manualAim){
  const q=exam.target,d=Math.hypot(p.x-q.x,p.z-q.z)
  lift=Math.atan2(carCam.position.y-q.y,Math.max(.1,d))
 }
 carCam.rotation.set(-lift+recoil*.012,look,-strafeTilt,'YXZ')
 const fov=(innerWidth<650?85:75)-(foot?ads*32:0)+(burn?5:0)+(walk>.9?2:0)
 carCam.fov=dt?carCam.fov+(fov-carCam.fov)*(1-Math.exp(-dt*15)):fov
 carCam.updateProjectionMatrix();carCam.updateMatrixWorld()
 playerEye.value.copy(carCam.position)
 exam.firstPerson(foot,ads,bounce*.022,sway*.033,dt)
 reticle.hidden=!foot
 reticle.classList.toggle('hit',!!hitTime)
 reticle.classList.toggle('scope',ads>.87)
 reticle.style.setProperty('--gap',Math.round(7+walk*6+recoil*9-ads*4)+'px')
 gunHint.hidden=!foot||document.pointerLockElement===surface||manualAim||!useBtn.hidden||rooms.active
}
function shotRay(type,enemy,live){
 const from=carCam.position.clone(),d=carCam.getWorldDirection(new V())
 const range=[40,210,146,165][type]
 let end=from.clone().addScaledVector(d,range),aimed=false,ground=false
 if(live){
  const v=enemy.clone().sub(from),t=v.dot(d)
  const miss=Math.max(0,v.lengthSq()-t*t)
  if(t>=0&&t<=range&&miss<(type===0?8:6.45)**2){
   end.copy(from).addScaledVector(d,t);aimed=true
  }
 }
 if(d.y<0){
  const max=from.distanceTo(end)
  for(let t=Math.max(0,(from.y-(rooms.active?rooms.floor:0)-.15)/-d.y);t<=max+.7;t+=.64){
   const x=from.x+d.x*t,z=from.z+d.z*t
   const h=rooms.active?rooms.floor:environment.floor(x,z)
   if(from.y+d.y*t>h+.08)continue
   end.set(x,h+.07,z);ground=true;aimed=false;break
  }
 }
 const wall=hits.trace(from,end)
 if(wall)aimed=false
 return {from,hit:end,aimed,wall,ground:ground&&!wall,d}
}

function follow(dt){
 const first=view===3
 ui.classList.toggle('fps',fps());player.visible=!first
 if(lake.sailing){player.visible=false;exam.firstPerson(false);reticle.hidden=gunHint.hidden=true;lake.camera(view,orbit);camYaw=yaw;return}
 if(first){firstCamera(dt);return}
 exam.firstPerson(false);gunHint.hidden=reticle.hidden=true
 if(rooms.active){
  const p=player.position,a=yaw+orbit+(view===1?pi:0)
  carCam.position.set(p.x+sin(a)*8,rooms.floor+(view===2?9.5:6.8),p.z+cos(a)*8)
  rooms.cameraPos(carCam.position)
  carCam.lookAt(p.x,p.y+3.26,p.z);carCam.fov=68;carCam.updateProjectionMatrix();return
 }
 if(exam.fighting){
  const p=player.position,q=exam.target
  camYaw=yaw
  const d=innerWidth<650?25:16
  const offset=innerWidth<650?3:4.4
  carCam.position.set(p.x+sin(yaw)*d+cos(yaw)*offset,8.3+p.y+exam.shake,p.z+cos(yaw)*d-sin(yaw)*offset)
  const eye=p.clone().add(new V(0,3.4,0))
  if(collapse.contact(eye,carCam.position))carCam.position.lerp(eye,.135)
  carCam.lookAt(q.x,q.y-1.85,q.z)
  carCam.fov=58;carCam.updateProjectionMatrix();playerEye.value.copy(p).y+=3
  return
 }
 const focus=player.position
 let to=yaw+orbit-Math.atan2(slip,Math.max(12,pace))*.52+(view===1?pi:0)
 camYaw+=Math.atan2(sin(to-camYaw),cos(to-camYaw))*(1-Math.exp(-10*dt))
 const reveal=view===0?Math.min(1,(1-impactView)*5)*Math.min(1,impactView*2):0
 let d=(mode===2?24:mode===1?13.8:16.4)*(innerWidth<650?1.38:1)*(view===2?1.9:1)+reveal*4
 const height=mode===2?4.33:3.56,sx=sin(camYaw),sz=cos(camYaw)
 let allowed=d
 for(let step=1.2;step<d;step+=.65){
   if(solidAt(focus.x+sx*step,focus.z+sz*step,focus.y+height+step*(view===2?.68:lift),.5,.45,false)){allowed=Math.max(.8,step-.55);break}
 }
 boom=Math.min(allowed,dt?boom+(allowed-boom)*(1-Math.exp(-5.5*dt)):allowed)
 const elev=view===2?.68:lift
 let y=(mode===2?10.5:6.6)+boom*elev+Math.max(0,11-boom)*.77
 const intro=race&&view===0&&gateIndex===0?clamp(1-rideTime/1.7,0,1):0
 y+=intro*3.25+reveal*3.2+focus.y+Math.min(focus.y*.25,8)
 playerEye.value.set(focus.x,height+focus.y,focus.z)
 carCam.position.set(focus.x+sx*boom,Math.max(4.45,y+kick*.78),focus.z+sz*boom)
 carCam.lookAt(focus.x,height+focus.y-reveal*1.15+intro*(innerWidth<650?3.7:3.2),focus.z)
 carCam.fov+=((55+Math.min(7,Math.abs(pace)*.19)+(burn||boostTime?6:0))-carCam.fov)*(1-Math.exp(-dt*8));carCam.updateProjectionMatrix()
}
let lastMap=-1
function playFrame(now){
 if(!active)return
 let dt=clamp((now-last)/1000,0,.13);last=now
 if(flyover.active)flyover.frame(dt)
 else if(lobby.active)lobby.frame(dt)
 else if(!frozen){
  let total=dt
  do{const t=Math.min(1/40,total);update(t);total-=t}while(total>.0001&&!frozen)
  follow(dt);guidance();scenery();mixDrive()
  if(gameT-lastMap>.066||dt===0){radar();lastMap=gameT}
  renderer.render(scene,carCam)
 }
 requestAnimationFrame(playFrame)
}
function action(code){
 if(!active)return
 if(rooms.shop.active){rooms.shop.key(code);return}
 if(flyover.active){flyover.key(code);return}
 if(lobby.active&&code==='KeyO'){flyover.open();return}
 if(lobby.active){lobby.key(code);return}
 if(code==='KeyY'&&!exam.active){setArt(!realism.active);return}
 if(code==='KeyL'&&realism.active&&!frozen){note(realism.toggleTorch()?'手电已打开':'手电已关闭');return}
 if(!frozen&&rooms.asking&&['Digit1','Digit2'].includes(code)){rooms.grade(Number(code[5])-1);return}
 if(!frozen&&code==='KeyI'){usePlace();return}
 if(!frozen&&rooms.active){
  if(code==='KeyN'){rooms.nextLevel();return}
  if(code==='KeyF'){rooms.leave();return}
  if(['KeyG','KeyQ','KeyE','KeyJ','Space','KeyM','KeyX','KeyT'].includes(code)){note('按 I 互动，F 离开室内');return}
 }
 if(!frozen&&lake.sailing){
  if(code==='KeyF'){lake.use();return}
  if(!['KeyR','KeyC','KeyP','Escape','KeyH','KeyV','KeyM','KeyT'].includes(code))return
 }
 if(!frozen&&lake.swimming&&(code==='KeyF'&&!exam.fighting&&!exam.armed||code==='KeyG')){note('游到岸边再换乘，按 E 起飞');return}
 if(!fin&&(!frozen||exam.active)&&exam.key(code))return
 if(code==='KeyV'&&!fin){toggleInvincible();return}
 if(code==='Escape'||code==='KeyP'||code==='KeyM'){
   if(frozen)resume();else openSheet(code==='KeyM'?'map':'pause')
   return
 }
 if(frozen)return
 if(code==='KeyF')swap()
 if(code==='KeyG'&&!hunt&&!race)guideOn(!assisted)
 if(code==='KeyT'){reset(false,!race);return}
 if(code==='KeyC'){
   view=exam.fighting?(view===3?0:3):[3,2,0,1][view]
   orbit=0;lift=.12;manualAim=false;ads=recoil=0
   if(view!==3)ungrab()
   follow(0)
   note(['跟车视角','正面视角','高位视角','第一人称'][view])
 }
 if(code==='KeyR')reset(hunt,race)
 if(code==='KeyH'){tone(660,.19);tone(831,.16,.08)}
}
window.addEventListener('keydown',e=>{
 if(!active)return
 if(rooms.shop.active){
  if(e.code==='Tab'){
   const buttons=[...ui.querySelectorAll('#shopB1 button')]
   if(e.shiftKey&&e.target===buttons[0]){e.preventDefault();buttons.at(-1).focus()}
   else if(!e.shiftKey&&e.target===buttons.at(-1)){e.preventDefault();buttons[0].focus()}
  }else if(e.code!=='Enter'&&e.code!=='Space'){
   e.preventDefault();if(!e.repeat)rooms.shop.key(e.code)
  }else if(e.repeat)e.preventDefault()
  return
 }
 if(e.target.id==='spotQuery'){
  if(!e.isComposing&&(e.code==='Enter'||e.code==='Escape')){
   e.preventDefault()
   if(e.code==='Escape'&&e.target.value)atlasUI.open(selection)
   e.target.blur()
  }
  return
 }
 if(e.ctrlKey||e.metaKey||e.altKey)return
 if(flyover.active&&e.target.tagName==='SELECT'&&!['Escape','KeyH'].includes(e.code))return
 if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD','KeyM','KeyC','KeyF','KeyR','KeyH','KeyP','KeyV','Escape'].includes(e.code))e.preventDefault()
 if(lobby.active){
  if(['Enter','Space','ArrowLeft','ArrowRight','Digit1','Digit2','Digit3','Digit4'].includes(e.code))e.preventDefault()
  if(!e.repeat)action(e.code)
  return
 }
 if(!e.repeat){audioOn();action(e.code)}
 if(!frozen)input.add(e.code)
},true)
addEventListener('keyup',e=>input.delete(e.code))
addEventListener('blur',()=>{input.clear();if(active&&!frozen)openSheet()})
addEventListener('resize',()=>{
 adjust()
 if(active&&!$('#routePanel').hidden&&!$('#sheet').hidden)radar(true)
})
function pointerButton(e){
 if(!active||frozen||!fps()||e.pointerType==='touch')return
 if(e.buttons&2)input.add('Aim');else input.delete('Aim')
 if(e.buttons&1){
  if(!buttonDown&&exam.armed){firstCamera(0);action('KeyK')}
  buttonDown=true;input.add('MouseFire')
 }else{buttonDown=false;input.delete('MouseFire')}
}
function requestLook(){
 if(document.pointerLockElement||!surface.requestPointerLock)return
 try{surface.requestPointerLock()?.catch(()=>{})}catch{}
}
surface.addEventListener('contextmenu',e=>{if(active)e.preventDefault()})
document.addEventListener('pointerlockchange',()=>{
 if(document.pointerLockElement===surface){
  if(!active||!fps()||frozen){ungrab();return}
  wasLocked=true;drag=null
 }else if(wasLocked){
  wasLocked=false;input.clear();buttonDown=false
  if(active&&!frozen&&fps())openSheet()
 }
})
document.addEventListener('mousemove',e=>{
 if(document.pointerLockElement===surface)lookMove(e.movementX,e.movementY)
})
for(const ev of ['pointerdown','pointermove','pointerup','pointercancel','wheel']){
 surface.addEventListener(ev,e=>{
  if(!active)return
  e.stopImmediatePropagation()
  if(frozen||lobby.active)return
  if(ev==='wheel'){
   if(fps()&&exam.armed&&Math.abs(e.deltaY)>1)action('Digit'+(1+(exam.weapon+(e.deltaY>0?1:3))%4))
   return
  }
  if(ev==='pointerdown'){
   drag=e
   if(fps()&&e.pointerType==='mouse'){
    manualAim=true;requestLook()
   }else surface.setPointerCapture(e.pointerId)
  }
  if(ev==='pointermove'&&drag&&drag.pointerId===e.pointerId&&!document.pointerLockElement){
   const dx=e.clientX-drag.clientX,dy=e.clientY-drag.clientY
   if(fps())lookMove(dx,dy,e.pointerType==='touch'?2.34:1.38)
   else{orbit-=dx*.009;lift=clamp(lift+dy*.003,-.13,.9)}
   drag=e
  }
  if(ev==='pointerup'||ev==='pointercancel'){drag=null;orbit=0}
  if(ev!=='pointermove'||e.buttons||buttonDown||input.has('Aim'))pointerButton(e)
 },{capture:true})
}
window.addEventListener('pointerup',e=>{
 if(e.pointerType==='mouse'&&!e.buttons){buttonDown=false;input.delete('Aim');input.delete('MouseFire');drag=null}
})
for(let b of $$('[data-drive]')){
 b.onpointerdown=e=>{audioOn();e.preventDefault();b.setPointerCapture(e.pointerId);if(mode===1&&b.dataset.drive==='Space')action('Space');input.add(b.dataset.drive);b.classList.add('pressed')}
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>{input.delete(b.dataset.drive);b.classList.remove('pressed')}
}
$('[data-action]').onclick=()=>action('KeyF')
$('#autoBtn').onclick=()=>{audioOn();action('KeyG')}
$('#pauseBtn').onclick=()=>openSheet()
$('#invBtn').onclick=()=>action('KeyV')
$('#resume').onclick=resume
$('#returnMap').onclick=leave
$('#modeBtn').onclick=$('#selectMode').onclick=()=>openLobby()
$('#rmap').onclick=()=>openSheet('map')
$('#resetRide').onclick=restart
$('#camBtn').onclick=()=>action('KeyC')
function toggleSound(change){
 if(change){sound=!sound;$('#soundBtn').textContent=sound?'音效开':'音效关';audioOn();mixDrive();tone()}
 return sound
}
function switchDay(){$('#light').click();gradient()}
$('#soundBtn').onclick=()=>toggleSound(true)
$('#night').onclick=()=>{switchDay();resume()}
let usedFlight=false
const environment=createEnvironment({
 root,camera:carCam,decals:[padMat,arrowMat],ground:parts.find(p=>p.name==='地形沙盘'),outer:district.land,backdrop:farBase,wet,
 obstruct:(x,z)=>collide(x,z,.3,bins.get(keyAt(x,z))||noObstacles),
 impulse(x,z){
  for(const b of props){
   const q=b.o.position,d=Math.hypot(q.x-x,q.z-z)
   if(d>18)continue
   const force=(18-d)*(b.heavy?1.36:2.34)
   b.vx+=(q.x-x)*force/(d||1);b.vz+=(q.z-z)*force/(d||1);b.vy=force*.62
   b.spin=force*.45;b.reset=gameT+12
  }
  for(const a of [...trunks,...flowerTrees]){
   const d=Math.hypot(a.x-x,a.z-z)
   if(d<11&&!a.fallen)knock(a,(a.x-x)/(d||1),(a.z-z)/(d||1),21,true)
  }
 }
})
const collapse=createCollapse({
 root,walls,camera:carCam,touches,intact,note,tone,floor:environment.floor,clip:environment.clip,
 near:(x,z)=>bins.get(keyAt(x,z))||noObstacles,
 changed(b){grids.length=0;navMode=-1;navQuest=-1;navTime=0;if(b)wanted.damage(b.special?'gate':'building')}
})
const streets=createTraffic({root,mk,B,S,piece,beam3,bakeRigid,shadowOf,player,crowd,knock,tone,npcBus,clock:()=>gameT,physics:collapse.physics,
 drive(){if(!invincible){kick=.61;pace*=-.24;slip*=.28}}
})
const lake=createLake({root,mk,B,S,piece,beam3,bakeRigid,tag,player,human,wet,input,clock:()=>gameT,note,tone,ui,cam:carCam,bridge:district.bridge,
 dry(){if($('#toast').textContent.startsWith('游泳')){$('#toast').classList.remove('on');notice=0}},
 board(a){
  ungrab();exam.reset();guideOn(false);changeRide(1);view=orbit=pace=slip=0;yaw=camYaw=a;input.clear()
 },
 ashore(a){yaw=camYaw=a;view=0;pace=slip=0;navQuest=-1;input.clear();ungrab()}
})
dockState=lake.pier
let extraBattery=0
human.cuts=[mk(human.head),mk(human.head),mk(human.head)]
for(let i=-3;i<=3;i++)S(human.cuts[1],0x764525,i*.277,.94-.039*i*i,-.27,.348,.55,.836).rotation.z=-.45
S(human.cuts[2],0x3a2b2c,0,.61,1.19,.68,.63,.61)
S(human.cuts[2],0xbf4336,0,.27,1.36,.53,.23,.49)
S(human.cuts[2],0x3a2b2c,0,-.31,1.48,.43,.91,.39).rotation.x=-.14
for(const cut of human.cuts){bakeRigid(cut);cut.visible=false}
function visitor(i){
 const p=mk(root),npc=person(p)
 p.scale.setScalar(.79+.038*(i%4));p.visible=false
 const c=[0xc46b47,0x465983,0x754561,0x458272,0x6c89a6,0xd6be84][i%6]
 p.traverse(o=>{
  if(o.geometry===round)o.geometry=geom('crowdSkin',()=>new T.SphereGeometry(1,9,7))
  if(o.material?.color?.getHex()===0x185b57)o.material=paint(c)
 })
 shadowOf(p,4,4);bakeRigid(p)
 return {p,npc,service:true}
}
const rooms=createVenues({root,player,mk,B,S,beam3,piece,tag,bakeRigid,clock:()=>gameT,walls,solidAt,stairY,wet,ui,tone,note,visitor,
 enter(){
  ungrab();guideOn(false);exam.reset();changeRide(1);pace=slip=yaw=camYaw=orbit=0;view=3;lift=.04;input.clear();manualAim=false
 },
 exit(a,b,q,count){
  if(b){for(let i=0;i<count;i++)collapse.damage(b,q);return}
  ungrab();exam.reset();yaw=camYaw=a;view=0;pace=slip=0;lift=.12;input.clear();navQuest=-1
 },
 shopPause(){ungrab();input.clear();frozen=true;mixDrive()},shopResume:resume,
 haircut(i,preview){
  if(human.dragon){if(preview)note('奶龙没有头发，理发师帮它擦干净了脑袋');return}
  human.cut=i;human.animate(false,0,0)
  if(preview){view=0;orbit=-1.13;manualAim=false;follow(0)}
 },
 evening:switchDay,upgrade(seconds=120){extraBattery=Math.max(gameT,extraBattery)+seconds;energy=1;tired=false}
})
crowd.push(...rooms.visitors)
// Use the real porch, including any rotated wing and off-centre entrances.
// A map arrival should be close enough to interact without a second search.
const entranceAlias={
 '南区公寓':'南宿舍 2 栋','北区公寓':'北宿舍 2 栋','经管学院':'医药经济管理学院',
 '信息工程学院':'医药信息工程学院','人文与国际教育':'人文与国际教育交流学院',
 '公共教学楼 A':'公共教学楼 A 区','公共教学楼 B':'公共教学楼 B 区'
}
for(const point of destinations){
 const name=entranceAlias[point[2]]||point[2]
 const distance=d=>Math.hypot(point[0]-d.x,point[1]-d.z)
 const d=rooms.doors.filter(v=>v.name===name).sort((a,b)=>distance(a)-distance(b))[0]
 if(!d)continue
 for(const t of d.stairs&&!d.atFoot?[9.66,9.57,9.48]:[6.8,5.4,4,2.6,1.24,0]){
  const x=d.x+t*d.nx,z=d.z+t*d.nz
  if(blocked(x,z,1.5,1)||rooms.doors.some(q=>q!==d&&Math.hypot(q.x-x,q.z-z)<t+1))continue
  point[0]=x;point[1]=z;point[4]=Math.atan2(d.nx,d.nz);point.door=d
  break
 }
}
for(let b of props){b.kind='road';b.name=b.heavy?'水马':'路锥'}
for(let a of pads)a.kind='pad'
const hits=createHits({root,player,crowd,props,pads,vehicles:streets,collapse,environment,knock,wet,clock:()=>gameT,note,tone,
 hit(){hitTime=.155},rooms,extras:()=>[lake.ship,lake.dock,...wanted.active],
 changed(a){navQuest=-1;wanted.damage(a.kind==='bus'?'car':a.kind);if(a.kind==='car'){grids.length=0;navMode=-1}}
})
const useBtn=document.createElement('button')
ui.append(useBtn);useBtn.id='interact';useBtn.hidden=true
useBtn.onclick=()=>action('KeyI')
function usePlace(){
 if(race||hunt||exam.fighting)return
 if(lake.prompt()&&!rooms.active)lake.use()
 else if(rooms.active||rooms.near)rooms.use()
 else note('靠近绿色门牌或游船码头互动')
}
const benefits=document.createElement('div')
benefits.id='benefits';benefits.hidden=true
function contextUI(){
 const effects=rooms.benefits
 if(extraBattery>gameT)effects.push('省电 '+Math.ceil(extraBattery-gameT)+'s')
 const info=effects.join('　·　')
 if(benefits.textContent!==info)benefits.textContent=info
 benefits.hidden=!info||exam.fighting
 const t=lake.sailing?'离船':rooms.active?rooms.prompt():race||hunt||exam.fighting||exam.altitude?'':lake.prompt()||rooms.prompt()
 useBtn.hidden=!t
 if(t&&useBtn.dataset.label!==t){
  useBtn.dataset.label=t;useBtn.textContent=t
  const key=document.createElement('kbd');key.textContent='I';useBtn.append(key)
 }
 if(rooms.active||lake.sailing){
  $('#way').hidden=true
  $('#mission').textContent=rooms.active?rooms.heading:'少荃湖游船'
  $('#guideLine').textContent=rooms.active?(rooms.store?'两侧店铺 · 中央超市　I 选购　F 离开':rooms.multi?'N 换层　·　I 互动　·　F 离开':'靠近柜台互动　·　F 离开'):'W S 航行　·　A D 转舵'
  $('#counter').textContent=rooms.active?rooms.coins+' 币':'06'
  $('#clockRide').textContent=rooms.active?'印章 '+rooms.stamp:lake.lift>.01?'升降桥':'巡航'
 }
 if(rooms.active)$('#vehicle').textContent='室内'
 else if(lake.swimming)$('#vehicle').textContent='游泳'
 else if(lake.sailing)$('#vehicle').textContent='观光邮轮'
 if(gameT>notice)$('#toast').classList.remove('on')
}
function enterWorldTick(dt){
 const sailing=lake.sailing,indoor=rooms.active
 if(!indoor&&!sailing)return false
 const down=k=>Number(input.has(k))
 if(indoor){
  const f=down('KeyW')+down('ArrowUp')-down('KeyS')-down('ArrowDown')
  const s=down('KeyD')-down('KeyA')
  const turn=down('ArrowLeft')-down('ArrowRight')
  yaw+=(turn+(fps()?0:-s))*dt*2
  pace+=(f*(down('ShiftLeft')?11:7)-pace)*Math.min(1,dt*14)
  slip+=((fps()?s*7:0)-slip)*Math.min(1,dt*14)
  const p=player.position,dx=dt*(slip*cos(yaw)-pace*sin(yaw)),dz=dt*(-pace*cos(yaw)-slip*sin(yaw))
  if(rooms.free(p.x+dx,p.z))p.x+=dx
  if(rooms.free(p.x,p.z+dz))p.z+=dz
  runT+=Math.hypot(pace,slip)*dt*1.2
  human.animate(false,runT,Math.hypot(pace,slip));rooms.animate();exam.step(dt,gameT,yaw)
 }else{
  human.o.visible=false
  lake.step(dt,false,false,pace,false);yaw=lake.angle;pace=lake.speed
 }
 player.rotation.set(0,yaw,0)
 dashboard(sailing?37:11);contextUI()
 return true
}
const exam=createExam({ui,root,player,human,mk,B,S,piece,beam3,bakeRigid,tag,shadowOf,inkG,creamG,input,tone,note,commands:{
 fps,shotRay,assist:(from,dir,w)=>wanted.assist(from,dir,w),freeAim:()=>fps()&&manualAim,
 fired(i){recoil=Math.min(1.6,recoil+[.32,.54,1.22,.43][i]*(1-ads*.51))},
 hit(){hitTime=.155},
 contact:(a,b)=>rooms.active?rooms.wallTrace(a,b):collapse.contact(a,b),trace:hits.trace,impact:hits.impact,
 inside:()=>rooms.active,reduce:rooms.reduce,
 ignite:p=>{if(!rooms.active)environment.ignite(p)},explode:p=>{if(!rooms.active)environment.explode(p)},
 floor:(x,z)=>rooms.active?rooms.floor:environment.floor(x,z),burning:environment.burning,
 camera:carCam,walk:()=>mode===1,yaw:()=>yaw,invincible:()=>invincible,
 pause(){ungrab();frozen=true;input.clear();mixDrive()},resume,
 action(code){audioOn();action(code)},
 dismount(){
  if(hunt||race)reset()
  guideOn(false);changeRide(1);pace=0
 },
 manual(){if(assisted)guideOn(false)},
 arena(){
  wanted.reset()
  const p=player.position.clone(),dir=yaw,first=view===3,wasFlying=exam.flight
  if(first)ungrab()
  if(hunt||race)reset()
  else{exam.reset();input.clear();guideOn(false);pace=0;manualAim=false}
  changeRide(1);beacon.visible=false;player.position.copy(p);yaw=camYaw=dir
  if(wasFlying||wet(p.x,p.z))exam.hover(Math.max(p.y,.8))
  if(first)view=3
  resume()
 },
 spawn(q){
  const p=player.position
  for(const r of [31,25,17,40])for(let i=0;i<24;i++){
   const a=yaw+(i%2?1:-1)*Math.ceil(i/2)*pi/12,x=p.x-r*sin(a),z=p.z-r*cos(a)
   if(outside(x,z,3)||collide(x,z,4))continue
   let ok=true
   for(let k=1;k<8;k++)if(collide(p.x+(x-p.x)*k/8,p.z+(z-p.z)*k/8,1.2)){ok=false;break}
   if(ok){q.set(x,0,z);yaw=camYaw=a;return}
  }
  q.set(p.x-21*sin(yaw),0,p.z-21*cos(yaw))
 },
 pursue(q,x,z,dt){
  q.x=clamp(x,-567,667);q.z=clamp(z,-617,617)
  let height=environment.floor(x,z)
  for(const b of vicinity(x,z))if(intact(b)&&!b.tree&&touches(b,x,z,12))height=Math.max(height,b.top||b.height||0)
  q.y+=(height-q.y)*Math.min(1,dt*(height>q.y?12:3.5))
 },
 exit(){
  const p=player.position.clone(),wasFlying=exam.flight
  ungrab();exam.reset();player.position.copy(p);beacon.visible=true
  changeRide(1);pace=0;manualAim=false;navQuest=-1
  if(wasFlying||wet(p.x,p.z))exam.hover(Math.max(.8,p.y))
  resume()
 },
 roofAt,solidAt,canLand:(x,z,y)=>!solidAt(x,z,y)
}})
const wanted=createWanted({
 root,ui,player,camera:carCam,mk,B,S,beam3,piece,bakeRigid,note,tone,clock:()=>gameT,
 invincible:()=>invincible,quiet:()=>race||hunt||exam.fighting,indoor:()=>rooms.active||lake.sailing,
 solid:solidAt,roof:roofAt,contact:collapse.contact,reduce:rooms.reduce,sparks:hits.bits,award:rooms.award,
 defeat(){end('被追缉灵拦下了','停止破坏或击败追缉灵可以降低通缉等级。按 1–4 选择装备，K 攻击。')}
})
ui.append(benefits)
const lobby=createLobby({ui,carCam,scenery,leave,
 sound:toggleSound,light:switchDay,
 prepare(i){
  launchMode(i,true)
  for(const a of arrows)a.visible=false
  if(i===3){
   for(let j=0;j<89;j++)exam.step(1/60,j/60,yaw)
   player.rotation.y=yaw
  }
  frozen=true;input.clear();mixDrive()
  playerEye.value.set(0,-1000,0);trunkFade.value=0
 },
 choose(i){
  audioOn();launchMode(i,false);trunkFade.value=1
  carCam.fov=55;update(0);follow(0);guidance();scenery();radar()
  renderer.render(scene,carCam)
 }
})
function launchMode(index,preview){
 reset(index===2,index===1)
 $('#sheet').hidden=true
 player.visible=true;player.rotation.set(0,yaw,0)
 if(index===3){
  player.position.set(311,0,-196)
  exam.key('Digit2');exam.key('KeyQ')
 }
 if(!preview)resume()
}
function openLobby(i=exam.fighting?3:race?1:hunt?2:0){
 $('#sheet').hidden=true;$('#toast').classList.remove('on')
 lobby.open(i)
}
function restart(){
 if(exam.fighting)launchMode(3,false)
 else{reset(hunt,race);resume()}
}
const realism=createRealism({
 ui,root,camera:carCam,clock:sceneClock,eye:playerEye,terrain,district,cloudsDrift,mk,B,S,beam3,piece,bakeRigid,
 characters:[human,watchman,...crowd.concat(rooms.hosts).map(c=>c.npc)],vehicles:[scooter.o,police.o,bus.o,npcBus.o,...streets.cars.map(c=>c.o),lake.boat,lake.pier],clip:environment.clip
})
let artBusy=false
function styleLabels(on){
 for(const id of ['#artStyle','#pauseArt']){
  $(id).setAttribute('aria-pressed',String(on))
  $(id+' span').textContent=on?'写实画风':'经典画风'
 }
 $('#artNote').textContent=on?'写实材质 · 黄昏有雨，L 开关手电':'经典色彩 · 点击切换至写实画风'
}
async function setArt(on,save=true){
 if(artBusy||!active)return
 artBusy=true
 const pending=$('#artLoad')
 pending.hidden=false
 try{
  if(on)await realism.preload()
  if(!active)return
  realism.set(on);styleLabels(on);gradient()
  if(save)realism.store(on)
  if(flyover.active)flyover.frame(0)
  else if(lobby.active)lobby.frame(0)
  else{scenery();renderer.render(scene,carCam)}
 }catch(err){
  console.error(err);realism.set(false);gradient();styleLabels(false)
  $('#artNote').textContent='材质加载失败，请重新打开游戏。'
 }finally{pending.hidden=true;artBusy=false}
}
$('#artStyle').onclick=$('#pauseArt').onclick=()=>setArt(!realism.active)
const flyover=createFlyover({ui,cam:carCam,lobby,scenery,light:switchDay,
 preflight(){
  lobby.key('Digit1')
  player.visible=beacon.visible=groundContact.visible=false
  rooms.updateOutside(false)
  for(const a of arrows)a.visible=false
 },
 restore(){groundContact.visible=true;openLobby(0)},
 land(name){
  groundContact.visible=true
  lobby.key('Enter')
  showChoice(destinations.find(v=>v[2]===name))
  startExplore(true);update(0);follow(0);guidance();scenery();radar();renderer.render(scene,carCam)
 }
})
rideButton.onclick=enter
reset()
if(location.hash==='#ride'||document.body.hasAttribute('data-play'))enter()
})()
