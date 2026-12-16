import {t,shortName,placeName,wingTag,wingName,wingSide,roomNumber,roomLabel} from './language'
import {rooms,wings,byId,groups,clamp,altitude} from './data'
import {project,view,scale} from './world'

const guides=[]
const portrait=()=>innerWidth<740 && innerHeight>=535
const intersects=(r,q)=>r.left<q.right+6&&r.right>q.left-6&&r.top<q.bottom+6&&r.bottom>q.top-6
const bounds=id=>document.getElementById(id).getBoundingClientRect()

function addRoom(box,id,room,select){
  const row=document.createElement('button')
  row.className='guide-room'
  row.innerHTML='<b>'+roomNumber(room)+'</b><span>'+roomLabel(room,true)+'</span>'
  row.onclick=()=>select(id,room)
  box.append(row)
}
function makeGuide(place,wing,select,badge,elevation){
  const box=document.createElement('section')
  box.className='room-guide';box.hidden=true
  box.dataset.building=place.id;box.dataset.wing=wing||place.id
  const info=wings[wing]
  const side=info?' '+wingName(info)+' · '+wingSide(info):''
  const heading=info?shortName(place)+wingTag(info)+'<span class="wing-side">'+wingSide(info)+'</span>':badge(place)+placeName(place)
  box.setAttribute('aria-label',placeName(place)+side+t(' 호실 안내',' room directory'))
  box.style.setProperty('--tag',groups[place.group][2])
  box.innerHTML='<i class="guide-line"></i><button class="guide-title">'+heading+'<small>'+elevation(place)+'</small></button>'
  const title=box.querySelector('button')
  title.setAttribute('aria-label',placeName(place)+side)
  title.onclick=()=>select(place.id,null,wings[wing])
  return {box,place,anchor:wings[wing]||place,line:box.firstChild}
}
export function initGuides(container,select,badge,elevation){
  for(const guide of guides)guide.box.remove()
  guides.length=0
  for(const [id,items] of Object.entries(rooms)){
    for(const wing of new Set(items.map(item=>item.wing))){
      const guide=makeGuide(byId[id],wing,select,badge,elevation)
      for(const room of items.filter(item=>item.wing===wing))addRoom(guide.box,id,room,select)
      container.append(guide.box)
      guides.push(guide)
    }
  }
}
function roofPosition(initial,p){
  const {x,z,yaw,pitch,mode}=initial
  const step=scale()/view.zoom
  const dx=p.x-x,dz=p.z-z
  const depth=Math.sin(yaw)*dx+Math.cos(yaw)*dz
  const height=altitude(p.x,p.z)-78+p.roof-6
  const offset=mode==='2d'?depth:depth*Math.sin(pitch)-height*Math.cos(pitch)
  return [innerWidth/2+step*(dx*Math.cos(yaw)-dz*Math.sin(yaw)),innerHeight/2+step*offset]
}
export function overview(initial){
  const {x,z,yaw,pitch}=initial
  const [westX,westY]=roofPosition(initial,wings.west)
  const [northX,northY]=roofPosition(initial,wings.north)
  const search=bounds('searchbox'),top=bounds('top')
  const narrow=portrait()&&innerWidth<575
  const flat=initial.mode==='2d'
  const pad=(innerHeight<685?137:155)-(flat?30:0)
  const minimum=portrait()?top.bottom+(narrow?pad:143):top.bottom+21
  let shiftX=westY<search.bottom+12?Math.max(0,search.right+18-westX):0
  if(portrait()&&flat)shiftX=innerWidth*.56-northX
  if(!portrait()&&innerWidth>=740&&flat){
    const margin=innerWidth<=1030||innerHeight<=665?269:325
    shiftX=Math.max(shiftX,margin-westX)
  }
  if(!portrait()&&innerWidth<640)shiftX=innerWidth*.5-(westX+northX)/2
  const shiftY=Math.max(0,minimum-northY)
  const step=scale()/view.zoom,tilt=initial.mode==='2d'?1:Math.sin(pitch)
  const u=shiftX/step,v=shiftY/(step*tilt)
  return {x:x-u*Math.cos(yaw)-v*Math.sin(yaw),z:z+u*Math.sin(yaw)-v*Math.cos(yaw)}
}
function candidates(key,x,y,w,h){
  const toolbar=bounds('top'),search=bounds('searchbox')
  const right=[x+clamp(scale()*31,38,160),Math.max(toolbar.bottom+10,y-h*.62)]
  const left=[x-w-clamp(scale()*27,30,136),Math.max(search.bottom+9,y-h*.56)]
  const above=[x-w*.5,y-h-19],below=[x-w*.72,y+21]
  const side=key==='north'?[right,left]:[left,right]
  if(!portrait()&&innerWidth<640){
    const tiny=key==='north'?[innerWidth-w-9,toolbar.bottom+10]:[9,search.bottom+(key==='hq'?105:10)]
    return [tiny,...side,above,below]
  }
  if(!portrait())return [...side,above,below,[10,search.bottom+8],[innerWidth-w-10,toolbar.bottom+8]]
  const column=key==='west'?9:innerWidth-w-9
  const upper=[column,Math.max(toolbar.bottom+9,y-h-(key==='west'?47:42))]
  const closeBelow=[below[0],y+13]
  return key==='hq'?[below,closeBelow,...side,above]:[upper,above,...side,below]
}
function positionBox(box,x,y,rects){
  const w=box.offsetWidth,h=box.offsetHeight
  for(const [u,v] of candidates(box.dataset.wing,x,y,w,h)){
    const left=clamp(u,9,innerWidth-w-9),top=clamp(v,9,innerHeight-h-9)
    const r={left,top,right:left+w,bottom:top+h}
    if(x>left-10&&x<r.right+10&&y>top-10&&y<r.bottom+10)continue
    if(!rects.some(other=>intersects(r,other)))return r
  }
}
function connect({box,line},r,x,y){
  box.style.left=Math.round(r.left)+'px';box.style.top=Math.round(r.top)+'px'
  const side=x<r.left||x>r.right
  const u=side?clamp(x,r.left,r.right):clamp(x,r.left+14,r.right-14)
  const v=side?clamp(y,r.top+16,r.bottom-16):clamp(y,r.top,r.bottom)
  line.style.left=(u-r.left)+'px';line.style.top=(v-r.top)+'px'
  line.style.width=Math.hypot(x-u,y-v)+'px'
  line.style.transform='rotate('+Math.atan2(y-v,x-u)+'rad)'
}
function placeGuide(guide,rects,alt){
  const {anchor,box}=guide
  const [x,y]=project(anchor.x,anchor.z,view.mode==='3d'?anchor.roof:1)
  if(x<5||x>innerWidth-5||y<5||y>innerHeight-5)return false
  box.hidden=false;box.querySelector('small').hidden=!alt
  const rect=positionBox(box,x,y,rects)
  if(!rect){box.hidden=true;return false}
  connect(guide,rect,x,y)
  rects.push(rect,{left:x-7,right:x+7,top:y-7,bottom:y+7})
  return true
}
export function layoutGuides(rects,active,category,alt){
  const shown=new Set()
  for(const guide of guides){
    guide.box.hidden=true
    if(!active||category&&category!==guide.place.group)continue
    if(placeGuide(guide,rects,alt))shown.add(guide.place.id)
  }
  return shown
}
