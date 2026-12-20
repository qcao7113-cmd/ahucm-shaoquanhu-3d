// Live camera tour. Every view uses the current scene, materials, light and renderer.
// Ground stops are existing map destinations so they receive the same collision checks.
function createFlyover({ui,cam,lobby,scenery,light,restore,land,preflight}){
 const views=[
  ['南门广场','南门与校园中轴',[1,31,472],[0,16,365],51],
  ['图书馆','图书馆 · 南立面',[0,17,183],[0,27,48],48],
  ['针灸推拿学院','至精楼 · 东南教学组团',[89,65,27],[178,14,101],41],
  ['针灸推拿学院','针灸推拿学院',[155,6,105],[189,10,141],56],
  ['中医学院','中医学院 · 围合内院',[32,80,261],[120,12,199],54],
  ['南食堂','南食堂 · 岐黄社区',[234,44,170],[281,10,101],55],
  ['南区公寓','南区学生公寓',[240,68,290],[365,22,136],51],
  ['大草坪','大草坪 · 环形步道',[329,116,421],[285,4,316],51],
  ['田径场','田径场 · 西看台',[422,107,-119],[294,6,-194],52],
  ['护理学院','惟是楼 · 护理学院',[139,8.1,-91],[151,10.6,-121],58],
  ['信息工程学院','惟是楼 · 医药信息工程学院',[185,12,28],[196,14,-20],58],
  ['北食堂','北食堂 · 广场台阶与地超',[132,21.4,-149.5],[145,10,-184],55],
  ['北区公寓','北区公寓 · 太极花园',[-9,90,-91],[-123,19,-251],55],
  ['药学院','惟新楼 · 药学院',[-92,74,-14],[-204,13,-95],56],
  ['公共教学楼 A','至诚楼 · 公共教学区',[-48,123,189],[-203,6,114],54],
  ['公共教学楼 B','至诚楼 · 南立面',[-268,13,343],[-175,12,277],44],
  ['小草坪','小草坪 · 南门西侧',[-245,41,420],[-175,3,343],47],
  ['游船码头','少荃湖 · 观光邮轮',[590,31,220],[545,6,181],52],
  ['南门广场','少荃湖校区全景',[-67,505,584],[31,5,100],62],
  ['华佗像','华佗大道 · 华佗像',[-8,9.7,252],[0,11.8,222],45],
  ['湖畔双檐亭','湖畔双檐亭',[96,13,47],[136,8,13],48],
  ['药园','药园与学生公寓',[-43,48,-86],[0,4,-130],60],
  ['太极花园','太极花园',[-112,63,-233],[-88,1,-263],63],
  ['校医院','总务处 · 校医院',[113,20,-266],[139,9,-312],54],
  ['大学生活动中心','大学生活动中心',[138,43.8,446],[116,13.1,351],47],
  ['中草药种植基地','中草药种植基地 · 东侧环路',[459,43,-66],[416,1,-154],50],
  ['一鉴塘','一鉴塘 · 文化石与木栈道',[93,5.92,90],[99,4.13,74],44],
  ['中西医结合学院','至精楼 · 西端凹廊',[119,14.6,66],[171,14,67],49],
  ['中西医结合学院','中西医结合学院 · 生命科学学院',[187.1,5.65,119.98],[191.9,5.21,106],72],
  ['体育健康学院','体育健康学院 · 东侧门廊',[257,8.8,120],[235,8,114.8],55],
  ['研究生院','研究生院 · 东南翼',[235,16,196],[210,9,168],54],
  ['经管学院','医药经济管理学院',[142,10,-31],[145,11,-57],60],
  ['马克思主义学院','马克思主义学院',[263,15,-80],[213,12,-88],49],
  ['人文与国际教育','人文与国际教育交流学院',[-221,12,14],[-241,11,-26],58],
  ['人体科学馆','人体科学馆',[-283,9,305],[-272,8,273],48],
  ['药学院','惟新楼 · 药学院南翼',[-184,8,-29],[-181,11,-64],56],
  ['大学生活动中心','大学生活动中心 · 西入口',[14,16.5,323],[71,11,342],49],
  ['地下超市','北食堂 · 地超入口',[134.8,5.1,-157],[127,3.8,-178],45],
  ['南门广场','南门 · 龙子湖路全景',[-6,48,474],[0,18,334],61]
 ]
 const btn=document.createElement('button')
 btn.id='seeCampus';btn.textContent='校园航拍';btn.title='航拍游览 · O'
 document.querySelector('#launch').after(btn)
 ui.insertAdjacentHTML('beforeend',`<div id="flyover" hidden>
   <div class="tourTop"><div><small>安徽中医药大学　/　少荃湖校区</small><strong></strong></div>
   <div><button id="tourLight">黄昏</button><button id="photoHide" title="隐藏界面 · H">净屏</button><button id="tourOut">返回</button></div></div>
   <div class="tourBottom"><div><button id="tourPrev" aria-label="上一个机位">‹</button>
    <select id="tourSelect" aria-label="选择航拍机位"></select><button id="tourNext" aria-label="下一个机位">›</button></div>
    <div><button id="tourAuto">自动巡游</button><button id="tourLand">在这里游玩　↗</button></div></div>
   <div class="tourTip">拖动环视　·　滚轮调焦　·　← → 切换机位　·　H 净屏</div>
  </div>`)
 const wrap=$('#flyover'),select=$('#tourSelect')
 for(const [i,v] of views.entries())select.add(new Option(String(i+1).padStart(2,'0')+'　'+v[1],i))
 let n=0,age=0,spin=0,pitch=0,zoom=1,auto=false,drag=null
 const fingers=new Map()
 function cut(i){
  n=(i+views.length)%views.length;age=spin=pitch=0;zoom=1
  select.value=n;$('#flyover strong').textContent=views[n][1]
  $('#tourLight').textContent=document.body.classList.contains('evening')?'日照':'黄昏'
  frame(0)
 }
 function frame(dt){
  if(wrap.hidden)return
  age+=dt
  if(auto&&age>=7.6){cut(n+1);return}
  const [,name,camPos,target,fov]=views[n]
  const [x,y,z]=camPos,[u,h,v]=target,dx=x-u,dz=z-v
  const r=Math.hypot(dx,dz),l=Math.hypot(r,y-h)
  const az=Math.atan2(dx,dz)+spin+(auto?sin(age*.24)*.139:0)
  const el=clamp(Math.atan2(y-h,r)+pitch,Math.asin(clamp((1.9-h)/(l*.97),-.75,.75)),1.548)
  const d=l*(auto?1.06-.088*Math.sin(age*.27):1)
  cam.position.set(u+sin(az)*d*cos(el),Math.max(1.9,h+sin(el)*d),v+cos(az)*d*cos(el))
  cam.lookAt(u,h,v)
  cam.fov=clamp(fov*zoom*(innerWidth<innerHeight?1.42:1),18,96)
  const near=cam.near
  cam.near=Math.max(near,Math.min(12,cam.position.y*.03))
  cam.updateProjectionMatrix()
  scenery()
  const fog=scene.fog,density=fog?.density
  if(density)fog.density=Math.min(density,.49/Math.max(215,d))
  renderer.render(scene,cam)
  cam.near=near;cam.updateProjectionMatrix()
  if(density)fog.density=density
 }
 function changeAuto(on=!auto){auto=on;age=0;$('#tourAuto').textContent=auto?'暂停巡游':'自动巡游'}
 function open(i=0){
  if(!lobby.active)return
  preflight()
  wrap.hidden=false;ui.classList.add('touring')
  $('#lobby').inert=true
  wrap.classList.remove('clean');changeAuto(false);cut(i)
 }
 function close(go=false){
  wrap.hidden=true;ui.classList.remove('touring');drag=null;fingers.clear()
  $('#lobby').inert=false
  if(go)land(views[n][0])
  else restore()
 }
 function key(k){
  if(k==='Escape'||k==='KeyO')close()
  else if(k==='KeyH')wrap.classList.toggle('clean')
  else if(k==='Enter')close(true)
  else if(k==='Space')changeAuto()
  else if(k==='ArrowLeft'||k==='KeyA')cut(n-1)
  else if(k==='ArrowRight'||k==='KeyD')cut(n+1)
 }
 select.onchange=()=>{changeAuto(false);cut(+select.value);select.blur()}
 $('#tourPrev').onclick=()=>cut(n-1);$('#tourNext').onclick=()=>cut(n+1)
 $('#photoHide').onclick=()=>key('KeyH')
 $('#tourOut').onclick=()=>close()
 $('#tourLand').onclick=()=>close(true)
 $('#tourLight').onclick=()=>{light();$('#tourLight').textContent=document.body.classList.contains('evening')?'日照':'黄昏';frame(0)}
 $('#tourAuto').onclick=()=>changeAuto()
 function anchor(tap=false){
  const [a,b]=fingers.values()
  drag=a?{x:a.x,y:a.y,s:spin,p:pitch,z:zoom,tap,d:b&&Math.hypot(b.x-a.x,b.y-a.y)}:null
 }
 wrap.onpointerdown=e=>{
  if(e.target!==wrap||fingers.size===2)return
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});anchor(fingers.size===1)
  wrap.setPointerCapture(e.pointerId)
 }
 wrap.onpointermove=e=>{
  if(!drag||!fingers.has(e.pointerId))return
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(auto)changeAuto(false)
  if(fingers.size===2){
   const [a,b]=fingers.values()
   zoom=clamp(drag.z*drag.d/Math.max(1,Math.hypot(b.x-a.x,b.y-a.y)),.3,1.64);return
  }
  spin=drag.s+(drag.x-e.clientX)*.005
  pitch=clamp(drag.p+(e.clientY-drag.y)*.004,-.75,1.32)
 }
 wrap.onlostpointercapture=wrap.onpointercancel=wrap.onpointerup=e=>{
  if(!fingers.delete(e.pointerId))return
  if(drag?.tap&&e.type==='pointerup'&&Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<6)wrap.classList.remove('clean')
  anchor()
 }
 wrap.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(e.deltaY*.001),.3,1.64)}
 btn.onclick=()=>open()
 return {open,key,frame,close,views,cut,get active(){return !wrap.hidden}}
}
