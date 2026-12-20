const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s)
const icons={
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 4 2.83Q12 12 12 14M12 17v.1',
 expand:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
 home:'M3 8l9-5 9 5v9l-9 5-9-5zM3 8l9 5 9-5M12 13v9',
 building:'M2 21h20M4 21V6l10-3v18m0-12h6v12M8 9h2m-2 4h2m-2 4h2m7-4h.1m-.1 4h.1',
 route:'M5 14a3 3 0 1 0 0 6 3 3 0 0 0 0-6M8 17h8a4 4 0 0 0 0-8h-4M9 6l4 3-4 3M5 4v4',
 label:'M12 22S4 14.6 4 9a8 8 0 1 1 16 0c0 5.6-8 13-8 13Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.6 1.6M19 5l-1.6 1.6M5 19l1.6-1.6M19 19l-1.6-1.6',
 sunset:'M2 18h20M5 21h14M6 15a6 6 0 0 1 12 0M12 3v3M3 7l2 2m16-2-2 2',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 plus:'M12 5v14M5 12h14',minus:'M5 12h14',x:'M6 6l12 12M6 18 18 6',
 search:'M17 10a7 7 0 1 0-14 0 7 7 0 1 0 14 0M15 15l6 6',
 prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',
 mouse:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0zM12 6v4'
}
const icon=k=>'<svg class="icon" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/>'+(k==='label'?'<circle cx="12" cy="9" r="3"/>':'')+'</svg>'
$$('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))
const surface=renderer.domElement, info=$('article'), aside=$('aside'), dialog=$('dialog')
const clamp=T.MathUtils.clamp
let pose,flight,dirty=true,selected=null,showPins=true,isHome=true,isPlan=false
let timer=null,idx=-1,playing=false
const route=['南门','小草坪','华佗像','图书馆','一鉴塘','湖畔双檐亭','公共教学楼 A 区','药园','太极花园','北食堂','东侧田径场','中草药种植基地','南食堂','大草坪','大学生活动中心'].map(n=>items.find(i=>i.name===n))
const entries=['图书馆','南门','小草坪','田径场','大草坪','公共教学楼','北区宿舍','南区宿舍','华佗像','湖畔双檐亭','药园','中医学院','大学生活动中心','北食堂','南食堂','药学院']
const pins=items.filter(i=>i.short).sort((a,b)=>entries.indexOf(a.short)-entries.indexOf(b.short))
for(let t of pins){
 let b=document.createElement('button')
 b.innerHTML=t.short+'<i></i>';b.className='pin';b.onclick=()=>focusOn(t)
 $('#pins').append(b);t.pin=b
}

function homePose(plan=false){
 const r=camera.aspect
 if(plan)return {x:50,y:0,z:0,a:0,e:pi/2-.0001,d:Math.max(2160,1850/r)}
 return {x:50,y:0,z:r<1.1?46:94,a:r<1.1?.105:.34,e:r<1.1?.91:.645,d:Math.max(1640,(r<1.1?2030:2250)/r)}
}
function moveTo(p,ms=1150){
 let delta=p.a-pose.a
 p.a=pose.a+Math.atan2(sin(delta),cos(delta))
 flight={start:performance.now(),duration:matchMedia('(prefers-reduced-motion: reduce)').matches?1:ms,from:{...pose},to:p}
 dirty=true
}
function drawPins(){
 let used=[],small=innerWidth<710
 const cap=pose.d<1100?13:small?5:9
 for(let item of pins){
   let b=item.pin,pt=new V(item.x,item.h,item.z).project(camera)
   let x=Math.round((pt.x+1)*innerWidth/2),y=Math.round((1-pt.y)*innerHeight/2)-16
   let w=item.short.length*(small?11:13)+37
   let on=showPins&&used.length<cap&&pt.z<1&&pt.z>0&&x>w/2+8&&x<innerWidth-w/2-8&&y>100&&y<innerHeight-101
   if(selected&&pose.d<850)on=false
   if(on&&used.some(a=>Math.abs(x-a.x)<(w+a.w)/2+18&&Math.abs(y-a.y)<58))on=false
   b.hidden=!on
   if(!on)continue
   used.push({x,y,w})
   b.classList.toggle('focus',item===selected||(!selected&&item.name==='图书馆'))
   b.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-100%)'
 }
}
function render(){
 const {x,y,z,a,e,d}=pose
 camera.near=Math.max(.45,d/27);camera.far=Math.max(3100,d+1800);camera.updateProjectionMatrix()
 camera.position.set(x+d*cos(e)*sin(a),y+d*sin(e),z+d*cos(e)*cos(a));camera.lookAt(x,y,z)
 renderer.render(scene,camera);drawPins()
 $('#north svg').style.transform='rotate('+a+'rad)'
 dirty=false
}
function frame(now){
 if(document.body.classList.contains('playing')){requestAnimationFrame(frame);return}
 if(flight){
  const {start,duration,from,to}=flight
  const u=clamp((now-start)/duration,0,1),t=u*u*(3-2*u)
  for(let key in from)pose[key]=from[key]+(to[key]-from[key])*t
  pose.d+=sin(pi*t)*Math.min(280,Math.hypot(to.x-from.x,to.z-from.z)*.56)
  if(u>=1)flight=null
  dirty=true
 }
 if(dirty)render()
 requestAnimationFrame(frame)
}
function resize(){
 if(document.body.classList.contains('playing'))return
 camera.aspect=innerWidth/innerHeight
 renderer.setPixelRatio(Math.min(devicePixelRatio,2,2300/innerWidth))
 renderer.setSize(innerWidth,innerHeight)
 if(isHome||isPlan){flight=null;pose=homePose(isPlan)}
 else if(selected){flight=null;pose=targetPose(selected)}
 dirty=true
}
addEventListener('resize',resize)
function refresh(){
 for(const [name,active] of Object.entries({home:isHome&&aside.hidden,places:!aside.hidden,tour:idx>=0,top:isPlan}))
 $('#'+name).classList.toggle('active',active)
 $('#player').hidden=idx<0
 $('#player span').textContent=(idx+1)+' / '+route.length
 $('#pause').textContent=playing?'暂停':'继续'
}
function stop(){clearTimeout(timer);playing=false;idx=-1;refresh()}
function schedule(){
 clearTimeout(timer)
 if(playing)timer=setTimeout(()=>idx===route.length-1?goHome():step(1),6400)
 refresh()
}
function pause(){playing=false;schedule()}
function step(n){idx=(idx+n+route.length)%route.length;focusOn(route[idx],true);schedule()}
function goHome(plan=false){
 selected=null;aside.hidden=info.hidden=true
 isPlan=plan;isHome=!plan;document.body.classList.remove('detail');stop()
 moveTo(homePose(plan))
}
function targetPose(t){
 let d=t.span*Math.max(1.55,2.33/camera.aspect)
 return {x:t.x,y:t.h*.42-(innerWidth<710?d*.05:0),z:t.z,d,a:t.az,e:t.el}
}
function focusOn(t,touring=false){
 if(!touring)stop()
 selected=t;isHome=isPlan=false;aside.hidden=true;info.hidden=false;document.body.classList.add('detail')
 $('article h2').textContent=t.name;$('article p').textContent=t.note;$('article small').textContent=t.category
 moveTo(targetPose(t),touring?1950:1200)
 refresh()
}
$('#home').onclick=()=>goHome()
$('#top').onclick=()=>goHome(!isPlan)
$('#dismiss').onclick=()=>goHome()
$('#tour').onclick=()=>{
 if(idx>=0){goHome();return}
 playing=true;step(1)
}
$('#pause').onclick=()=>{playing=!playing;schedule()}
$('#next').onclick=()=>step(1);$('#prev').onclick=()=>step(-1)
$('#labels').onclick=function(){showPins=!showPins;this.setAttribute('aria-pressed',showPins);dirty=true}
$('#light').onclick=function(){
 const eve=document.body.classList.toggle('evening')
 sun.position.set(eve?570:-390,eve?310:625,eve?380:320)
 sun.color.set(eve?0xffbb6e:0xfff0d7);sun.intensity=eve?3.1:2.24
 hemi.intensity=eve?1.31:1.83;hemi.color.set(eve?0xffe2dc:0xfffdf4)
 this.innerHTML=icon(eve?'sunset':'sun')+(eve?'黄昏':'日照')
 renderer.shadowMap.needsUpdate=true;dirty=true
}
function list(){
 const q=$('input').value.replace(/\s/g,'').toUpperCase(),el=$('#list')
 el.replaceChildren()
 for(let category of ['校园地标','教学科研','生活服务','运动休闲']){
  const visible=items.filter(t=>t.category===category&&(t.name+(t.short||'')+category).replace(/\s/g,'').toUpperCase().includes(q))
  if(!visible.length)continue
  let h=document.createElement('h3');h.textContent=category;el.append(h)
  for(let t of visible){
   let b=document.createElement('button')
   b.innerHTML=t.name+icon('next');b.onclick=()=>focusOn(t);el.append(b)
  }
 }
 if(!el.children.length)el.innerHTML='<p>未找到地点，试试“教学楼”或“宿舍”。</p>'
}
$('input').oninput=list
$('#places').onclick=()=>{
 stop();aside.hidden=!aside.hidden;info.hidden=true;selected=null;document.body.classList.remove('detail')
 if(!aside.hidden){$('input').value='';list();if(innerWidth>710)$('input').focus()}
 dirty=true;refresh()
}
$('#close').onclick=()=>{aside.hidden=true;refresh()}
for(let k of ['map','help'])$('#'+k).onclick=()=>{
 if(playing)pause()
 $('dialog img').hidden=k!=='map';$('#guide').hidden=k!=='help'
 dialog.showModal()
}
$('#exit').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
$('#fullscreen').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
if(!document.fullscreenEnabled)$('#fullscreen').hidden=true
function manual(){
 if(playing)pause()
 isHome=false;isPlan=false;flight=null;dirty=true;refresh()
}
function pan(dx,dy){
 let k=pose.d*.54/innerHeight
 pose.x=clamp(pose.x-(dx*cos(pose.a)+dy*sin(pose.a))*k,-390,490)
 pose.z=clamp(pose.z+(dx*sin(pose.a)-dy*cos(pose.a))*k,-440,440)
}
function spin(dx,dy){
 pose.a-=dx*.005;pose.e=clamp(pose.e+dy*.004,.115,pi/2-.0001)
}
function zoom(scale,animate=false){
 manual()
 let d=clamp(pose.d*scale,42,Math.max(3800,2250/camera.aspect))
 if(animate)moveTo({...pose,d},310);else pose.d=d
}
$('#north').onclick=()=>{manual();moveTo({...pose,a:0},640)}
$('#plus').onclick=()=>zoom(.72,true);$('#minus').onclick=()=>zoom(1.37,true)
surface.onwheel=e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-190,190)*.0014))}
surface.oncontextmenu=e=>e.preventDefault()
const pointers=new Map(),ray=new T.Raycaster()
let clickStart
function tap(x,y){
 if(!aside.hidden){$('#close').click();return}
 ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},camera)
 let hit=ray.intersectObjects(items.map(i=>i.group),true)[0]
 if(hit){focusOn(items[hit.object.parent.userData.location]);return}
 ray.ray.intersectPlane(new T.Plane(new V(0,1,0),0),groundHit)
 const t=items.find(t=>['东侧田径场','篮球场','一鉴塘','大草坪','小草坪','太极花园'].includes(t.name)&&Math.hypot(t.x-groundHit.x,t.z-groundHit.z)<t.span*.38)
 if(t)focusOn(t)
}
const groundHit=new V()
surface.onpointerdown=e=>{
 surface.setPointerCapture(e.pointerId)
 pointers.set(e.pointerId,e);clickStart=pointers.size===1&&e.button===0?e:null
}
surface.onpointermove=e=>{
 const old=pointers.get(e.pointerId)
 if(!old)return
 if(clickStart&&Math.hypot(e.clientX-clickStart.clientX,e.clientY-clickStart.clientY)<4)return
 clickStart=null
 manual()
 const dx=e.clientX-old.clientX,dy=e.clientY-old.clientY
 if(pointers.size===2){
   let o=[...pointers.values()].find(p=>p.pointerId!==e.pointerId)
   const dist=p=>Math.max(1,Math.hypot(p.clientX-o.clientX,p.clientY-o.clientY))
   zoom(dist(old)/dist(e));pan(dx/2,dy/2)
 }else if(e.buttons===2||e.shiftKey||e.buttons===4)pan(dx,dy)
 else spin(dx,dy)
 pointers.set(e.pointerId,e)
}
surface.onpointerup=e=>{
 if(clickStart&&e.pointerId===clickStart.pointerId)tap(e.clientX,e.clientY)
 clickStart=null;pointers.delete(e.pointerId)
}
surface.onpointercancel=e=>{pointers.delete(e.pointerId);clickStart=null}
addEventListener('keydown',e=>{
 if(dialog.open||document.body.classList.contains('playing'))return
 if(e.key==='Escape'){goHome();return}
 if(e.target.tagName==='INPUT')return
 if(e.code==='Space'&&idx>=0){e.preventDefault();$('#pause').click();return}
 const key=e.key.toLowerCase(),directions={w:[0,45],s:[0,-45],a:[45,0],d:[-45,0],arrowleft:[14,0],arrowright:[-14,0],arrowup:[0,14],arrowdown:[0,-14]}
 if(Object.hasOwn(directions,key)){e.preventDefault();manual();(key.length>1?spin:pan)(...directions[key])}
})
resize();render();requestAnimationFrame(frame)
$('#loading').hidden=true

