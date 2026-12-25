const {chromium}=require(process.env.PLAYWRIGHT||'playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const url=pathToFileURL(__dirname+'/index.html').href
const film=require('node:fs').existsSync(__dirname+'/film.js')
async function test(browser,width){
 const mobile=width<800
 const page=await browser.newPage({viewport:{width,height:850},hasTouch:mobile,offline:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(4500)
 await page.addInitScript(()=>{
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.lastCopy=text}})
  const start=AudioBufferSourceNode.prototype.start,hit=OscillatorNode.prototype.start
  window.noise=window.impacts=0
  AudioBufferSourceNode.prototype.start=function(...args){window.noise++;return start.apply(this,args)}
  OscillatorNode.prototype.start=function(...args){window.impacts++;return hit.apply(this,args)}
 })
 await page.goto(url)
 const go=async hash=>page.evaluate(h=>new Promise(resolve=>{
  if(location.hash===h)return resolve()
  window.addEventListener('hashchange',()=>resolve(),{once:true})
  location.hash=h
 }),hash)
 assert.equal(await page.locator('nav a').count(),7)
 assert.match(await page.innerText('h1'),film?/讲清/:/跳跃/)
 await page.click('#done')
 await page.reload()
 assert.equal(await page.textContent('#score'),'1 / 7')
 if(mobile)await page.click('#menu')
 await page.fill('#search',film?'接不上':'太飘')
 const match=film?'continuity':'jump-arc'
 await page.click('nav a[href="#'+match+'"]')
 await page.waitForURL('**/index.html#'+match)
 await page.waitForSelector('body[data-view=library] h1')
 assert.equal(await page.innerText('h1'),film?'连戏':'跳跃弧线')
 await page.click('#related a')
 await page.waitForURL('**/index.html#learn-'+match)
 await page.waitForSelector('body[data-view=learn] h1')
 for(const hash of await page.evaluate(()=>course.chapters.flatMap(c=>c[2].split(' ').map(id=>'#learn-'+id)))){
  await go(hash)
  assert.equal(await page.getAttribute('#related [aria-current]','href'),hash)
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),hash)
 }
 await go(film?'#learn-foley':'#learn-flash')
 await page.click(film?'.transport > button':'.options > button:first-child')
 await page.waitForFunction(()=>window.impacts>0)
 if(film)assert.ok(await page.evaluate(()=>window.noise>0))
 await go('#studio-1')
 if(film){
  await page.click('.strip button:nth-child(3)')
  await page.click('.flip')
  assert.match(await page.innerText('.advice'),/换了边/)
  await page.selectOption('.coffee select','5')
  await page.click('[data-do=left]')
  await page.fill('.duration','3')
  await page.click('[data-do=copy]')
  assert.match(await page.evaluate(()=>window.lastCopy),/02 · 3s.*杯子/)
  await page.click('[data-do=room]')
  await page.waitForFunction(()=>document.querySelector('.position').value>1.15)
  await page.click('[data-do=cup]')
  await page.waitForFunction(()=>window.impacts>3)
  await page.reload()
  assert.match(await page.innerText('.coffee pre'),/02 · 3s.*杯子/)
 }else{
  await page.click('.kitten-start')
  if(mobile){
   await page.tap('[data-k=J]')
   await page.waitForFunction(()=>document.querySelector('.kitten-mode').textContent.includes('录制中'))
  }else{
   await page.keyboard.down('ArrowRight')
   await page.waitForFunction(()=>document.querySelector('.kitten-coins').textContent.includes('1/'))
   await page.keyboard.press('Space')
   await page.keyboard.up('ArrowRight')
  }
  await page.fill('[data-key=buffer]','160')
  await page.click('[data-act=replay]')
  await page.waitForFunction(()=>document.querySelector('.kitten-mode').textContent.includes('重放'))
  await page.click('[data-act=copy]')
  assert.match(await page.evaluate(()=>window.lastCopy),/160ms/)
 }
 for(let i=1;i<=7;i++){
  await go('#studio-'+i)
  assert.ok(await page.evaluate(()=>document.querySelector('#studio canvas').width>0&&document.documentElement.scrollWidth<=innerWidth),'studio-'+i)
 }
 if(film)await page.selectOption('#language','en')
 else await page.click('#lang')
 assert.equal(await page.getAttribute('html','lang'),'en')
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await page.click('#work')
 await page.waitForSelector('#lesson')
 assert.deepEqual(errors,[])
 await page.close()
 console.log(width,'PASS lessons, progress, symptom search, audio events, practice, copy, return')
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{for(const w of [1380,360])await test(browser,w)}
 finally{await browser.close()}
})()
