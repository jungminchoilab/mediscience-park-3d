const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const url=process.argv[2]||pathToFileURL('../docs/index.html').href
async function checkOverview(page){
  await page.locator('[data-wing=west] .guide-title').waitFor()
  assert.deepEqual(await page.locator('.guide-title .wing-tag:visible').allInnerTexts(),['A윙','B윙'])
  await page.click('[data-lang=en]')
  await page.locator(".guide-title .wing-tag").first().waitFor()
  assert.deepEqual(await page.locator('.guide-title .wing-tag:visible').allInnerTexts(),['Wing A','Wing B'])
  assert.equal(await page.locator('.guide-room:visible').count(),4)
  assert.equal(await page.locator('html').getAttribute('lang'),'en')
  assert(!/[가-힣]/.test((await page.locator('body').innerText()).replace('한','')))
  await page.click('[data-wing=north] .guide-room')
  assert.match(await page.innerText('#panel h2'),/Wing B/)
  assert.match(await page.innerText('.directory .match'),/306/)
  await page.click('[data-lang=ko]')
  assert.match(await page.innerText('#panel h2'),/B윙/)
  assert.match(await page.innerText('.room-pin'),/306호/)
}
async function checkRoute(page){
  await page.click('#route')
  await page.click('[data-lang=en]')
  assert.equal(await page.inputValue('#end'),'future')
  assert.match(await page.innerText('#panel h2'),/Walking route/)
  assert.deepEqual(await page.locator('.endpoint').allInnerTexts(),['Start','End'])
  await page.click('#swap')
  await page.click('[data-lang=ko]')
  assert.equal(await page.inputValue('#start'),'future')
  assert.match(await page.innerText('#height'),/지면 고도/)
  await page.click('#fit')
}
async function checkSearch(page){
  await page.click('[data-lang=en]')
  for(const [query,count] of [['Wing A',2],['B윙',1],['최정민',4],['Choi Lab',4],['Student Office',2],['Room 328',1]]){
    await page.fill('#query',query)
    assert.equal(await page.locator('#results button').count(),count,query)
  }
  await page.click('#results button')
  assert.match(await page.innerText('#panel h2'),/Wing A/)
  assert.match(await page.innerText('.directory .match'),/Jungmin Choi/)
  assert(await page.locator('#panel').evaluate(p=>p.scrollWidth<=p.clientWidth))
  await page.click('#help')
  assert.match(await page.innerText('#guide'),/Wing B/)
  await page.click('#tabs button:last-child')
  assert.match(await page.innerText('#guide'),/Jeongneung Campus/)
  await page.click('#dismiss')
}
async function run(browser,width,height){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'})
  page.setDefaultTimeout(6000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(url)
  await checkOverview(page)
  await checkRoute(page)
  await checkSearch(page)
  await page.goto(url+'?lang=en')
  await page.waitForSelector('.guide-room')
  assert.equal(await page.locator('[data-lang=en]').getAttribute('aria-pressed'),'true')
  assert.deepEqual(errors,[])
  await page.close()
  console.log(width,'한영 전환, 윙별 안내, 경로 유지 및 검색 통과')
}
;(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
  try{for(const [width,height] of [[1366,800],[390,844],[320,568]])await run(browser,width,height)}
  finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
