const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',args:['--enable-unsafe-swiftshader','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']})
 try{
 const page=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:390,height:844}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(8000)
 const resize=(width,height)=>page.setViewportSize({width,height})
 const shot=async name=>{await page.waitForTimeout(650);await page.screenshot({path:'previewM'+name+'.jpg',quality:86})}
 const tap=t=>page.getByText(t,{exact:true}).first().tap()
 await page.goto(require('url').pathToFileURL(require('path').resolve('../학생총회 시뮬레이션.html')).href)
 await page.waitForTimeout(1800);await shot('Home')
 await resize(844,390);await shot('Wide')
 await resize(568,320);await shot('Small');await resize(844,390)
 await tap('안건 선택');await page.locator('select').selectOption('1');await page.locator('.choice').first().tap()
 await tap('학생총회 참가하기');await page.locator('.pace').tap();await shot('Play')
 await tap('앉기');await tap('일어나기')
 await resize(390,844);await shot('Portrait')
 const box=await page.locator('.pad').boundingBox()
 const x=box.x+box.width/2,y=box.y+box.height/2
 const session=await page.context().newCDPSession(page)
 const send=(type,touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
 await send('touchStart',[{x,y,id:1},{x:210,y:320,id:2}])
 await send('touchMove',[{x:x-45,y,id:1},{x:255,y:315,id:2}])
 await page.waitForTimeout(900);await shot('Move')
 await send('touchEnd',[])
 await tap('대화');await page.getByLabel('닫기').tap()
 await page.getByLabel('일시정지').tap();await tap('계속하기')
 let recorded=false
 for(let i=0;i<40;i++){
 const phase=await page.locator('.status b').innerText()
 if(phase==='자유발언'&&!recorded){
 await resize(667,375);await shot('Speech')
 await tap('손들기')
 await tap('● 내 목소리 녹음')
 await page.getByText(/녹음 끝내기/).waitFor()
 await page.waitForTimeout(1000);await page.getByText(/녹음 끝내기/).tap()
 await page.locator('audio').waitFor()
 await tap('녹음으로 발언하기')
 await page.locator('.advance').tap();await page.locator('.advance').tap()
 await tap('손들기');await page.locator('textarea').fill('찬성합니다. 학생들의 부담을 줄이기 위해 필요합니다.');await tap('발언하기');recorded=true
 }else if(phase==='전자 표결'){await shot('Votes');await tap('찬성')}
 else if(phase==='폐회'){await page.locator('.advance').tap();break}
 else await page.locator('.advance').tap()
 }
 await tap('내 발언 다시 듣기')
 await page.getByText('▷ 다시 듣기').waitFor()
 await page.locator('audio').evaluate(el=>el.play())
 await page.waitForTimeout(300);assert.ok(await page.locator('audio').evaluate(el=>el.currentTime>0))
 assert.deepEqual(errors,[])
 console.log('Mobile touch scenario passed')
 }finally{await browser.close()}
})()
