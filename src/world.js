import * as T from 'three'
import {land,contours,relief} from './landscape'
import {models} from './models'
import {altitude,byId,clamp} from './data'
const el=document.querySelector('#map')
import {flatRenderer} from './flat'
const context=el.getContext('webgl2',{antialias:true,alpha:false})
export const supported=Boolean(context)
const renderer=supported?new T.WebGLRenderer({canvas:el,context}):null
if(renderer){
renderer.setClearColor(0xe1ecf2)
renderer.setPixelRatio(Math.min(devicePixelRatio,2))
}
const scene=new T.Scene(),camera=new T.OrthographicCamera(-150,150,100,-100,.1,1600)
const ray=new T.Raycaster(),target=new T.Vector3(),temp=new T.Vector3()
const ground=land(),city=models(),lines=contours(ground.geometry)
const natural=ground.material,tinted=relief(ground.geometry)
const sun=new T.DirectionalLight(0xfff2da,2.03)
sun.position.set(-165,290,190);sun.target.position.set(-65,0,80)
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-170,right:170,top:170,bottom:-170,near:1,far:620})
sun.shadow.normalBias=.22;sun.shadow.bias=-.00023;sun.shadow.radius=2
const fallback=supported?null:flatRenderer(el,natural,city)
let sampleLine=[]
if(renderer){
renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false
renderer.shadowMap.needsUpdate=true;renderer.shadowMap.type=T.PCFShadowMap
}
scene.add(ground,city,lines,sun,sun.target,new T.HemisphereLight(0xf4fbff,0xe1e6ef,1.92))
export const view={x:-67,z:71,zoom:1,yaw:.57,pitch:.73,mode:'3d',factor:1,contour:false}
export const mobile=()=>innerWidth<740
export function scale(){
  const width=mobile()?177:273
  return Math.min(innerWidth/width,innerHeight/187)*view.zoom
}
export function resize(){
  renderer?.setSize(innerWidth,innerHeight,false)
}
export function project(x,z,h=0){
  temp.set(x,(altitude(x,z)-78)*view.factor+h,z).project(camera)
  return [(temp.x+1)*innerWidth*.5,(1-temp.y)*innerHeight*.5]
}
export function render(){
  const {mode,x,z,pitch,yaw,factor}=view,isTerrain=mode==='terrain'
  const sx=innerWidth/scale()/2,sy=innerHeight/scale()/2
  Object.assign(camera,{left:-sx,right:sx,top:sy,bottom:-sy})
  camera.updateProjectionMatrix()
  target.set(x,mode==='3d'?6:0,z)
  const rad=mode==='2d'?Math.PI/2-.00001:pitch
  camera.position.setFromSphericalCoords(690,Math.PI/2-rad,yaw).add(target)
  camera.lookAt(target);camera.updateMatrixWorld()
  lines.visible=isTerrain||view.contour;city.visible=!isTerrain
  ground.material=isTerrain?tinted:natural
  lines.scale.y=ground.scale.y=factor
  ground.receiveShadow=!isTerrain
  if(fallback)fallback(view,scale(),sampleLine)
  else renderer.render(scene,camera)
}
export function pick(x,y,terrain=false){
  ray.setFromCamera({x:x*2/innerWidth-1,y:1-y*2/innerHeight},camera)
  if(terrain)return ray.intersectObject(ground)[0]?.point
  const hits=ray.intersectObjects(city.children.filter(m=>byId[m.name]),false)
  return hits[0]?.object.name
}
export function highlight(id){
  city.children.forEach(m=>{if(byId[m.name]&&m.material.emissive)m.material.emissive.set(m.name===id?0x54101c:0)})
}
const route=new T.Group()
scene.add(route)
export function drawRoute(samples){
  route.children.forEach(obj=>{obj.geometry.dispose();obj.material.dispose()})
  route.clear()
  sampleLine=samples
  if(!samples.length)return
  const coords=samples.map(({x,z,h})=>new T.Vector3(x,(h-78)*view.factor+.7,z))
  const curve=new T.CatmullRomCurve3(coords)
  for(const [radius,color,order] of [[1.04,0xffffff,10],[.67,0xa3073c,11]]){
    const geo=new T.TubeGeometry(curve,Math.max(45,coords.length),radius,8,false)
    const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color,depthTest:false,depthWrite:false}))
    mesh.renderOrder=order;route.add(mesh)
  }
}
resize()
