import * as T from 'three'
import {canvas} from './landscape'
function objects(city){
  const color=new T.Color(),matrix=new T.Matrix4(),items=[]
  for(const mesh of city.children.filter(m=>m.isInstancedMesh)){
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,matrix);mesh.getColorAt(i,color)
      const m=matrix.elements,leaf=mesh.name==='leaf'
      const w=Math.hypot(m[0],m[2]),d=Math.hypot(m[8],m[10])
      items.push({x:m[12],z:m[14],y:m[13]+m[5]*.5,w,d,leaf,angle:Math.atan2(m[2],m[0]),color:color.getStyle()})
    }
  }
  return items.sort((a,b)=>a.y-b.y)
}
function scenery(natural,city){
  const c=canvas(3200,3200)
  c.drawImage(natural.map.image,0,0,3200,3200)
  c.scale(4,4);c.translate(460,320)
  for(const {x,z,w,d,leaf,angle,color} of objects(city)){
    c.save();c.translate(x,z);c.rotate(angle);c.fillStyle=color
    if(leaf){c.beginPath();c.ellipse(0,0,w,d,0,0,Math.PI*2);c.fill()}
    else c.fillRect(-w/2,-d/2,w,d)
    c.restore()
  }
  return c.canvas
}
export function flatRenderer(el,natural,city){
  const c=el.getContext('2d'),bg=scenery(natural,city)
  const ratio=Math.min(devicePixelRatio,2)
  return (view,scale,path)=>{
    if(el.width!==innerWidth*ratio||el.height!==innerHeight*ratio){
      el.width=innerWidth*ratio;el.height=innerHeight*ratio
    }
    c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,innerWidth,innerHeight)
    c.translate(innerWidth/2,innerHeight/2);c.scale(scale,scale);c.rotate(view.yaw);c.translate(-view.x,-view.z)
    c.drawImage(bg,-460,-320,800,800)
    c.lineCap='round';c.lineJoin='round'
    c.beginPath();path.forEach(p=>c.lineTo(p.x,p.z))
    c.strokeStyle='white';c.lineWidth=2;c.stroke()
    c.strokeStyle='#991337';c.lineWidth=1.35;c.stroke()
  }
}
