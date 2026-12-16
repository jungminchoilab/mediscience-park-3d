const fs=require('fs')
const read=f=>fs.readFileSync(f,'utf8')
const script=require('esbuild').buildSync({entryPoints:['main.js'],bundle:true,write:false,minify:true,legalComments:'none',target:'es2020'}).outputFiles[0].text
const html=read('page.html').replace('/*CSS*/',()=>read('style.css')).replace('/*JS*/',()=>script.replaceAll('</script','<\\/script')).replace('LICENSE',()=>read('node_modules/three/LICENSE'))
fs.writeFileSync('../docs/index.html',html)
