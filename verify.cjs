const {chromium}=require('playwright')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
try{
const page=await browser.newPage({viewport:{width:1280,height:760}})
page.on('pageerror',e=>console.log('error',e.message.slice(0,600)));page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,250))})
await page.goto(require('url').pathToFileURL(require('path').resolve('../학생총회 시뮬레이션.html')).href)
const wait=t=>page.waitForTimeout(t),shot=async name=>{await wait(1500);await page.screenshot({path:'preview'+name+'.jpg',quality:88})}
await wait(3000);await shot('menu')
const click=t=>page.getByText(t,{exact:true}).first().click({timeout:5000}),press=async k=>{await page.keyboard.press(k);await wait(120)}
await click('학생총회 참가하기');await shot('game')
for(let i=0;i<95;i++){
 const phase=await page.locator('.status b').textContent({timeout:3000});console.log(phase)
 if(phase==='자유발언'&&!(await page.locator('.caption strong').innerText()).includes('나')){await press('Space');await page.locator('textarea').fill('찬성합니다. 비용 부담을 줄이기 위해 예산 검토가 필요합니다.',{timeout:3000});await click('발언하기');await press('Enter');await press('Enter');await press('Enter')}
 else if(phase==='전자 표결'){await press('1')}
 else if(phase==='폐회'){await press('Enter');break}
 else await press('Enter')
}
await page.locator('.record').nth(2).waitFor({timeout:5000})
console.log(await page.locator('body').innerText())
await shot('result')
}finally{await browser.close()}
})()


