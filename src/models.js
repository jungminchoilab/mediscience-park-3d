import * as T from 'three'
import {altitude} from './data'
import {rand,canvas,texture,lots} from './landscape'
const city=new T.Group(),blocks=new Map(),base=new T.BoxGeometry(),crown=new T.DodecahedronGeometry(1,0)
const cream='#f1eee6',white='#fafafa',glass='#508399',dark='#46556a'
const ground=(x,z)=>altitude(x,z)-78
const pick=list=>list[Math.floor(rand()*list.length)]
let owner=''
function box(x,z,w,d,h,y,color,angle=0,leaf=false){
  const key=leaf?'leaf':owner
  if(!blocks.has(key))blocks.set(key,[])
  const obj=new T.Object3D()
  obj.position.set(x,y+h/2,z);obj.rotation.y=angle;obj.scale.set(w,h,d)
  obj.updateMatrix()
  blocks.get(key).push([obj.matrix,color])
}
function bake(){
  for(const [id,items] of blocks){
    const mat=new T.MeshLambertMaterial({flatShading:true})
    const mesh=new T.InstancedMesh(id==='leaf'?crown:base,mat,items.length)
    items.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
    mesh.castShadow=true;mesh.receiveShadow=true;mesh.name=id
    city.add(mesh)
  }
  blocks.clear()
}
function rim(x,z,w,d,y,col=white){
  box(x,z,w+.4,d+.4,.48,y,col)
  box(x,z,w-1,d-1,.2,y+.48,'#cacbc5')
  for(const s of [-1,1]){
    box(x+s*w/2,z,.32,d,.96,y,col)
    box(x,z+s*d/2,w,.34,.96,y,col)
  }
}
function machinery(x,z,w,count,y){
  for(let i=0;i<count;i++){
    const a=x+(i%w)*2.45,b=z+Math.floor(i/w)*2.45
    box(a,b,2,2,1.25,y,'#c4cdd0')
    box(a,b,2.06,2.06,.16,y+1.25,'#f6f5f1')
    box(a,b,1.2,1.2,.1,y+1.41,'#818d99')
  }
}
function face(x,z,w,d,floors,y,style){
  const palette=style==='lab'?['#508095','#73a4b8','#3b647c','#9fb9c0']:['#517d92','#80abb5','#426b80','#62899d']
  const height=style==='lab'?4.05:3.8,strip=style==='bio'
  const size=style==='lab'?3.15:2.65
  for(const side of [-1,1])for(const axis of [0,1]){
    const length=axis?d:w,n=Math.floor(length/size),span=length/n
    const panel=(a,b,width,h,col,thick=.16)=>axis?box(x+side*w/2,z+a,thick,width,h,b,col):box(x+a,z+side*d/2,width,thick,h,b,col)
    for(let j=0;j<floors;j++){
      const bottom=y+height*j
      panel(0,bottom+.1,length+.35,.22,style==='lab'?dark:white,.45)
      if(axis===0&&style==='lab'&&w<24)continue
      for(let i=0;i<n;i++){
        const a=(i+.5)*span-length/2
        panel(a,bottom+(strip?1:.63),span*(strip?.95:style==='lab'?.53:.81),strip?1.76:2.62,pick(palette))
        panel(a,bottom+(strip?2.1:2.32),span*(strip?.96:.78),.095,strip?cream:dark,.26)
      }
    }
  }
}
function sign(x,z,y,width,label,angle=0){
  const c=canvas(1024,128)
  c.fillStyle='#f8f8f6';c.fillRect(0,0,1024,128);c.fillStyle='#931336'
  c.textAlign='center';c.font='bold 75px sans-serif';c.fillText(label,512,92,980)
  const mesh=new T.Mesh(new T.PlaneGeometry(width,width/8),new T.MeshBasicMaterial({map:texture(c)}))
  mesh.position.set(x,y,z);mesh.rotation.y=angle;mesh.name=owner;city.add(mesh)
}
function lab(){
  owner='future'
  for(const [x,z,w,d] of [[-125,57,20,60],[-96,25,52,20]]){
    box(x,z,w,d,29,-2,'#677181');face(x,z,w,d,6,2.65,'lab')
    box(x,z,w+.3,d+.3,3.5,27,cream);rim(x,z,w,d,30.5,dark)
  }
  box(-117,32,11,12,29,2,'#396475')
  for(let j=0;j<7;j++)box(-117,32,11.3,12.3,.3,3+j*4, dark)
  for(let j=0;j<6;j++)box(-122+j*2,38,.13,.15,27,3,'#97c0cd')
  box(-125,84,20.45,8,30,2,'#414b5b');box(-114.7,84,.6,5,26,4,glass)
  box(-124,88.1,8,.28,27,3,'#688da2')
  for(let j=0;j<8;j++)box(-127.5+j,88.3,.1,.3,27,3,dark)
  for(let i=0;i<7;i++)box(-124,88.3,8,.3,.32,3+i*4,dark)
  box(-124,88.3,9,.4,2.7,29.3,cream)
  box(-118,88.1,3,.5,30,2,'#2d4153')
  box(-106,37,12,5,.64,6,dark);box(-106,35.5,9,1,4,2.5,'#345563')
  box(-129,49,7,15,3,31.2,cream);box(-95,20,17,6,2,31.2,'#aab7bf')
  machinery(-121,43,2,22,31.2);machinery(-109,28,14,28,31.2)
  box(-126,71,10,8,2.2,31.2,'#aab6ba')
  sign(-95,35.22,28.7,24,'KU   정몽구 미래의학관')
}
function headquarters(){
  owner='hq'
  const x=-84,z=99
  box(x,z,26,37,10,-4,cream)
  box(x,z,28,39,15.5,5,'#3c7985')
  box(x,z,23,34,6,-.5,'#385b6a')
  for(const s of [-1,1]){
    for(let i=-13;i<=13;i+=2)box(x+i,z+s*19.56,.16,.4,15.6,5,cream)
    for(let i=-18;i<=18;i+=2)box(x+s*14.04,z+i,.36,.14,15.6,5,cream)
    for(let j=0;j<4;j++)box(x,z,28.5,39.5,.32,5+j*3.88,'#92b7ba')
  }
  box(-72,85,6,12,22.5,-1,'#e2e0dc')
  for(let i=0;i<13;i++)box(-72,85,6.2,12.3,.25,1+i*1.55,'#97a6ac')
  rim(x,z,28,39,20.5);box(-76,88,7,9,3,21.2,cream)
  box(-68,97,6,7,.5,4.6,glass)
  for(let i=0;i<3;i++)box(-93+i*6,101,3,24,1,21.2,'#89ad5c')
  box(-86,112,14,3,1,21.2,'#90b465')
  machinery(-78,96,2,7,21.2)
}
function eastern(){
  owner='bio'
  box(-29,69,21,52,35,-7,cream);face(-29,69,21,52,7,1,'bio')
  rim(-29,69,21,52,28)
  box(-36,89,8,10,31,0,white);box(-22,47,8,10,31,0,white)
  for(let i=0;i<25;i++)box(-36,89,8.25,10.25,.23,i*1.14,'#99a7ad')
  box(-29,68,10,28,.7,28.65,'#98b66b');machinery(-36,49,2,12,28.7)
  box(-19,70,1,28,3,28.4,white)
  sign(-18.45,70,30,24,'KU   고려대학교 메디사이언스파크',Math.PI/2)
  box(-42,72,5,8,.6,6,glass)
  owner='truth'
  box(-34,114,45,21,24,-5,'#e8e2d8');face(-34,114,45,21,5,-.3,'other')
  rim(-34,114,45,21,19)
  box(-34,114,42,18,.18,19.7,'#d4a889')
  box(-33,125,8,4,.4,4,'#8199a9');box(-33,124.5,6,.5,4,0,glass)
  box(-17,109,8,9,2,19.8,'#98b9aa');machinery(-36,108,6,12,19.9)
  for(let i=0;i<8;i++)box(-51+i*4,121,3,1.5,1.2,19.9,'#89ae6d')
  owner=''
}
function tree(x,z,r,color){
  const y=ground(x,z),h=r*1.95
  box(x,z,r*.19,r*.19,h+.7,y-.7,'#9b8772')
  const shade=color||pick(['#5eab74','#9bc562','#6eb66f','#b5cf66','#499378','#83bb58','#97c96c'])
  box(x,z,r,r*1.15,r,y+h-r*.5,shade,rand()*6,true)
  box(x+r*.46,z+.1,r*.72,r*.68,r*.89,y+h*.53,shade,rand()*6,true)
}
function grove(){
  for(let i=0;i<1800;i++){
    const x=rand()*510-325,z=rand()*420-140
    if(z>165+.41*x&&z<240+.41*x||z>1&&z<192&&x>-139&&x<148)continue
    if(x<-150&&z<100&&z>-10||x>125&&x<180&&z<200)continue
    tree(x,z,1.5+rand()*2.7,pick(['#a4c9a2','#bfd795','#87bb95','#bcce95']))
  }
  for(let i=0;i<85;i++)tree(-142+rand()*5,rand()*92+10,2+rand()*2)
  for(let i=0;i<76;i++)if(i<8||i>12)tree(-134+i*2.25,170+.41*(-134+i*2.25)+rand()*4,1.9+rand()*1.7)
  for(let i=0;i<36;i++)tree(-131+i*3.5,7+rand()*5,2.4+rand()*1.7)
  for(let i=0;i<14;i++)tree(-8,45+i*6,2+rand())
  for(let i=0;i<10;i++)tree(-61,11+i*3.6,2+rand()*1.7)
  for(let i=0;i<13;i++)tree(-55+i*4.6,35,2+rand()*1.5)
  for(let i=0;i<13;i++)tree(-103+i*2.9,76,1.6+rand()*.7,i%5===0?'#ecacbd':null)
  for(let i=0;i<7;i++)tree(-102,82+i*5,1.8+rand())
  for(let i=0;i<7;i++)tree(-94+i*4,121,2.2+rand())
  for(let i=0;i<6;i++)tree(-60,99+i*5,1.8+rand())
  for(const x of [-109,-70,-53,-47])for(const z of [45,53,63,68])tree(x,z,2.2)
}
function car(x,z,angle,y=ground(x,z)){
  const col=pick(['#ececec','#617383','#fffdfa','#b7c2cc','#3f5d79','#f7f4f0','#a75b50'])
  box(x,z,1.83,4.32,.82,y+.12,col,angle)
  box(x,z,1.62,2.94,.52,y+.87,'#456172',angle)
  box(x,z,1.64,1.83,.17,y+1.38,col,angle)
}
function street(){
  const a=-Math.atan(.41)
  for(const [x,z,n,vertical] of lots)for(let i=0;i<n;i++){
    if(rand()<.7)car(x+(vertical?0:i*2.55),z+(vertical?i*2.55:0),vertical?Math.PI/2:0)
  }
  for(const offset of [201,216]){
    box(0,offset,830,13.4,2,7,'#bbc3c9',a)
    box(0,offset,830,12.6,.15,9,'#99a5ae',a)
    for(const sign of [-1,1])box(0,offset+sign*6.85,830,.46,1,9,white,a)
    for(let x=-320;x<320;x+=8)for(const s of [-1,1])box(x,x*.41+offset+s*2,4,.21,.08,9.15,white,a)
    for(let x=-320;x<320;x+=32)box(x,x*.41+offset,3,4,24,-17,'#b7c2cd',a)
    for(let i=0;i<24;i++){const x=-270+i*20+rand()*12;car(x,x*.41+offset+pick([-4,0,4]),a+Math.PI/2,9.2)}
  }
  for(const x of [-107,-102])box(x,146+.41*(x+104),.22,.22,3,ground(x,146),'#456170')
  box(-104.5,146,7,2.5,.36,ground(-104,146)+3,'#458eb1',a)
}
function details(){
  for(let j=0;j<6;j++)for(let i=0;i<3;i++){
    const x=-166-i*14+j*1.9,z=-4+j*14
    if(z>92+.41*x)continue
    box(x,z,9+rand()*4,10,12+rand()*6,ground(x,z)-4,'#e4eaec',.18)
  }
  for(let i=0;i<20;i++)tree(-140+rand()*6,19+rand()*66,2+rand()*2.2)
  for(let i=0;i<10;i++)tree(-134+i*3.8,92+i*2,2.2+rand()*.6)
  for(const [x,z] of [[-99,42],[-82,42],[-55,46],[-68,67],[-46,81],[-104,103],[-82,121],[-58,134],[-17,137]]){
    const y=ground(x,z)
    box(x,z,.26,.26,4.7,y-.22,dark)
    box(x,z,.66,.66,.8,y+4.4,cream);box(x,z,.85,.85,.16,y+5.2,dark)
    for(const s of [-1,1])box(x+2*s,z,2.8,.94,.56,y,'#af7853')
  }
  for(let i=0;i<18;i++){
    const x=-93+rand()*10,z=90+rand()*21
    box(x,z,1.25,1.15,1.7,21.5,pick(['#7fa444','#a5b852','#658e45']),rand(),true)
  }
  for(let j=0;j<9;j++)tree(-37+j*3,39,1.4+rand()*.75)
}
function surroundings(){
  for(let i=-14;i<10;i++)for(let j=-10;j<14;j++){
    const x=i*21+rand()*6,z=j*21+rand()*5
    if(x>-149&&x<150&&z>-101&&z<210||z>110+.41*x&&z<235+.41*x)continue
    if(x<-140&&x>-172&&z<78&&z>0||rand()<.32)continue
    const h=6+rand()*13,y=ground(x,z)
    box(x,z,10+rand()*7,10+rand()*6,h+5,y-5,pick(['#ecf0ef','#f7f7f7','#e0e9ec']),.12)
  }
  for(const [x,z,w,d,h,a] of [[10,-1,86,16,16,.41],[-24,-66,76,22,16,.42],[-43,17,16,17,13,.41],[120,145,34,65,14,-.02],[85,4,15,29,13,.41]]){
    const y=ground(x,z)+h
    box(x,z,w,d,h+10,y-h-10,'#e9e7de',a)
    for(let j=1;j<=4;j++)box(x,z,w+.3,d+.3,1.55,y-j*3.2,'#a2b4bd',a)
    box(x,z,w-1,d-1,.45,y,'#adc7bf',a)
    for(let i=1;i<w/3;i++)box(x+(i*3-w/2)*Math.cos(a),z-(i*3-w/2)*Math.sin(a),.54,d+.52,h,y-h,cream,a)
  }
}
export function models(){
  lab();headquarters();eastern();street();grove();surroundings();details();bake()
  return city
}
