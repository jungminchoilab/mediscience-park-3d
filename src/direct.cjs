const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
for(const enabled of [true,false]){
 const browser=await chromium.launch({channel:'chrome',args:[enabled?'--enable-unsafe-swiftshader':'--disable-webgl']})
 try{
 const p=await browser.newPage({viewport:{width:1400,height:860},hasTouch:true,offline:true})
 p.setDefaultTimeout(5000)
 p.on('pageerror',e=>console.log(e.message))
 await p.goto('file://'+require('path').resolve('../docs/index.html'))
 await p.waitForTimeout(1400)
 if(enabled)await p.screenshot({path:'final.jpg',quality:94})
 if(enabled)await p.mouse.click(513,324)
 else await p.locator('[data-building="future"] .guide-title').tap()
 await p.locator('#route').waitFor()
 assert.match(await p.locator('#panel').innerText(),/정몽구/)
 await p.locator('#route').tap()
 await p.waitForTimeout(680)
 await p.locator('#graph').hover()
 assert.match(await p.locator('#height').innerText(),/지점/)
 await p.locator('#fit').click();await p.waitForTimeout(620)
 if(enabled)await p.locator('[data-mode="3d"]').click()
 await p.locator('#query').fill('백신')
 await p.locator('#results button').tap()
 assert.match(await p.locator('#panel').innerText(),/백신/)
 console.log('직접 선택, 그래프, 검색, 오프라인 검사 통과. WebGL',enabled)
 }finally{await browser.close()}
}
})()
