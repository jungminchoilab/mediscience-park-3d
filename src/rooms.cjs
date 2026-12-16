const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const url=process.argv[2]||pathToFileURL('../docs/index.html').href
const future='정몽구 미래의학관'
const address=location=>({'328호':'A윙 · 328호','306호':'B윙 · 306호'}[location]||location)
const checks=[
  ['정몽구관 328호',future,'328호','최정민 교수 연구실'],
  ['최정민 교수 연구실',future,'328호','최정민 교수 연구실'],
  ['306',future,'306호','최정민 교수 학생 연구실'],
  ['의료원본부 228호','의료원본부','228호','최정민 교수 학생 연구실'],
  ['정몽구관 3층 A윙',future,'3층 A윙','최정민 교수 실험실'],
  ['실험실',future,'3층 A윙','최정민 교수 실험실']
]
async function verifyRoom(page,[query,building,location,name]){
  await page.fill('#query',query)
  const result=page.locator('#results button')
  assert.equal(await result.count(),1,query)
  assert.equal(await result.locator('small').innerText(),building+' · '+address(location))
  await result.click()
  await page.locator('.room-pin').waitFor()
  assert.equal(await page.locator('.room-pin').innerText(),location+' · '+name)
  assert.equal(await page.locator('.directory .match dt').innerText(),address(location))
  assert.equal(await page.locator('.directory .match dd').innerText(),name)
  assert.equal(await page.locator('.directory dd').count(),building===future?3:1)
}
async function verifySearch(page,width){
  await page.fill('#query','최정민')
  assert.deepEqual(await page.locator('#results small').allInnerTexts(),[
    future+' · A윙 · 328호',future+' · B윙 · 306호',future+' · 3층 A윙','의료원본부 · 228호'
  ])
  await page.fill('#query','학생 연구실')
  assert.deepEqual(await page.locator('#results small').allInnerTexts(),[future+' · B윙 · 306호','의료원본부 · 228호'])
  await page.locator('#results button').last().click()
  await page.locator('#route').click()
  assert.equal(await page.inputValue('#end'),'hq')
  await page.locator('#fit').click()
  await page.fill('#query','정몽구관')
  await page.keyboard.press('Enter')
  assert.deepEqual(await page.locator('.directory dt').allInnerTexts(),['A윙 · 328호','B윙 · 306호','3층 A윙'])
  assert.equal(await page.locator('.room-pin').count(),0)
  assert(await page.locator('#panel').evaluate(el=>el.scrollWidth<=el.clientWidth),width)
}
async function verifyOverview(page){
  const rows=page.locator('.guide-room:visible')
  await rows.first().waitFor()
  assert.equal(await rows.count(),4)
  const west=page.locator('[data-wing=west] .guide-room b')
  assert.deepEqual(await west.allTextContents(),['328호','3층 A윙'])
  assert.equal(await page.locator('[data-wing=north] .guide-room b').innerText(),'306호')
  assert.equal(await page.locator('[data-wing=hq] .guide-room b').innerText(),'228호')
  for(const i of [0,2,4,3]){
    const [,building,location,name]=checks[i]
    const row=rows.filter({hasText:location})
    const group=page.locator('.room-guide').filter({hasText:location})
    assert((await group.locator('.guide-title').innerText()).includes(building))
    assert.equal(await row.locator('span').textContent(),name)
    await row.click()
    assert.equal(await page.locator('.directory .match dt').innerText(),address(location))
    assert.equal(await page.locator('.directory .match dd').innerText(),name)
    await page.locator('#close').click()
    await rows.first().waitFor()
  }
}
async function run(browser,width,height){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'})
  page.setDefaultTimeout(8000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(url)
  await verifyOverview(page)
  for(const item of checks)await verifyRoom(page,item)
  await verifySearch(page,width)
  await verifyRoom(page,checks[0])
  await page.waitForTimeout(450)
  await page.screenshot({path:'rooms-'+width+'.jpg',quality:92})
  assert.deepEqual(errors,[])
  console.log(width,'호실 표기, 검색, 건물 경로 검사 통과')
  await page.close()
}
;(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
  try{for(const [width,height] of [[1366,800],[390,844],[360,670]])await run(browser,width,height)}
  finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
