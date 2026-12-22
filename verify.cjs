const {chromium}=require(process.env.PLAYWRIGHT || 'playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const url=pathToFileURL(__dirname+'/index.html').href

async function test(browser,width){
 const p=await browser.newPage({viewport:{width,height:880},offline:true,reducedMotion:'reduce'})
 p.setDefaultTimeout(3000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('requestfailed',r=>errors.push(r.url()))
 await p.addInitScript(()=>{
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.copied=text}})
 })
 await p.goto(url+'#hitstop')
 assert.deepEqual(errors,[])
 const ids=await p.locator('nav a').evaluateAll(links=>links.map(link=>link.hash))
 assert.equal(new Set(ids).size,50)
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
 assert.equal(new Set(names).size,50)
 if(width<700)await p.click('#menu')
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
