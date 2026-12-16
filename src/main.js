import {english,applyLanguage,t,placeName,shortName,description,categoryName,placeAliases,roomLabel,roomNumber,roomAddress,roomAliases,wingName,wingSide,wingTag} from './language'
import {places,rooms,wings,byId,nodes,streets,groups,altitude,pathBetween,samplePath,clamp} from './data'
import {supported,view,mobile,render,project,resize,scale,drawRoute,pick,highlight} from './world'
import {icon} from './icons'
import {initGuides,layoutGuides,overview} from './room-guides'
import footprints from './footprints.json'
const $=id=>document.getElementById(id),all=q=>[...document.querySelectorAll(q)]
const on=(id,fn)=>$(id).onclick=fn
if(!supported){
  Object.assign(view,{mode:'2d',yaw:0})
  all('[data-mode]:not([data-mode="2d"]),#contour').forEach(el=>el.disabled=true)
  const mode3D=document.querySelector('[data-mode="3d"]')
  mode3D.title='이 브라우저에서는 WebGL 2를 사용할 수 없습니다.'
  mode3D.dataset.enTitle='WebGL 2 is unavailable in this browser.'
  document.querySelector('article').insertAdjacentHTML('afterbegin','<p data-en="This browser does not support WebGL 2. The map is shown in 2D.">이 브라우저에서는 WebGL 2를 사용할 수 없어 2D 지도를 표시합니다.</p>')
}
const initial={...view},query=$('query'),map=$('map'),panel=$('panel')
let category=0,selected='',selectedWing=null,selectedRoom=null,rotation=false,trip=null,motion=0,frame=0,marker
const point=(el,[x,y])=>{el.style.left=Math.round(x)+'px';el.style.top=Math.round(y)+'px'}
const button=(id,name,i)=>'<button id="'+id+'" title="'+name+'" aria-label="'+name+'">'+icon(i)+'</button>'
const badge=p=>'<i class="badge" style="--tag:'+groups[p.group][2]+'">'+icon(p.icon)+'</i>'
const elevation=p=>Math.round(altitude(p.x,p.z))+' m'
function initButtons(){
  all('[data-i]').forEach(el=>{el.innerHTML=icon(el.dataset.i);if(el.title)el.setAttribute('aria-label',el.title)})
  groups.forEach(([,i,color],n)=>{
    const b=document.createElement('button');b.style.setProperty('--tag',color)
    b.innerHTML=icon(i)+categoryName(n);b.onclick=()=>filter(n);$('filters').append(b)
  })
  for(const p of places){
    const b=document.createElement('button')
    b.className='pin';b.style.setProperty('--tag',groups[p.group][2])
    b.innerHTML=badge(p)+shortName(p)+'<small>'+elevation(p)+'</small>'
    b.onclick=()=>select(p.id,null,p.id===selected?selectedWing:null);$('labels').append(b);p.el=b
  }
}
function label(p,rects){
  const b=p.el,focus=p.id===selected
  b.hidden=true
  if(trip||!focus&&(!$('names').checked||category&&category!==p.group))return
  if(!focus&&!category&&p.id==='entry'&&view.zoom<1.32)return
  const anchor=focus&&selectedWing||p
  const [x,y]=project(anchor.x,anchor.z,view.mode==='3d'?anchor.roof:1)
  if(x<0||x>innerWidth||y<20||y>innerHeight)return
  b.classList.toggle('short',!focus&&p.id==='stop'&&mobile())
  if(p.id==='stop')b.childNodes[1].textContent=b.classList.contains('short')?t('버스 정류장','Bus stop'):placeName(p)
  b.hidden=false
  b.querySelector('small').hidden=!$('alt').checked
  const margin=b.offsetWidth/2+4
  const left=clamp(x,margin,innerWidth-margin)
  b.style.setProperty('--shift',(x-left)+'px')
  point(b,[left,y]);b.classList.toggle('chosen',focus)
  const r=b.getBoundingClientRect()
  const conflict=rects.some(q=>q.left<r.right+6&&q.right>r.left-6&&q.top<r.bottom+12&&q.bottom>r.top-12)
  b.hidden=!focus&&(conflict||r.top<4||r.left<2||r.right>innerWidth-2)
  if(!b.hidden)rects.push(r)
}
function update(){
  frame=0;render()
  const rects=all('#searchbox,#top,#tools,#filters,#legend,#panel,footer').filter(el=>el.offsetWidth).map(el=>el.getBoundingClientRect())
  const showRooms=!selected&&!trip&&$('names').checked&&$('results').hidden
  const shown=layoutGuides(rects,showRooms,category,$('alt').checked)
  if(selected)label(byId[selected],rects)
  for(const p of places){
    if(shown.has(p.id))p.el.hidden=true
    else if(p.id!==selected)label(p,rects)
  }
  if(trip)updateTrip()
  $('north').firstChild.style.transform='rotate('+view.yaw+'rad)'
  const m=[100,50,20,10,5,2,1].find(m=>m*scale()<=108)||1
  $('scale').textContent=m+' m';$('scale').style.width=m*scale()+'px'
  $('tilt').value=Math.round(90-view.pitch*180/Math.PI)
  $('degrees').textContent=view.mode==='2d'?'0°':$('tilt').value+'°'
}
function refresh(){
  if(!frame)frame=requestAnimationFrame(update)
}
function fly(end){
  const from={...view},token=++motion,start=performance.now()
  const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:460
  function step(now){
    if(token!==motion)return
    const u=duration?clamp((now-start)/duration,0,1):1
    const t=u*u*(3-2*u)
    for(const key of Object.keys(end))view[key]=from[key]+(end[key]-from[key])*t
    refresh()
    if(u<1)requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}
function closeSearch(){
  $('results').hidden=true;query.value='';query.blur();$('clear').hidden=true
  document.querySelector('kbd').hidden=false;refresh()
}
const normalize=s=>s.toLowerCase().replace(/[\s·-]/g,'').replace('의료원본후','의료원본부')
function roomMatches(p,text){
  if(!text||!rooms[p.id])return []
  const names=placeAliases(p).map(normalize).sort((a,b)=>b.length-a.length)
  const prefix=names.find(name=>text.startsWith(name))
  const term=prefix?text.slice(prefix.length):text
  if(!term)return []
  return rooms[p.id].filter(room=>{
    const aliases=roomAliases(room).map(normalize)
    return aliases.some(a=>a.includes(term)||term.startsWith(a)&&aliases.includes(term.slice(a.length)))
  })
}
function result(p,room){
  const b=document.createElement('button')
  const title=room?'<span>'+roomLabel(room)+'<small>'+shortName(p)+' · '+roomAddress(room)+'</small></span>':placeName(p)+'<small>'+categoryName(p.group)+'</small>'
  b.innerHTML=badge(p)+title
  b.onclick=()=>select(p.id,room)
  $('results').append(b)
}
function search(){
  const text=normalize(query.value),results=$('results')
  results.hidden=false;results.replaceChildren();$('clear').hidden=false
  $('options').hidden=true;document.querySelector('kbd').hidden=true
  for(const p of places){
    if(placeAliases(p).some(name=>normalize(name).includes(text)))result(p)
    for(const room of roomMatches(p,text))result(p,room)
  }
  if(!results.children.length)results.innerHTML='<p>'+t('일치하는 장소가 없습니다. 다른 이름으로 검색해 보세요.','No matches. Try another name or room number.')+'</p>'
  refresh()
}
function closePanel(){
  if(selected){
    const pin=byId[selected].el
    pin.querySelector('.room-pin')?.remove()
    pin.childNodes[1].textContent=shortName(byId[selected])
  }
  selectedRoom=null
  panel.hidden=true;selected='';selectedWing=null;trip=null;marker=null;highlight('')
  $('tip').hidden=true;drawRoute([])
  all('.endpoint,.marker').forEach(el=>el.remove());refresh()
}
function setCategory(n){
  category=n
  all('nav button').forEach((b,i)=>{b.classList.toggle('active',n===i);b.setAttribute('aria-pressed',n===i)})
}
function filter(n){
  closeSearch();closePanel();setCategory(n);$('names').checked=true
  $('options').hidden=true;fit()
}
function focusAt(x,z,zoom){
  const s=scale()/view.zoom*zoom
  const dx=mobile()?0:Math.min(185,innerWidth*.19)/s
  const dy=mobile()?(trip?Math.max(50,innerHeight/2-(160+panel.offsetTop)/2-14):Math.min(94,innerHeight*.082))/s:0
  const a=view.yaw
  fly({x:x-dx*Math.cos(a)+dy*Math.sin(a),z:z+dx*Math.sin(a)+dy*Math.cos(a),zoom})
}
function directory(id,room){
  if(!rooms[id])return ''
  const rows=rooms[id].map(item=>
    '<div class="'+(item===room?'match':'')+'"><dt>'+roomAddress(item)+'</dt><dd>'+roomLabel(item)+'</dd></div>')
  return '<dl class="directory" aria-label="'+t('호실 안내','Room directory')+'">'+rows.join('')+'</dl>'
}
function markRoom(p,room){
  const tag=document.createElement('span')
  tag.className='room-pin'
  tag.textContent=roomNumber(room)+' · '+roomLabel(room,true)
  p.el.append(tag)
}
function select(id,room,wing=wings[room?.wing]){
  closeSearch();closePanel();$('options').hidden=true
  if(category&&byId[id].group!==category)setCategory(0)
  const p=byId[id];selected=id;highlight(id);panel.hidden=false
  selectedWing=wing
  selectedRoom=room
  showPlace(p,room,wing)
  const anchor=selectedWing||p
  focusAt(anchor.x,anchor.z,mobile()?1.46:1.62)
}
function showPlace(p,room,wing){
  if(wing)p.el.childNodes[1].textContent=shortName(p)+' · '+wingName(wing)
  if(room)markRoom(p,room)
  const link=p.url?'<a class="secondary" href="'+p.url+'" target="_blank" rel="noopener">'+t('기관 안내','Website')+icon('external')+'</a>':''
  const detail=wing?wingSide(wing):categoryName(p.group)
  panel.innerHTML='<h2>'+badge(p)+'<span>'+placeName(p)+'</span>'+wingTag(wing)+button('close',t('닫기','Close'),'close')+'</h2>'+
    '<small>'+detail+'　·　'+t('지면 고도 약 ','Elevation ≈ ')+elevation(p)+'</small>'+directory(p.id,room)+'<p>'+description(p)+'</p>'+
    '<div class="actions"><button class="primary" id="route">'+icon('route')+t('도보 경로','Walking route')+'</button>'+link+'</div>'
  panel.scrollTop=0
  on('close',()=>{closePanel();fit()})
  on('route',()=>route(p.id==='stop'?'hq':'stop',p.id))
}
function options(id){
  return places.map(p=>'<option value="'+p.id+'" '+(p.id===id?'selected':'')+'>'+placeName(p)+'</option>').join('')
}
function route(start,end){
  closePanel();panel.hidden=false
  mode('2d')
  view.yaw=0
  trip={start,end,samples:samplePath(pathBetween(start,end))}
  showRoute()
  drawRoute(trip.samples);frameRoute()
}
function showRoute(){
  const {start,end,samples}=trip,len=samples.at(-1).s
  const minutes=Math.max(1,Math.ceil(len/70))
  panel.innerHTML='<h2>'+t('도보 경로','Walking route')+button('close',t('경로 닫기','Close route'),'close')+'</h2><div class="pair">'+
    '<label>'+t('출발','From')+'<select id="start">'+options(start)+'</select></label>'+button('swap',t('출발지와 도착지 바꾸기','Swap start and destination'),'swap')+
    '<label>'+t('도착','To')+'<select id="end">'+options(end)+'</select></label></div>'+
    '<strong>'+t('약 '+minutes+'분','About '+minutes+' min')+'　·　'+Math.round(len)+' m</strong>'+
    '<small id="height"></small><canvas id="graph" width="640" height="140" aria-label="'+t('도보 구간 고도 그래프','Route elevation profile')+'"></canvas>'+
    '<small>'+t('출입구와 보행로를 추정한 경로입니다. 계단과 출입 제한은 현장 안내를 확인하세요.','Entrances and paths are approximate. Check signs for stairs and access restrictions.')+'</small>'
  on('swap',()=>route(end,start));on('close',()=>select(end))
  $('start').onchange=e=>route(e.target.value,e.target.value===end?start:end)
  $('end').onchange=e=>route(e.target.value===start?end:start,e.target.value)
  all('.endpoint,.marker').forEach(el=>el.remove())
  routeLabels();graph(samples)
}
function frameRoute(){
  const {samples}=trip
  const xs=samples.map(p=>p.x),zs=samples.map(p=>p.z)
  const mid=a=>(Math.max(...a)+Math.min(...a))/2
  const d=Math.hypot(Math.max(...xs)-Math.min(...xs),Math.max(...zs)-Math.min(...zs))
  const width=mobile()?innerWidth-105:innerWidth-450
  const height=mobile()?Math.max(panel.offsetTop-210,72):innerHeight-200
  const zoom=clamp(Math.min(width,height)/((d+19)*scale()/view.zoom),.54,1.9)
  focusAt(mid(xs),mid(zs),zoom)
}
function routeLabels(){
  for(const [i,caption] of [t('출발','Start'),t('도착','End'),''].entries()){
    const el=document.createElement('div');el.className=caption?'endpoint':'marker'
    el.textContent=caption;el.id='point'+i;el.hidden=!caption;$('labels').append(el)
  }
}
function updateTrip(){
  point($('point0'),project(...nodes[trip.start],1))
  point($('point1'),project(...nodes[trip.end],1))
  if(marker)point($('point2'),project(marker.x,marker.z,1))
}
function graph(samples){
  const el=$('graph'),ctx=el.getContext('2d'),hs=samples.map(p=>p.h)
  const min=Math.floor(Math.min(...hs)),max=Math.ceil(Math.max(...hs)),length=samples.at(-1).s
  const y=p=>118-(p.h-min)/Math.max(1,max-min)*95
  const caption=t('지면 고도　','Elevation　')+hs[0].toFixed(1)+' m → '+hs.at(-1).toFixed(1)+' m'
  $('height').textContent=caption
  ctx.beginPath();samples.forEach(p=>ctx.lineTo(640*p.s/length,y(p)))
  ctx.strokeStyle='#a11542';ctx.lineWidth=4;ctx.stroke()
  ctx.lineTo(640,140);ctx.lineTo(0,140);ctx.fillStyle='#a1154218';ctx.fill()
  el.onpointermove=el.onpointerdown=e=>{
    const fraction=clamp(e.offsetX/el.clientWidth,0,1)
    marker=samples.find(p=>p.s>=fraction*length)||samples.at(-1)
    $('point2').hidden=false;$('height').textContent=Math.round(marker.s) +t(' m 지점　·　해발 ',' m　·　Elevation ')+marker.h.toFixed(1)+' m';refresh()
  }
  el.onpointerleave=()=>{$('point2').hidden=true;$('height').textContent=caption}
}
function mode(name){
  motion++;view.mode=name;$('legend').hidden=name!=='terrain';$('tip').hidden=true
  view.factor=name==='terrain'?Number(document.querySelector('[data-factor].active').dataset.factor):1
  all('[data-mode]').forEach(b=>{b.classList.toggle('active',name===b.dataset.mode);b.setAttribute('aria-pressed',name===b.dataset.mode)})
  $('tilt').disabled=name==='2d';$('contour').disabled=!supported||name==='terrain'
  if(trip)drawRoute(trip.samples)
  refresh()
}
function fit(){
  view.yaw%=2*Math.PI
  if(Math.abs(view.yaw-initial.yaw)>Math.PI)view.yaw-=Math.sign(view.yaw-initial.yaw)*Math.PI*2
  const home=previousHome=homePosition()
  fly({x:category===3?-78:home.x,z:category===3?108:home.z,zoom:category===3?1.2:1,yaw:view.mode==='2d'?0:category===3?.04:initial.yaw,pitch:initial.pitch})
}
function showGuide(tab){
  all('article').forEach((a,i)=>a.hidden=i!==tab)
  all('#tabs button').forEach((b,i)=>b.classList.toggle('active',i===tab))
  if(!$('guide').open)$('guide').showModal()
  $('guide').scrollTop=0
}
function initGuide(){
  all('#tabs button').forEach((b,i)=>b.onclick=()=>showGuide(i))
  all('article a[href]').forEach(a=>{a.target='_blank';a.rel='noopener'})
  on('help',()=>showGuide(0));on('credits',()=>showGuide(1));on('dismiss',()=>$('guide').close())
  $('guide').onclick=e=>{if(e.target===$('guide')&&!e.target.matches(':hover'))$('guide').close()}
  const data={geometry:footprints,license:'© OpenStreetMap contributors, ODbL 1.0',origin:[127.00143,37.60981],axes:'x east, z south, metres',nodes,streets,places:places.map(({el,...p})=>p)}
  $('download').href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
}
function initOptions(){
  on('settings',()=>{$('options').hidden=!$('options').hidden;closeSearch()})
  on('hideOptions',()=>$('options').hidden=true)
  $('names').onchange=$('alt').onchange=refresh
  $('contour').onchange=e=>{view.contour=e.target.checked;refresh()}
  $('tilt').oninput=e=>{motion++;view.pitch=(90-e.target.value)*Math.PI/180;refresh()}
  all('[data-factor]').forEach(b=>b.onclick=()=>{
    all('[data-factor]').forEach(t=>t.classList.toggle('active',t===b));mode('terrain')
  })
  on('default',()=>{
    $('names').checked=$('alt').checked=true;$('contour').checked=false
    all('[data-factor]').forEach(b=>b.classList.toggle('active',b.dataset.factor==='1'))
    closePanel();setCategory(0);previousHome=overview(initial);Object.assign(view,initial,previousHome);mode(initial.mode);setRotate(false);$('options').hidden=true
  })
}
function setRotate(next){
  rotation=next;$('rotate').classList.toggle('active',next);$('rotate').setAttribute('aria-pressed',next)
  map.style.cursor=next?'move':'grab'
}
function pan(dx,dy){
  const a=view.yaw,co=Math.cos(a),si=Math.sin(a)
  const u=dx/scale(),v=dy/scale()/(view.mode==='2d'?1:Math.sin(view.pitch))
  view.x=clamp(view.x-u*co-v*si,-205,80);view.z=clamp(view.z+u*si-v*co,-55,202)
}
function zoom(factor,x=innerWidth/2,y=innerHeight/2){
  motion++
  const old=view.zoom
  view.zoom=clamp(old*factor,.6,4.8)
  pan((x-innerWidth/2)*(1-view.zoom/old),(y-innerHeight/2)*(1-view.zoom/old))
  refresh()
}
const fingers=new Map()
let origin,moved
function gesture(){
  const [a,b]=[...fingers.values()]
  if(!b)return {x:a.x,y:a.y}
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,len:Math.hypot(a.x-b.x,a.y-b.y),angle:Math.atan2(a.y-b.y,a.x-b.x)}
}
function pointerDown(e){
  motion++;closeSearch();$('options').hidden=true;$('tip').hidden=true
  map.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e)
  moved=fingers.size>1;origin=gesture()
}
function pointerMove(e){
  if(!fingers.has(e.pointerId)){
    if(view.mode==='terrain'&&e.pointerType==='mouse')probe(e)
    return
  }
  const old=gesture();fingers.set(e.pointerId,e)
  const now=gesture(),dx=now.x-old.x,dy=now.y-old.y
  if(Math.hypot(now.x-origin.x,now.y-origin.y)>4)moved=true
  if(now.len){
    view.yaw+=now.angle-old.angle
    zoom(now.len/Math.max(1,old.len),now.x,now.y);pan(dx,dy)
  }else if(rotation||e.buttons===2||e.shiftKey){
    view.yaw+=dx*.009;view.pitch=clamp(view.pitch+dy*.006,.42,1.31)
  }else pan(dx,dy)
  refresh()
}
function probe(e){
  const p=pick(e.x,e.y,true)
  if(!p)return
  const tip=$('tip');tip.hidden=false;tip.textContent=t('해발 약 ','Elevation ≈ ')+altitude(p.x,p.z).toFixed(1)+' m'
  point(tip,[clamp(e.x,65,innerWidth-65),e.y-10])
}
function pointerUp(e){
  fingers.delete(e.pointerId)
  if(moved||e.button!==0)return
  if(view.mode==='terrain')return probe(e)
  const hit=pick(e.x,e.y)
  if(hit)select(hit)
  else closePanel()
}
function key(e){
  if($('guide').open||e.isComposing||e.metaKey||e.ctrlKey||e.altKey)return
  if(e.key==='Escape'){
    if(!$('results').hidden)closeSearch()
    else if(!$('options').hidden)$('options').hidden=true
    else if(!panel.hidden){closePanel();fit()}
    else setRotate(false)
    return
  }
  if(e.target===query||e.target.matches('select,input'))return
  if(e.key==='/'){e.preventDefault();query.focus()}
  if('qe'.includes(e.key.toLowerCase())){motion++;view.yaw+=e.key.toLowerCase()==='q'?-.16:.16;refresh()}
  if(['+','=','-'].includes(e.key))zoom(e.key==='-'?.82:1.22)
}
function homePosition(){
  return overview(view.mode==='2d'?{...initial,mode:'2d',yaw:0}:initial)
}
let previousHome=homePosition()
function isHome(){
  return view.zoom===1&&!selected&&!trip&&Math.hypot(view.x-previousHome.x,view.z-previousHome.z)<.01
}
function switchMode(name){
  const center=isHome()
  mode(name)
  if(name==='2d')view.yaw=0
  if(!center)return
  view.yaw=name==='2d'?0:initial.yaw
  previousHome=homePosition()
  Object.assign(view,previousHome)
}
function resizeMap(){
  const atHome=isHome()
  resize()
  previousHome=homePosition()
  if(atHome)Object.assign(view,previousHome)
  if(trip)frameRoute()
  refresh()
}
function initMap(){
  map.onpointerdown=pointerDown;map.onpointermove=pointerMove;map.onpointerup=pointerUp
  map.onpointercancel=e=>fingers.delete(e.pointerId)
  map.onpointerleave=()=>$('tip').hidden=true;map.oncontextmenu=e=>e.preventDefault()
  map.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-clamp(e.deltaY,-180,180)*.0025),e.x,e.y)},{passive:false})
  window.addEventListener('resize',resizeMap)
  window.addEventListener('keydown',key)
  on('in',()=>zoom(1.28));on('out',()=>zoom(1/1.28))
  on('north',()=>fly({yaw:Math.round(view.yaw/Math.PI/2)*Math.PI*2}))
  on('fit',()=>{closePanel();closeSearch();setRotate(false);fit()})
  on('rotate',()=>setRotate(!rotation))
  all('[data-mode]').forEach(b=>b.onclick=()=>switchMode(b.dataset.mode))
}
function changeLanguage(en){
  if(en===english)return
  applyLanguage(en)
  const url=new URL(location.href)
  if(en)url.searchParams.set('lang','en')
  else url.searchParams.delete('lang')
  if(location.protocol.startsWith('http'))history.replaceState(null,'',url)
  $('filters').replaceChildren()
  for(const p of places)p.el.remove()
  initButtons();setCategory(category)
  initGuides($('labels'),select,badge,elevation)
  if(selected)showPlace(byId[selected],selectedRoom,selectedWing)
  if(trip)showRoute()
  if(!$('results').hidden)search()
  $('tip').hidden=true
  resizeMap()
}
applyLanguage(english)
all('[data-lang]').forEach(b=>b.onclick=()=>changeLanguage(b.dataset.lang==='en'))
initButtons();initGuide();initOptions();initMap()
initGuides($('labels'),select,badge,elevation)
Object.assign(view,previousHome)
on('clear',closeSearch);on('menu',()=>$('results').hidden?search():closeSearch())
query.onfocus=query.oninput=search
query.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('results').querySelector('button')?.click()}
setCategory(0);mode(initial.mode)
