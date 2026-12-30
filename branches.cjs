const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:process.env.BROWSER||'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await b.newPage({viewport:{width:960,height:600}})
 page.setDefaultTimeout(10000)
 page.on('pageerror',e=>console.log(e.message.slice(0,400)))
 await page.goto(require('url').pathToFileURL(require('path').resolve('../학생총회 시뮬레이션.html')).href)
 const click=t=>page.getByText(t,{exact:true}).first().click(),press=k=>page.keyboard.press(k),expect=t=>page.getByText(t,{exact:true}).first().waitFor()
 const phase=async t=>{await press('Enter');await expect(t);console.log(t)}
 await click('환경설정');await page.locator('select').last().selectOption('1');await click('확인');await click('학생총회 참가하기')
 await press('t');await page.locator('.clock').filter({hasText:'수동 진행'}).waitFor()
 await press('Enter');await press('t')
 await page.getByText('출석 집계',{exact:true}).waitFor({timeout:26000})
 console.log('Timer resumed and advanced')
 await phase('정족수 미달');await phase('조용한 참관인');await click('처음으로')
 await click('환경설정');await page.locator('select').last().selectOption('2');await click('확인');await click('학생총회 참가하기')
 await press('Enter');await phase('출석 집계');await phase('정회 · 인증 지연');await phase('성원 보고')
 await press('f');await page.waitForTimeout(450);await press('f')
 await page.keyboard.down('a');await page.waitForTimeout(1800);await page.keyboard.up('a')
 assert.match(await page.locator('.caption small').innerText(),/학생/)
 await press('f');await page.waitForTimeout(500);await press('f');await page.waitForTimeout(300)
 await press('Escape');await click('처음으로');await click('퇴장하기');await click('학생총회 참가하기');await page.waitForTimeout(700)
 await page.keyboard.down('Shift');await page.keyboard.down('w')
 await page.waitForFunction(()=>document.querySelector('.caption small')?.textContent.includes('연단'),null,{timeout:22000})
 await page.waitForTimeout(900);await page.keyboard.up('w');await page.keyboard.up('Shift')
 assert.match(await page.locator('.caption small').innerText(),/연단/)
 await page.screenshot({path:'previewstage.jpg'})
 await press('e');console.log(await page.locator('h2').innerText())
 }finally{await b.close()}
})()





