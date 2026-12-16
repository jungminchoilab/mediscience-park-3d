const fs=require('fs')
const {strict:assert}=require('assert')
const {buildSync}=require('esbuild')
const output=buildSync({entryPoints:['data.js'],bundle:true,write:false,format:'cjs',platform:'node'}).outputFiles[0].text
const m={exports:{}}
new Function('module',output)(m)
const {nodes,places,pathBetween,samplePath}=m.exports
let checks=0
for(const a of places)for(const b of places){
 if(a===b)continue
 const path=pathBetween(a.id,b.id)
 assert.deepEqual(path[0],nodes[a.id])
 assert.deepEqual(path.at(-1),nodes[b.id])
 const points=samplePath(path)
 assert(points.every(p=>Number.isFinite(p.h)&&Number.isFinite(p.s)))
 assert(points.at(-1).s>0)
 const reverse=samplePath(pathBetween(b.id,a.id))
 assert(Math.abs(points.at(-1).s-reverse.at(-1).s)<1e-5)
 checks++
}
console.log('경로 검사 통과',checks)
