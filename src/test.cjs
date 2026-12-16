const {chromium}=require('playwright')
const assert=require('node:assert').strict
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
for(const [width,height] of [[1366,800],[390,844],[768,1024],[360,670]]){
const mobile=width<700
const page=await browser.newPage({viewport:{width,height},hasTouch:mobile})
page.setDefaultTimeout(4500)
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
await page.goto('file://'+require('path').resolve('../docs/index.html'))
const wait=()=>page.waitForTimeout(650)
const see=async name=>{await wait();await page.screenshot({path:name+width+'.jpg',quality:88})}
const click=async s=>page.locator(s).first().click()
const pins=async()=>console.log(width,await page.locator('.pin:visible').allTextContents())
await wait();await pins()
await click('#menu')
assert.equal(await page.locator('#results button').count(),8)
await page.fill('#query','정보관'); await page.keyboard.press('Enter')
await see('place')
assert.match(await page.locator('#panel').textContent(),/의료원본부/)
await click('#route');await see('route')
await click('#swap');assert.equal(await page.inputValue('#end'),'stop')
await page.selectOption('#end','future');await see('route2')
await click('#close');await click('#fit');await wait()
await click('[data-mode="terrain"]');await click('[data-factor="2"]');await page.mouse.move(width/2,height/2);await see('hill')
await click('[data-mode="2d"]');await see('flat')
await click('#settings');await click('#names');await click('#hideOptions')
await wait();assert.equal(await page.locator('.pin:visible').count(),0)
await click('nav button:nth-child(4)');await wait();await pins()
await click('nav button:first-child');await click('[data-mode="3d"]');await click('#fit');await wait()
await click('#in');await click('#out');await click('#rotate')
await page.mouse.move(150,340);await page.mouse.down();await page.mouse.move(225,367,{steps:4});await page.mouse.up();await click('#rotate')
await click('#help');await page.keyboard.press('Escape')
await click('#credits');await click('#dismiss');assert.deepEqual(errors,[])
console.log(width,'OK');await page.close()
}
}finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
