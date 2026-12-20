// One collection drives search, the map labels, click areas and fast travel.
function createCampusAtlas(spots,onPick){
 const query=$('#spotQuery'),list=$('#placesRide'),tabs=$('#spotTabs'),hint=$('#pinHint')
 const groups=['全部','教学','生活','地标','校外']
 const category=name=>/学院|人文|教学|研究生|科学馆|种植基地/.test(name)?1:/食堂|公寓|医院|活动中心|超市/.test(name)?2:/望湖桥|杏林街|北郊|快线|滨水|码头|小馆|商店/.test(name)?4:3
 const compact=s=>s.toLowerCase().replace(/\s/g,'')
 let group=0,visible=spots,labels=[]
 const button=(el,title,click)=>{
  const b=document.createElement('button')
  b.textContent=title;b.onclick=click;el.append(b);return b
 }
 const entries=spots.map(s=>button(list,s[2],()=>onPick(s)))
 groups.forEach((title,index)=>button(tabs,title,()=>{
  if(group===index&&!query.value)return
  group=index;query.value='';filter()
 }))
 function filter(spot){
  const q=compact(query.value)
  visible=spots.filter((p,i)=>{
   const ok=(!group||category(p[2])===group)&&compact(p[2]+p[3]).includes(q)
   entries[i].hidden=!ok
   return ok
  })
  Array.from(tabs.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===group)))
  $('#spotFind span').textContent=visible.length+' 处'
  list.scrollTop=0;onPick(visible.includes(spot)?spot:visible[0]||null)
 }
 query.oninput=()=>{group=0;filter()}
 function open(spot){group=0;query.value='';filter(spot)}
 function choose(spot){
  const i=spots.indexOf(spot)
  if(spot&&!visible.includes(spot)){open(spot);return}
  entries.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))
  $('#pinTitle').textContent=spot?spot[2]:'未找到地点'
  hint.textContent=spot?spot[3]:'可尝试搜索“至精楼”或“食堂”'
  $('#goRide').disabled=$('#warpRide').disabled=!spot
  if(i<0)return
  const r=entries[i].getBoundingClientRect(),v=list.getBoundingClientRect()
  if(r.top<v.top||r.bottom>v.bottom)list.scrollTop+=r.top-v.top+(r.height-v.height)/2
 }
 function hit(x,z){
  const cx=(x+592)*858/1284,cy=(z+642)*858/1284
  const label=labels.find(box=>Math.abs(cx-box.x)<=box.w&&Math.abs(cy-box.y)<=box.h)
  if(label)return label.spot
  const dist=([u,v])=>Math.hypot(x-u,z-v)
  const nearest=visible.slice().sort((a,b)=>dist(a)-dist(b))[0]
  return nearest&&dist(nearest)<53?nearest:null
 }
 function draw(a,X,Y,selected,player,goal){
  a.save();labels=[]
  const size=a.canvas.width,small=a.canvas.clientWidth<360,unit=small?27:21
  const dots=visible.map(spot=>({spot,x:X(spot[0]),y:Y(spot[1]),w:spot===selected?17:9,h:spot===selected?17:9}))
  const blocked=[...dots,{x:player[0],y:player[1],w:28,h:28},{x:goal[0],y:goal[1],w:16,h:16}]
  const top=/图书馆|食堂|南门|草坪|田径场|华佗|公寓|药园|桥|小馆|药学院|教学楼 A|中医学院|护理/
  const priority=d=>d.spot===selected?3:top.test(d.spot[2])?2:1
  dots.sort((d,b)=>priority(b)-priority(d))
  a.textAlign='center';a.textBaseline='middle';a.lineJoin='round'
  for(const d of dots){
   const sel=d.spot===selected
   const font=(sel?'bold ':'600 ')+(unit+(sel?3:0))+'px Microsoft YaHei'
   a.font=font
   const text=d.spot[2],w=Math.ceil(a.measureText(text).width*.5)+9,h=unit*.5+6
   const candidates=[[0,1],[0,-1],[1,0],[-1,0],[.8,1],[-.8,1],[.8,-1],[-.8,-1],[0,2],[0,-2],[1,1.8],[-1,-1.8],[1,-1.8],[-1,1.8]]
   // In dense courtyards keep the selected full name visible even if all
   // adjacent slots are occupied. Other labels can give way to the dots.
   if(sel)for(let k=2;k<10;k++)for(let sign of [-1,1])for(let u of [0,.47,-.47,1,-1,1.4,-1.4])candidates.push([u,k*sign])
   for(const [i,j] of candidates){
    const x=clamp(d.x+i*(d.w+w+6),w+6,size-w-6),y=d.y+j*(d.h+h+6)
    if(y-h<6||y+h>size-6||blocked.some(p=>Math.abs(p.x-x)<p.w+w+4&&Math.abs(p.y-y)<p.h+h+4))continue
    const b={x,y,w,h,spot:d.spot,d,sel,text,font}
    blocked.push(b);labels.push(b);break
   }
  }
  for(const l of labels){
   a.strokeStyle=l.sel?'#453d21':'#193e3bbc';a.lineWidth=l.sel?4:2
   a.beginPath();a.moveTo(l.d.x,l.d.y);a.lineTo(l.x,l.y);a.stroke()
  }
  for(const d of dots.slice().reverse()){
   a.fillStyle=d.spot===selected?'#ffda65':'#14584e'
   a.strokeStyle='#fffdf5';a.lineWidth=3
   a.beginPath();a.arc(d.x,d.y,d.w,0,pi*2);a.fill();a.stroke()
  }
  for(const {x,y,w,h,sel,text,font} of labels){
   a.font=font
   a.fillStyle=sel?'#ffda65':'#183838e6'
   a.beginPath();a.roundRect(x-w,y-h,w*2,h*2,8);a.fill()
   a.fillStyle=sel?'#182e30':'#fffef6'
   a.fillText(text,x,y+1)
  }
  a.restore()
 }
 return {open,choose,draw,hit,get labels(){return labels}}
}
