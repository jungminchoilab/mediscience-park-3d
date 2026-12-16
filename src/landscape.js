import * as T from 'three'
import {altitude,clamp} from './data'
let seed=9
export function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
export function canvas(w,h){
  const el=document.createElement('canvas')
  el.width=w;el.height=h
  return el.getContext('2d')
}
export function texture(ctx){
  const tex=new T.CanvasTexture(ctx.canvas)
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  return tex
}
const c=canvas(4096,4096)
const white='#fffcf4'
function rect(x,z,w,d,color){c.fillStyle=color;c.fillRect(x,z,w,d)}
function stroke(points,width,color,dash=[]){
  c.beginPath();points.forEach(p=>c.lineTo(...p))
  c.lineWidth=width;c.strokeStyle=color;c.setLineDash(dash);c.stroke()
}
function polygon(color,...points){
  c.beginPath();points.forEach(p=>c.lineTo(...p));c.fillStyle=color;c.fill()
}
function road(points,width){
  stroke(points,width+3.8,'#edf0ea');stroke(points,width,'#a8b1b6')
  if(width>5)stroke(points,.2,white,[2,2])
}
function neighborhood(){
  rect(-460,-320,800,800,'#dce4e3')
  for(let i=-360;i<360;i+=38){
    stroke([[i,-270],[i+90,370]],5,'#f8f8f4')
    stroke([[-410,i],[350,i-80]],5,'#fafafa')
  }
  rect(-111,-105,185,108,'#d3e2c3')
  polygon('#bbd89f',[-153,110],[-139,14],[-82,-40],[92,-27],[156,179],[58,186])
  road([[-300,49],[-165,118],[-145,63],[-150,39],[-104,-20],[-103,-96]],6)
  road([[-226,-134],[-196,-4],[-150,-1],[-140,17]],4)
  road([[-50,-190],[103,-32],[158,50],[196,240]],7)
  road([[-410,18],[-185,118],[18,201],[165,245],[380,246]],13)
  stroke([[-170,118],[-104,145],[-10,184]],3.2,'#fbf8ec')
  stroke([[-114,142],[-112,119]],4.4,'#fff7e6')
  for(let i=0;i<13;i++)rect(-114,123+i*.92,4,.3,'#abaca9')
  road([[140,240],[120,199],[94,182],[94,28],[84,21],[65,19],[-36,38]],7)
  road([[-131,87],[-129,105],[-87,128],[-13,162],[57,185],[90,184]],7)
  road([[-12,161],[-6,92],[-5,40]],5)
}
export const lots=[[-54,132,14,0],[-15,47,17,1],[-108,92,7,1],[-55,88,5,0],[-55,148,9,0],[-27,150,5,0]]
function campus(){
  polygon('#e5e4dc',[-139,91],[-136,28],[-121,14],[-68,14],[-68,40],[-13,40],[-11,155],[-60,132],[-102,117])
  rect(-111,37,67,47,'#ded6c9')
  for(let i=0;i<40;i++)stroke([[-111,37+i*1.2],[-45,37+i*1.2]],.12,'#efeae3')
  for(let i=0;i<46;i++)stroke([[-111+i*1.5,37],[-111+i*1.5,84]],.11,'#eee8de')
  rect(-110,44,43,25,'#fbf7ed')
  polygon('#a0c86f',[-105,45],[-76,45],[-76,65],[-83,65])
  polygon('#a6cc78',[-107,48],[-87,65],[-107,65])
  stroke([[-104,57],[-53,57]],3,'#eee9dd')
  stroke([[-104,44],[-104,68]],3,'#eee9dd')
  stroke([[-87,57],[-87,72]],3,'#eee9dd')
  rect(-70,79,12,52,'#c8c3bc');rect(-65,84,56,17,'#b4b3af')
  rect(-117,82,14,34,'#b3b4ae')
  polygon('#b7b6b2',[-66,124],[-11,124],[-11,161],[-66,137])
  stroke([[-112,119],[-112,81],[-105,72]],3.5,white)
  stroke([[-66,104],[-66,123],[-59,128],[-13,128]],2.8,white)
  for(let i=0;i<15;i++)stroke([[-73,72+i*.88],[-50,72+i*.88]],.38,'#aaa39b')
  for(const [x,z,n,vertical] of lots)parking(x,z,n,vertical)
}
function parking(x,z,n,vertical){
  c.save();c.translate(x,z)
  if(vertical)c.rotate(Math.PI/2)
  rect(-1.3,-2.6,2.55*n,5.2,'#aaaeb2')
  for(let i=0;i<=n;i++)rect(-1.3+i*2.55,-2.6,.16,5.2,white)
  rect(-1.3,-2.6,n*2.55,.18,white);c.restore()
}
function sports(){
  rect(-4,43,92,127,'#e8d9c3')
  rect(9,62,74,95,'#e2c79f')
  for(let i=0;i<10;i++)rect(9,62+9.5*i,74,4.75,'#e9cea8')
  c.strokeStyle=white;c.lineWidth=.33;c.setLineDash([])
  c.strokeRect(15,66,62,87);c.strokeRect(28,66,36,14);c.strokeRect(28,139,36,14)
  c.beginPath();c.arc(46,109.5,9,0,Math.PI*2);c.stroke()
  stroke([[15,109.5],[77,109.5]],.4,white)
  for(const [x,z] of [[7,44],[36,44],[38,159],[66,159]]){
    rect(x-1,z-2,28,17,'#62b299');rect(x+2,z,22,13,'#5599c3')
    c.strokeRect(x+2,z,22,13);c.strokeRect(x+2,z+2,22,9);c.strokeRect(x+7,z+2,12,9)
    stroke([[x+13,z],[x+13,z+13]],.25,white)
  }
  for(let i=0;i<14;i++)rect(-2+i*.71,62,.33,97,'#b5aa9a')
}
function shade(x,z,w,d){
  for(let i=0;i<12;i++){
    const q=.36*i
    rect(x-w/2-q,z-d/2-q,w+q*2,d+q*2,'#2c3e5106')
  }
}
function finish(){
  shade(-125,57,20,60);shade(-96,25,52,20)
  shade(-84,99,28,39);shade(-29,69,21,52);shade(-34,114,45,21)
  for(const x of [-95,-86,-77,-68,-59,-50]){
    rect(x,67,6,1.7,'#809d4d')
    rect(x,67,6,.35,'#b7c96c')
  }
  stroke([[-120,101],[-88,118],[-67,126]],.28,'#ffdd82')
  stroke([[-104,124],[-87,132],[-67,140]],.3,'#ffdd82')
  for(let i=0;i<8;i++)rect(-68.8+i*1.25,117,.61,6,'#fffdf5')
  for(let i=0;i<7;i++)rect(-11.3,130+i,6,.55,'#fffdf5')
  for(let i=0;i<110000;i++)rect(rand()*420-270,rand()*355-95,.25,.25,rand()>.5?'#ffffff30':'#5060401c')
  const g=c.createRadialGradient(-70,84,78,-70,84,235)
  g.addColorStop(0,'#ffffff00');g.addColorStop(1,'#e4edf3ee')
  rect(-460,-320,800,800,g)
}
export function land(){
  c.scale(4096/800,4096/800);c.translate(460,320);c.lineJoin='round'
  neighborhood();campus();sports();finish()
  const geo=new T.PlaneGeometry(800,800,400,400)
  geo.rotateX(-Math.PI/2);geo.translate(-60,0,80)
  const pos=geo.attributes.position
  for(let i=0;i<pos.count;i++)pos.setY(i,altitude(pos.getX(i),pos.getZ(i))-78)
  geo.computeVertexNormals()
  const mat=new T.MeshLambertMaterial({map:texture(c)})
  const mesh=new T.Mesh(geo,mat);mesh.receiveShadow=true
  return mesh
}
export function relief(geo){
  const colors=['#82c9d7','#9fd4bf','#c2dc92','#f4d397','#d98e63'].map(s=>new T.Color(s))
  const pos=geo.attributes.position,values=[]
  for(let i=0;i<pos.count;i++){
    const t=clamp((pos.getY(i)+13)/7.5,0,3.999),j=Math.floor(t)
    values.push(...colors[j].clone().lerp(colors[j+1],t-j).toArray())
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(values,3))
  return new T.MeshLambertMaterial({vertexColors:true})
}
export function contours(geo){
  const v=[],p=geo.attributes.position,idx=geo.index.array
  for(let i=0;i<idx.length;i+=3){
    const ids=[idx[i],idx[i+1],idx[i+2]]
    const low=Math.min(...ids.map(k=>p.getY(k))),high=Math.max(...ids.map(k=>p.getY(k)))
    for(let y=Math.ceil((low+78)/5)*5-78;y<=high;y+=5){
      ids.forEach((a,j)=>{
        const b=ids[(j+1)%3],u=p.getY(a),w=p.getY(b)
        if((y>u)===(y>w))return
        const t=(y-u)/(w-u)
        v.push(p.getX(a)*(1-t)+p.getX(b)*t,y+.13,p.getZ(a)*(1-t)+p.getZ(b)*t)
      })
    }
  }
  const lines=new T.BufferGeometry()
  lines.setAttribute('position',new T.Float32BufferAttribute(v,3))
  return new T.LineSegments(lines,new T.LineBasicMaterial({color:0x406364,transparent:true,opacity:.52}))
}
