// Opening screen with four cameras on the actual game scene.
function createLobby({ui,carCam,scenery,choose,sound,light,leave,prepare}){
 const entries=[
  ['自由探索','南门出发 · 校园八站','骑车游校园，或换上羽翼飞到楼顶。','M5 9 13 5 23 9 31 5V27L23 31 13 27 5 31ZM13 5V27M23 9V31'],
  ['西环竞速','十道门 · 计时赛','压过加速毯，贴弯漂移，刷新你的单圈纪录。','M6 32V5M7 6C15 0 21 13 31 6V22C21 29 16 16 7 22M15 5V20M23 9V24M7 14C14 8 22 21 31 14'],
  ['保安追逐','校园急驰 · 30 秒','发动小电驴，甩开紧追不舍的巡逻员。','M18 3 31 8V16C31 25 24 30 18 33C12 30 5 25 5 16V8ZM18 11V19M18 24V25'],
  ['考试怪挑战','召唤仪 · 无限弹药','挑战期末卷王。切换四种装备，跳出红圈。','M5 6Q12 5 18 11Q24 5 31 6V28Q24 27 18 32Q12 27 5 28ZM18 11V31M9 15 14 18M27 15 22 18']
 ]
 const svg=d=>'<svg viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linejoin="round" stroke-linecap="round"><path d="'+d+'"/></svg>'
 ui.insertAdjacentHTML('beforeend',`
 <div id="lobby" hidden>
 <div class="lobbyHead">
  <div class="school"><canvas class="campusSeal" width="282" height="282"></canvas><div>安徽中医药大学<small>少荃湖校区</small></div></div>
  <div class="openingTools">
  <button id="artStyle" title="切换经典和写实画风" aria-pressed="false">${svg('M18 3L34 12 18 21 2 12ZM3 19L18 27 33 19M3 25L18 33 33 25')}<span>经典画风</span></button>
  <button id="daytime" title="切换日照">${svg('M18 8V4M18 28V32M8 18H4M28 18H32M8 8L11 11M25 25L28 28M28 8L25 11M8 28L11 25M25 18A7 7 0 1 1 11 18A7 7 0 1 1 25 18')}<span>日照</span></button>
  <button id="menuSound">${svg('M5 13H11L19 6V30L11 23H5ZM23 12Q29 18 23 24M27 8Q37 18 27 28')}<span>音效开</span></button>
  <button id="sandbox">校园沙盘 ${svg('M10 26L26 10M10 10H26V26')}</button></div>
 </div>
 <div class="openingCopy">
  <div class="placeStamp"><i></i> 合肥　/　少荃湖</div>
  <div id="gameTitle" aria-label="少荃湖骑行记">少荃湖<br><strong>骑行记</strong></div>
  <div id="startStory"></div>
  <button id="launch"><span>开始游戏</span>${svg('M4 18H31M19 7L31 18 19 29')}</button>
 </div>
 <div class="modeShelf"><div class="modeHint"><strong>选择模式</strong><span>←　→　切换　　 Enter　开始</span></div>
 <div class="modeGrid"></div></div>
 </div>`)
 const panel=$('#lobby')
 emblemReady.then(()=>panel.querySelector('canvas').getContext('2d').drawImage(seal,0,0))
 let index=0,age=0
 const cameraSpots=[
  [92,56,551,-76,11,339,42],
  [-44,14,288,-76,5,220,54],
  [-77,9,284,-55,3,318,57],
  [296,11,-188,312,8,-222,51]
 ]
 function highlight(i){
  index=(i+4)%4;age=0;panel.dataset.mode=index
  for(const [n,b] of Array.from($('.modeGrid').children).entries())b.setAttribute('aria-pressed',String(n===index))
  $('#startStory').textContent=entries[index][2]
  prepare(index)
  frame(0)
 }
 function frame(dt){
  age+=dt
  const [x,y,z,u,h,v,fov]=cameraSpots[index],mobile=innerWidth<720&&innerHeight>innerWidth
  const offset=matchMedia('(prefers-reduced-motion: reduce)').matches?0:sin(age*.22)*4
  carCam.position.set(x+offset,y,z)
  carCam.lookAt(mobile?(index===0?-28:u+5):u,h,v)
  carCam.fov=mobile?fov+20:fov;carCam.updateProjectionMatrix()
  scenery();renderer.render(scene,carCam)
 }
 function start(){
  if(panel.hidden)return
  panel.hidden=true;ui.classList.remove('choosing')
  choose(index)
 }
 function open(i){
  ui.classList.add('choosing');panel.hidden=false
  $('#daytime span').textContent=document.body.classList.contains('evening')?'黄昏':'日照'
  $('#menuSound span').textContent=sound(false)?'音效开':'音效关'
  highlight(i)
 }
 function key(code){
  if(code==='ArrowRight'||code==='KeyD')highlight(index+1)
  if(code==='ArrowLeft'||code==='KeyA')highlight(index-1)
  if(/^Digit[1-4]$/.test(code))highlight(Number(code.slice(5))-1)
  if(code==='Space'||code==='Enter')start()
  if(code==='KeyY')$('#artStyle').click()
 }
 entries.forEach(([name,tag,desc,path],i)=>{
  const b=document.createElement('button')
  b.innerHTML=svg(path)+'<span><b>'+name+'</b><small>'+tag+'</small></span><i>0'+(i+1)+'</i>'
  b.onclick=()=>highlight(i)
  b.ondblclick=()=>{highlight(i);start()}
  $('.modeGrid').append(b)
 })
 $('#launch').onclick=start
 $('#daytime').onclick=()=>{light();$('#daytime span').textContent=document.body.classList.contains('evening')?'黄昏':'日照';frame(0)}
 $('#menuSound').onclick=()=>{$('#menuSound span').textContent=sound(true)?'音效开':'音效关'}
 $('#sandbox').onclick=()=>{panel.hidden=true;ui.classList.remove('choosing');leave()}
 return {open,key,frame,get active(){return !panel.hidden}}
}

