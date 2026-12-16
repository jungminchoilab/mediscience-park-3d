import {groups,wings} from './data'

export let english=new URLSearchParams(location.search).get('lang')==='en'
export const t=(ko,en)=>english?en:ko
const categories=['All','Research','Admin','Transport','Outdoors']
export const categoryName=i=>t(groups[i][0],categories[i])
const buildings={
  future:['Chung Mong-Koo Future Medicine Building','Two wings surround the central plaza. The Vaccine Innovation Center is on the fifth floor.','Vaccine Innovation Center Horim Hall Chung Mong Koo'],
  bio:['Dongwha Bio Hall','This building houses biotech companies and research institutes. The Institute for the History of Women’s Medicine is in Room 526.','Donghwa Bio Building'],
  hq:['Medical Center HQ','This glass-fronted building south of the plaza houses administrative offices and a distance learning classroom.','KUMC headquarters'],
  truth:['Jilli Hall','This teaching building south of Dongwha Bio Hall houses Cyber University of Korea’s Jeongneung campus and the KI-STAR Center.','Jinri Hall Cyber University'],
  park:['Parking lot','Surface parking in front of Jilli Hall. Please check visitor access and parking with your host.','car park'],
  stop:['Cheongdeok Elementary School','The bus stop on the campus side of Jeongneung-ro. From Jeongneung Station, take bus 171 or 1213 at Sungdeok Elementary School.','bus stop'],
  plaza:['Central Plaza','An outdoor space between the Future Medicine Building and Medical Center HQ. The name is used for orientation on this map.','garden'],
  entry:['Jeongneung-ro entrance','Approximate access point from Jeongneung-ro west of Medical Center HQ. Follow posted signs for access and directions.','gate stairs']
}
export const placeName=p=>t(p.name,buildings[p.id][0])
export const shortName=p=>p.id==='future'?t(p.name,'Future Medicine'):placeName(p)
export const description=p=>t(p.desc,buildings[p.id][1])
export const placeAliases=p=>[p.name,...p.alias.split(' '),buildings[p.id][0],buildings[p.id][2],...(p.id==='future'?['Future Medicine']:[]),groups[p.group][0],categories[p.group]]
const offices={
  '328호':['328','Prof. Jungmin Choi’s Office','Prof. Choi’s Office'],
  '306호':['306','Choi Lab Student Office','Choi Student Office'],
  '228호':['228','Choi Lab Student Office','Choi Student Office'],
  '3층 A윙':['3F · A','Prof. Jungmin Choi’s Laboratory','Choi Lab']
}
export const roomLabel=(room,short=false)=>t(room.name,offices[room.location][short?2:1])
export const roomNumber=room=>t(room.location,offices[room.location][0])
export const wingName=wing=>t(wing.letter+'윙','Wing '+wing.letter)
export const wingSide=wing=>t(wing.side,wing.sideEn)
export function roomAddress(room){
  const wing=wings[room.wing]
  if(!wing)return roomNumber(room)
  if(room.location==='3층 A윙')return t(room.location,'Wing A · 3F')
  return wingName(wing)+' · '+roomNumber(room)
}
export const wingTag=wing=>wing?'<strong class="wing-tag">'+wingName(wing)+'</strong>':''
export function roomAliases(room){
  const wing=wings[room.wing], [number,label,short]=offices[room.location]
  const names=[room.location,room.name,number,label,short,'Jungmin Choi','Choi Lab','Room '+number]
  if(wing)names.push(wing.letter+'윙','Wing '+wing.letter,wing.letter+' Wing',wing.side,wing.sideEn)
  if(number==='3F · A')names.push('3rd floor','3F','lab')
  return names
}

const originals=new WeakMap()
function localize(el,attribute){
  const key=attribute==='textContent'?'en':'en'+attribute[0].toUpperCase()+attribute.slice(1)
  if(!originals.has(el))originals.set(el,{})
  const saved=originals.get(el)
  saved[attribute]??=el[attribute]
  el[attribute]=t(saved[attribute],el.dataset[key])
}
export function applyLanguage(en){
  english=en
  document.documentElement.lang=en?'en':'ko'
  document.querySelectorAll('[data-en]').forEach(el=>localize(el,'textContent'))
  document.querySelectorAll('[data-en-title]').forEach(el=>{
    localize(el,'title')
    el.setAttribute('aria-label',el.title)
  })
  document.querySelectorAll('[data-lang]').forEach(el=>{
    const active=el.dataset.lang===document.documentElement.lang
    el.classList.toggle('active',active);el.setAttribute('aria-pressed',active)
  })
  const search=document.getElementById('query')
  search.placeholder=t('건물명, 호실, 연구실 검색','Search places or rooms')
  search.setAttribute('aria-label',t('장소 검색','Search places'))
  document.getElementById('map').setAttribute('aria-label',document.title)
  document.getElementById('filters').setAttribute('aria-label',t('장소 분류','Place categories'))
  document.getElementById('tilt').setAttribute('aria-label',t('지도 기울기','Map tilt'))
}
