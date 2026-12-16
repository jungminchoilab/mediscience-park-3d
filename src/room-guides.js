import {rooms,byId,groups,clamp,altitude} from './data'
import {project,view,scale} from './world'

const guides=[]
const compact=()=>innerWidth<600 || (innerWidth<740 && innerHeight>=570)
const intersects=(r,q)=>r.left<q.right+6&&r.right>q.left-6&&r.top<q.bottom+6&&r.bottom>q.top-6

export function initGuides(container,select,badge,elevation){
  for(const [id,items] of Object.entries(rooms)){
    const place=byId[id],box=document.createElement('section')
    box.className='room-guide';box.hidden=true
    box.dataset.building=id
    box.setAttribute('aria-label',place.name+' 호실 안내')
    box.style.setProperty('--tag',groups[place.group][2])
    box.innerHTML='<i class="guide-line"></i><button class="guide-title">'+badge(place)+place.name+'<small>'+elevation(place)+'</small></button>'
    box.querySelector('button').onclick=()=>select(id)
    for(const room of items){
      const row=document.createElement('button')
      row.className='guide-room'
      row.innerHTML='<b>'+room.location+'</b><span>'+room.name+'</span>'
      row.onclick=()=>select(id,room)
      box.append(row)
    }
    container.append(box)
    guides.push({place,box,line:box.firstChild})
  }
}
function roofPosition(initial){
  const p=byId.future,{x,z,yaw,pitch,mode}=initial
  const step=scale()/view.zoom
  const dx=p.x-x,dz=p.z-z
  const depth=Math.sin(yaw)*dx+Math.cos(yaw)*dz
  const height=altitude(p.x,p.z)-78+p.roof-6
  const offset=mode==='2d'?depth:depth*Math.sin(pitch)-height*Math.cos(pitch)
  return [innerWidth/2+step*(dx*Math.cos(yaw)-dz*Math.sin(yaw)),innerHeight/2+step*offset]
}
export function overview(initial){
  const {x,z,yaw,pitch}=initial
  const [roofX,roofY]=roofPosition(initial)
  const portrait=compact()&&innerHeight>=535
  const roomTop=innerHeight<685?286:302
  const search=document.getElementById('searchbox').getBoundingClientRect()
  const shiftX=!portrait&&roofY<search.bottom+8?Math.max(0,search.right+20-roofX):0
  const shiftY=Math.max(0,(portrait?roomTop:77)-roofY)
  const step=scale()/view.zoom,tilt=initial.mode==='2d'?1:Math.sin(pitch)
  const u=shiftX/step,v=shiftY/(step*tilt)
  return {x:x-u*Math.cos(yaw)-v*Math.sin(yaw),z:z+u*Math.sin(yaw)-v*Math.cos(yaw)}
}
function candidates(id,x,y,w,h){
  const toolbar=document.getElementById('top').getBoundingClientRect()
  const search=document.getElementById('searchbox').getBoundingClientRect()
  const right=[x+clamp(scale()*37,58,205),Math.max(toolbar.bottom+11,y-h*.75)]
  const left=[x-w-clamp(scale()*36,65,180),Math.max(search.bottom+10,y-h*.82)]
  const above=[x-w*.5,y-h-18],below=[x-w*.72,y+24]
  const side=id==='future'?[right,left]:[left,right]
  if(!compact()||innerHeight<535)return [...side,above,below]
  return id==='future'?[above,...side,below]:[below,...side,above]
}
function positionBox(place,x,y,w,h,rects){
  const choices=candidates(place.id,x,y,w,h)
  for(const [u,v] of choices){
    const left=clamp(u,10,innerWidth-w-10),top=clamp(v,10,innerHeight-h-10)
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
export function layoutGuides(rects,active,category,alt){
  const shown=new Set()
  for(const guide of guides){
    const {place,box}=guide
    box.hidden=true
    if(!active||category&&category!==place.group)continue
    const [x,y]=project(place.x,place.z,view.mode==='3d'?place.roof:1)
    if(x<5||x>innerWidth-5||y<5||y>innerHeight-5)continue
    box.hidden=false;box.querySelector('small').hidden=!alt
    const rect=positionBox(place,x,y,box.offsetWidth,box.offsetHeight,rects)
    if(!rect){box.hidden=true;continue}
    connect(guide,rect,x,y)
    rects.push(rect,{left:x-4,right:x+4,top:y-4,bottom:y+4})
    shown.add(place.id)
  }
  return shown
}
