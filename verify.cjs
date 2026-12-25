const {chromium}=require(process.env.PLAYWRIGHT || 'playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const url=pathToFileURL(__dirname+'/index.html').href

async function test(browser,width){
 const p=await browser.newPage({viewport:{width,height:880},offline:true,reducedMotion:'reduce'})
 p.setDefaultTimeout(3000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('requestfailed',r=>{
  if(!r.url().startsWith('https://cloud.umami.is/'))errors.push(r.url())
 })
 await p.addInitScript(()=>{
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.copied=text}})
 })
 await p.goto(url+'#hitstop')
 assert.deepEqual(errors,[])
 assert.equal(await p.getAttribute('#repoLink','href'),'https://github.com/holynova/game-terms')
 assert.equal(await p.getAttribute('link[rel="icon"]','href'),'favicon.svg')
 await p.click('#shareBtn')
 await p.waitForSelector('#shareDialog[open]')
 await p.waitForFunction(()=>document.querySelector('#shareCanvas').width===1080&&!document.querySelector('#shareDownload').disabled)
 await p.click('#shareClose')
 const ids=await p.locator('nav a').evaluateAll(links=>links.map(link=>link.hash))
 assert.equal(new Set(ids).size,111)
 assert.equal(await p.getByRole('switch').getAttribute('aria-checked'),'true')
 await p.click('#compare')
 assert.equal(await p.locator('#reference').isVisible(),false)
 await p.click('#next')
 await p.waitForURL('**/index.html#knockback')
 assert.equal(await p.locator('#reference').isVisible(),false)
 await p.click('#compare')
 assert.equal(await p.locator('#reference').isVisible(),true)
 const names=[]
 for(const hash of ids){
  await p.evaluate(async hash=>{
   if(location.hash!==hash){
    const changed=new Promise(resolve=>window.addEventListener('hashchange',resolve,{once:true}))
    location.hash=hash
    await changed
   }
  },hash)
  const name=await p.locator('h1').innerText()
  names.push(name)
  const problems=await p.evaluate(async desktop=>{
   const el=s=>document.querySelector(s)
   const a=el('#reference'), b=el('#scene'), input=el('#param'), timeline=el('#time')
   const issues=[]
   const top=a.getBoundingClientRect(), bottom=b.getBoundingClientRect()
   if(!top.width||top.bottom>bottom.top||top.left!==bottom.left||top.width!==bottom.width)issues.push('stacking')
   if(['#hitstop','#windup','#recovery'].includes(location.hash)&&b.width/b.height>2.5)issues.push('missing close-up')
   if(location.hash==='#coyote'&&b.width!==384)issues.push('cropped jump')

   const set=(control,v)=>{
    control.value=v
    control.dispatchEvent(new Event('input'))
   }
   const thumbnail=document.createElement('canvas')
   thumbnail.width=320
   thumbnail.height=140
   const sample=thumbnail.getContext('2d',{willReadFrequently:true})
   const frame=c=>{
    sample.drawImage(c,0,0,320,140)
    return thumbnail.toDataURL()
   }
   const start=input.value
   const inspect=async english=>{
    if(document.documentElement.scrollWidth>innerWidth)issues.push('overflow')
    for(const selector of ['#example','#def','#prompt','#name','#group']){
     const text=el(selector).innerText
     if(!text||text.includes('$')||text.includes('undefined')||english===/[\u3400-\u9fff]/.test(text))issues.push(selector+' '+text)
    }
    window.copied=null
    el('#copy').click()
    await Promise.resolve()
    if(window.copied!==el('#prompt').innerText)issues.push('copy')
    const before=window.copied
    set(input,input.value===input.max?input.min:input.max)
    if(before===el('#prompt').innerText)issues.push('static prompt')
    set(input,start)
   }
   await inspect(false)
   set(timeline,1190)
   const beforeToggle=frame(b)
   el('#compare').click()
   if(a.getBoundingClientRect().width||!b.getBoundingClientRect().width||frame(b)!==beforeToggle)issues.push('solo')
   set(input,input.min)
   if(input.value!==input.min)issues.push('solo slider')
   set(input,start)
   el('#compare').click()
   if(frame(b)!==beforeToggle||timeline.value!=='1190')issues.push('toggle changed frame')

   set(timeline,1140)
   el('#lang').click()
   if(timeline.value!=='1140'||input.value!==start)issues.push('language reset')
   await inspect(true)
   el('#lang').click()
   if(desktop){
    // Collect the readouts drawn for B, including frames between successive hits.
    const readouts=(ms,v)=>{
     const result=[],original=ctx.fillText
     try{
      ctx.fillText=function(text,...args){
       result.push(String(text))
       original.call(this,text,...args)
      }
      set(input,v)
      result.length=0
      set(timeline,ms)
      return result.slice(result.length/2)
     }finally{
      ctx.fillText=original
      set(input,start)
     }
    }
    if(location.hash==='#last-hit'){
     for(const [hit,reward] of [[1150,'0'],[1200,'+30'],[1750,'+30'],[1800,'0']]){
      if(!readouts(2400,hit).includes('金币 '+reward))issues.push('last hit '+hit)
     }
    }
    if(location.hash==='#braking-distance'&&!readouts(2700,180).includes('90 px'))issues.push('stopping distance')
    if(location.hash==='#detection'){
     if(!readouts(2100,1000).includes('100%')||!readouts(2100,1200).includes('0%'))issues.push('alert threshold')
    }
    if(location.hash==='#ttk'){
     for(const [ms,rpm,hp,duration] of [[500,600,75,0],[799,600,25,299],[800,600,0,300],[800,300,50,300],[1100,300,0,600],[2250,120,0,1500]]){
      const shown=readouts(ms,rpm)
      if(!shown.includes(hp+' HP')||!shown.includes(duration+' ms'))issues.push([ms,rpm,shown])
     }
    }
    if(location.hash==='#chokepoint'){
     for(const lanes of [1,2,3,4])if(!readouts(2950,lanes).includes('已过桥 6/6'))issues.push('bridge queue '+lanes)
    }
    if(location.hash==='#capture'){
     for(const [ms,percent] of [[1000,50],[1600,50],[1900,60],[2700,100]]){
      if(!readouts(ms,2000).includes(percent+'%'))issues.push('capture '+ms)
     }
    }
    if(location.hash==='#hand-limit'&&!readouts(2500,3).includes('弃牌  2'))issues.push('hand overflow')
    if(location.hash==='#recovery'){
     for(const ms of [0,770,1000,1070,1520,2700]){
      set(timeline,ms)
      if((frame(a)!==frame(b))!==(ms===1520))issues.push('recovery timing '+ms)
     }
    }
    if(location.hash==='#hitstop'){
     set(timeline,1010)
     const impact=frame(b)
     set(timeline,1150)
     if(frame(b)!==impact||frame(a)===impact)issues.push('impact not held')
    }
    if(location.hash==='#parallax'){
     set(timeline,0)
     const startFrame=frame(a)
     if(startFrame!==frame(b))issues.push('layers start apart')
     set(timeline,800)
     if(frame(a)===frame(b)||frame(a)===startFrame)issues.push('layers not moving')
     set(timeline,0)
     if(frame(b)!==startFrame)issues.push('background not reversible')
    }
    let different=false, moving=false
    const initial=frame(b)
    for(let ms=0;ms<3000;ms+=80){
     set(timeline,ms)
     const current=frame(b)
     different ||= current!==frame(a)
     moving ||= initial!==current
     if(different&&moving)break
    }
    if(!different||!moving)issues.push('identical or static demo')
    const fixed=frame(a)
    set(input,input.min)
    if(fixed!==frame(a))issues.push('baseline changed')
    const baseline=parseFloat(el('#fixed').innerText)
    if(baseline>=+input.min&&baseline<=+input.max){
     set(input,baseline)
     if(+input.value===baseline&&frame(a)!==frame(b))issues.push('not synchronized')
    }
    set(input,start)
   }
   return issues
  },width>1000)
  if(problems.length)errors.push([hash,...problems])
 }
 assert.deepEqual(errors,[])
 assert.equal(new Set(names).size,111)
 const groups=[
  ['射击与枪械','ttk',6],['地图与关卡','chokepoint',8],
  ['策略与塔防','fog-of-war',6],['回合制与卡牌','draw',5],
  ['MOBA 与兵线','last-hit',8],['角色与属性','armor',7],
  ['赛车与竞速','boost',5],['潜行与侦察','vision-cone',5]
 ]
 for(const [group,first,size] of groups){
  if(width<700)await p.click('#menu')
  await p.selectOption('#category',group)
  await p.waitForSelector('nav a[href="#'+first+'"][aria-current=true]',{state:'attached'})
  assert.equal(await p.locator('nav a').count(),size)
  assert.doesNotMatch(await p.innerText('#prompt'),/横版/)
  await p.click('#prev')
  await p.waitForFunction(first=>location.hash!=='#'+first,first)
  assert.equal(await p.innerText('#group'),group)
  await p.click('#lang')
  assert.equal(await p.inputValue('#category'),group)
  assert.doesNotMatch(await p.innerText('#prompt'),/platformer/)
  await p.click('#lang')
 }
 if(width<700)await p.click('#menu')
 await p.selectOption('#category','')
 await p.fill('#search','TTK')
 assert.ok(await p.locator('nav a[href="#ttk"]').count())
 await p.fill('#search','地图')
 assert.ok(await p.locator('nav a[href="#chokepoint"]').count())
 await p.fill('#search','')
 await p.fill('#search','Hit Stop')
 await p.click('nav a[href="#hitstop"]')
 await p.waitForSelector('nav a[href="#hitstop"][aria-current=true]',{state:'attached'})
 await p.click('#speed')
 await p.click('#replay')
 await p.waitForFunction(()=>Number(document.querySelector('#time').value)>60)
 await p.click('#play')
 await p.click('#lang')
 await p.click('#compare')
 await p.reload()
 assert.equal(await p.locator('#reference').isVisible(),true)
 assert.equal(await p.locator('html').getAttribute('lang'),'en')
 assert.match(await p.locator('h1').innerText(),/Hit Stop/)
 console.log(width,ids.length,'terms passed in both languages')
 await p.close()
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{for(const width of [1440,360])await test(browser,width)}
 finally{await browser.close()}
})()
