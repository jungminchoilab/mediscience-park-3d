import grid from './heights.json'
export const groups = [
  ['전체','all','#9b1238'],['연구·교육','cap','#a3103d'],['행정·지원','office','#5164b6'],
  ['교통·주차','bus','#097c94'],['야외 공간','tree','#23805a']
]
export const nodes = {
  future:[-106,38], bio:[-42,72], hq:[-67,96], truth:[-33,127],
  plaza:[-87,57], park:[-48,138], stop:[-104,146], entry:[-112,119],
  corner:[-103,48], garden:[-104,57], stair:[-63,72], landing:[-63,85],
  east:[-49,72], join:[-63,96], lot:[-63,125], south:[-63,137],
  walk:[-86,127], buswalk:[-114,142], steps:[-112,130], front:[-33,138],
  court:[-63,57], side:[-87,72], side2:[-104,72], side3:[-112,90]
}
export const streets = [
  'stop buswalk steps entry walk lot south park front truth','entry side3 side2 garden',
  'future corner garden plaza court stair east bio','plaza side side2','side stair landing join lot','join hq'
]
export const wings = {
  west:{letter:'A',side:'내부순환로 쪽',sideEn:'Inner Ring Road',x:-125,z:61,roof:29.5},
  north:{letter:'B',side:'동화바이오관 쪽',sideEn:'Dongwha Bio Hall',x:-91,z:25,roof:29.5}
}
export const rooms = {
  future: [
    {location:'328호',wing:'west',name:'최정민 교수 연구실'},
    {location:'306호',wing:'north',name:'최정민 교수 학생 연구실'},
    {location:'3층 A윙',wing:'west',name:'최정민 교수 실험실'}
  ],
  hq: [{location:'228호',name:'최정민 교수 학생 연구실'}]
}
export const places = [
  ['future','정몽구 미래의학관',1,-103,26,28,'flask','백신혁신센터 호림관 정몽구관','두 동이 중앙 광장을 감싸는 연구동입니다. 백신혁신센터는 5층에 있습니다.','https://vick.korea.ac.kr/kr/intro/contact.html'],
  ['bio','동화바이오관',1,-29,68,31,'dna','정의관 여성의학사연구소 출판문화원','바이오 기업과 연구기관이 입주해 있습니다. 여성의학사연구소는 526호에 있습니다.','https://www.kumc.or.kr/kr/institution/medical-research/tenant/intro.do'],
  ['hq','의료원본부',2,-84,102,21,'office','고려대학교의료원 정보관 보건과학정보관 본관 원격강의실','중앙 광장 남쪽의 유리 외벽 건물입니다. 의료원 행정 부서와 원격강의실이 있습니다.','https://www.kumc.or.kr/'],
  ['truth','진리관',1,-32,116,19,'cap','고려사이버대학교 반도체 KI-STAR','동화바이오관 남쪽에 자리한 교육동입니다. 고려사이버대학교 정릉캠퍼스와 KI-STAR 센터가 있습니다.','https://kistar.korea.ac.kr/sub1_6.php'],
  ['park','주차장',3,-48,141,1,'park','주차 진리관 앞','진리관 앞 지상 주차 구역입니다. 방문 차량의 출입과 주차 가능 여부는 방문 부서에 문의하세요.'],
  ['stop','청덕초등학교입구',3,-104,147,3,'bus','청덕초등학교 앞 정류장 버스 대중교통 171 1213 7211','정릉로의 캠퍼스 쪽 버스 정류장입니다. 정릉역에서 올 때는 숭덕초등학교 정류장에서 171번 또는 1213번을 이용할 수 있습니다.','https://kistar.korea.ac.kr/sub1_6.php'],
  ['plaza','중앙 광장',4,-87,57,1,'tree','정원 광장 휴게공간','정몽구 미래의학관과 의료원본부 사이의 야외 공간입니다. 이 지도에서는 위치를 쉽게 찾도록 중앙 광장으로 표기했습니다.'],
  ['entry','정릉로 방면 입구',3,-112,119,1,'door','정문 출입구 진입로 계단','정릉로에서 의료원본부 서쪽으로 이어지는 연결 지점의 추정 위치입니다. 출입 가능 여부와 실제 진입로는 현장 안내를 확인하세요.']
].map(([id,name,group,x,z,roof,icon,alias,desc,url])=>({id,name,group,x,z,roof,icon,alias,desc,url}))
export const byId=Object.fromEntries(places.map(p=>[p.id,p]))
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const mix=(a,b,t)=>a+(b-a)*clamp(t,0,1)
function ground(x,z){
  const u=clamp((x+460)/5,0,159.99),v=clamp((z+320)/5,0,159.99)
  const i=Math.floor(u),j=Math.floor(v)
  const row=r=>mix(grid[r][i],grid[r][i+1],u-i)
  return mix(row(j),row(j+1),v-j)
}
export function altitude(x,z){
  let h=ground(x,z)
  const boundary=Math.min((x+151)/14,(z-1)/14,(x*.41+175-z)/13,(8-x)/12)
  const base=80.8-clamp((z-71)/15,0,1)*3.2-clamp((x+120)/135,0,1)*.6
  h=mix(h,base,boundary)
  h=mix(h,71,Math.min((x+3)/11,(z-27)/14,(102-x)/14,(190-z)/13))
  return mix(h,74-x*.028,Math.min((z-.41*x-167)/11,(230-z+.41*x)/17))
}
export function pathBetween(start,end){
  const costs={[start]:0},prev={},remaining=new Set(Object.keys(nodes))
  while(remaining.size){
    const a=[...remaining].sort((a,b)=>(costs[a]??Infinity)-(costs[b]??Infinity))[0]
    if(a===end)break
    remaining.delete(a)
    for(const line of streets){
      const ids=line.split(' '),i=ids.indexOf(a)
      if(i<0)continue
      for(const b of [ids[i-1],ids[i+1]].filter(Boolean)){
        const cost=costs[a]+distance(nodes[a],nodes[b])
        if(cost<(costs[b]??Infinity)){costs[b]=cost;prev[b]=a}
      }
    }
  }
  const path=[end]
  while(prev[path[0]])path.unshift(prev[path[0]])
  return path.map(id=>nodes[id])
}
export const distance=([x,z],[u,v])=>Math.hypot(u-x,v-z)
export function samplePath(path){
  let length=0
  const points=[]
  path.slice(1).forEach(([u,v],i)=>{
    const [x,z]=path[i],d=distance(path[i],path[i+1]),n=Math.ceil(d)
    for(let k=i?1:0;k<=n;k++){
      const a=mix(x,u,k/n),b=mix(z,v,k/n)
      points.push({x:a,z:b,h:altitude(a,b),s:length+d*k/n})
    }
    length+=d
  })
  return points
}
