const nav=$('nav'), search=$('#search'), param=$('#param'), play=$('#play'), copy=$('#copy')
const seek=$('#time'), reference=$('#reference').getContext('2d')
const scene=$('#scene').getContext('2d'), compare=$('#compare')
let viewport,active,time,cycle=0,last=0,speed=1,notice,lang=0
let running=!matchMedia('(prefers-reduced-motion: reduce)').matches
try{lang=localStorage.getItem('game-terms-lang')==='en'?1:0}catch{}
const tr=(zh,en)=>lang?en:zh
const num=n=>String(n).padStart(2,'0')
const backdrop=document.createElement('canvas')
backdrop.width=384
backdrop.height=140
landscape()
backdrop.getContext('2d').drawImage(ctx.canvas,0,0)

const category=$('#category')
const contexts={
 'MOBA 与兵线':['MOBA 游戏','a MOBA','推塔 对线 英雄'],
 '角色与属性':['角色扮演游戏','an RPG','RPG 数值 角色扮演'],
 '赛车与竞速':['赛车游戏','a racing game','飙车 驾驶 racing'],
 '潜行与侦察':['潜行游戏','a stealth game','潜入 隐身 AI'],
 '射击与枪械':['射击游戏','a shooter','FPS TPS 枪战 枪械'],
 '地图与关卡':['多人对战地图','a multiplayer map','关卡 战术 地图设计 level design'],
 '策略与塔防':['策略游戏','a strategy game','RTS TD 即时战略'],
 '回合制与卡牌':['回合制卡牌游戏','a turn-based card game','deckbuilding 构筑 回合制']
}
const categories=[...new Set(terms.map(term=>term.category))]
function inCategory(term){
 return !category.value||term.category[0]===category.value
}
function list(){
 nav.replaceChildren()
 const query=search.value.trim().toLowerCase()
 let group=''
 terms.forEach((term,i)=>{
  if(!inCategory(term))return
  if(![term.id,...term.name,...term.category,...term.definition,contexts[term.category[0]]?.[2]].join(' ').toLowerCase().includes(query))return
  if(group!==term.category[lang]){
   group=term.category[lang]
   const title=document.createElement('h3')
   title.textContent=group
   nav.append(title)
  }
  const a=document.createElement('a')
  a.href='#'+term.id
  a.innerHTML='<span>'+num(i+1)+'</span>'+term.name[lang]
  a.setAttribute('aria-current',String(active===term))
  nav.append(a)
 })
 if(!nav.children.length)nav.textContent=category.value
  ?tr('当前分类没有匹配项，试试全部分类。','No matches here. Try all categories.')
  :tr('暂无匹配，试试「跳跃」','Nothing found. Try “jump”.')
 const current=nav.querySelector('[aria-current=true]')
 nav.scrollTop=current&&!query?current.offsetTop-nav.clientHeight/2:0
}
const melee=[42,0,280,120]
const framing={
 hitstop:melee, windup:melee, recovery:melee,
 knockback:[44,0,330,127],
 particles:[31,0,320,134],
 hitbox:[52,0,260,120],
 'active-frames':[57,0,266,120],
 hitstun:melee,
 iframes:[52,16,292,107],
 parry:[48,16,280,107],
 charge:[30,12,314,116],
 dot:[39,16,254,111],
 cooldown:[9,15,338,110],
 dash:[51,44,264,77],
 'damage-numbers':melee,
 squash:[58,15,268,106],
 'chip-bar':[28,0,320,126]
}
function frameScene(){
 const [left,top,width,height]=framing[active.id]||[0,0,384,140]
 const human=active.category===fight||active.category===combat||
  ['damage-numbers','chip-bar','shake','zoom','vignette'].includes(active.id)
 const scale=contexts[active.category[0]]?3:human?4:1
 viewport={left,top,width,height,scale}
 ctx.canvas.width=384*scale
 ctx.canvas.height=140*scale
 ctx.scale(scale,scale)
 ctx.imageSmoothingEnabled=false
 for(const output of [reference,scene]){
  output.canvas.width=width*scale
  output.canvas.height=height*scale
 }
}
function draw(output,value){
 ctx.save()
 ctx.drawImage(backdrop,0,0)
 active.draw(time,value)
 ctx.restore()
 output.drawImage(ctx.canvas,-viewport.left*viewport.scale,-viewport.top*viewport.scale)
}
function render(){
 if(!$('#baseline').hidden)draw(reference,active.baseline)
 draw(scene,+param.value)
 seek.value=Math.round(time*1000)
 $('time').textContent=time.toFixed(2)+' s'
}
function format(v){
 const unit=active.unit
 return String(v)+(!unit||unit==='%'||unit==='×'||unit==='°'?'':' ')+unit
}
function update(){
 const single=$('#baseline').hidden
 const value=format(param.value)
 $('#name').textContent=(single?'':'B · ')+active.label[lang]
 label('#replay',single?tr('重播','Replay'):tr('同步重播','Replay both'))
 label('#time',single?tr('进度','Timeline'):tr('同步进度','Shared timeline'))
 $('output').textContent=$('#value').textContent=value
 $('#base').textContent=active.id==='hitstop'?tr('无停顿','No freeze'):tr('基准','Baseline')
 $('#variant').textContent=single?active.name[lang]:+param.value===active.baseline?tr('与 A 相同','Same as A'):
  active.id==='hitstop'?tr('有停顿','With freeze'):tr('可调','Adjusted')
 label('#reference',active.name[lang]+' A · '+$('#base').textContent+' '+$('#fixed').textContent)
 label('#scene',single?active.name[lang]+' '+value:active.name[lang]+' B · '+$('#variant').textContent+' '+value)
 const instruction=active.prompt[lang].replace('$',value)
 const genre=contexts[active.category[0]]||['2D 横版游戏','a 2D platformer']
 $('#prompt').textContent=tr('帮我在'+genre[0]+'里实现「'+active.name[0]+'」。'+instruction+' 请提供核心代码以及方便微调的参数。',
 'Help me build '+active.name[1]+' for '+genre[1]+'. '+instruction+' Share the core code along with adjustable parameters.')
 clearTimeout(notice)
 copy.textContent=tr('复制 Prompt','Copy prompt')
 render()
}
function label(selector,text){
 $(selector).setAttribute('aria-label',text)
}
function localize(){
 document.documentElement.lang=tr('zh-CN','en')
 $('header strong').textContent=tr('游戏手感图鉴','Game Feel')
 $('#lang').textContent=tr('EN','中文')
 $('#lang').lang=tr('en','zh-CN')
 $('#menu').textContent=tr('目录 ☰','Index ☰')
 $('.keys span').textContent=tr('切换术语','Browse')
 search.placeholder=tr('搜术语，支持英文','Search any term')
 label('#search',search.placeholder)
 const selected=category.value
 label('#category',tr('筛选分类','Filter by category'))
 category.replaceChildren(new Option(tr('全部分类','All categories')+' · '+terms.length,''))
 for(const group of categories){
  const size=terms.filter(term=>term.category===group).length
  category.add(new Option(group[lang]+' · '+size,group[0]))
 }
 category.value=selected
 label('#prev',tr('上一条','Previous term'))
 label('#next',tr('下一条','Next term'))
 $('#compare span').textContent=tr('对比','Compare')
 label('#speed',tr('切换播放速度','Change speed'))
 $('#fixed').textContent=format(active.baseline)
 const name=active.name[lang]
 document.title=name+' · '+$('header strong').textContent
 $('#group').textContent=active.category[lang]
 $('h1').innerHTML=name+' <span>'+active.name[1-lang]+'</span>'
 $('#def').textContent=active.definition[lang]
 $('#example').textContent=active.example[lang]
 $('#shareBtn').textContent=tr('分享词条','Share')
 playback(running)
 update()
 list()
}
function select(){
 active=terms.find(x=>'#'+x.id===location.hash)||terms[0]
 if(!inCategory(active))category.value=''
 frameScene()
 const i=num(terms.indexOf(active)+1)
 $('#number').textContent='NO. '+i
 $('#count').textContent=i+' / '+terms.length
 const {min,max,step,value}=active
 Object.assign(param,{min,max,step,value})
 cycle=0
 time=running?0:1.12
 search.value=''
 toggleMenu(false)
 localize()
}
function stepBy(n){
 const choices=terms.filter(inCategory)
 location.hash=choices[(choices.indexOf(active)+choices.length+n)%choices.length].id
}
function toggleMenu(show){
 $('aside').classList.toggle('open',show)
 $('#menu').setAttribute('aria-expanded',show)
 if(show)list()
}
function playback(on){
 running=on
 play.textContent=running?'Ⅱ':'▶'
 label('#play',running?tr('暂停','Pause'):tr('播放','Play'))
}
$('#lang').onclick=()=>{
 lang=1-lang
 try{localStorage.setItem('game-terms-lang',tr('zh','en'))}catch{}
 localize()
}
$('#menu').onclick=()=>toggleMenu(!$('aside').classList.contains('open'))
nav.onclick=e=>{
 const link=e.target.closest('a')
 if(!link)return
 toggleMenu(false)
 if(link.hash===location.hash){search.value='';list()}
}
category.onchange=()=>{
 if(category.value)search.value=''
 list()
 if(!inCategory(active))location.hash=terms.find(inCategory).id
}
search.oninput=list
window.onhashchange=select
$('#prev').onclick=()=>stepBy(-1)
$('#next').onclick=()=>stepBy(1)
$('#shareBtn').onclick=()=>{
 window.GameShare?.open({
  id:active.id,
  en:Boolean(lang),
  title:active.name[lang],
  altTitle:active.name[1-lang],
  category:active.category[lang],
  numberLabel:$('#number').textContent,
  definition:active.definition[lang],
  paramLabel:active.label[lang],
  paramValue:format(param.value),
  sourceCanvas:$('#scene')
 })
}
window.onkeydown=e=>{
 if($('#shareDialog').open)return
 if(e.key==='Escape'){toggleMenu(false);search.blur()}
 if(e.target.matches('input,select'))return
 if(e.key==='/'){e.preventDefault();toggleMenu(true);search.focus()}
 if(e.key==='ArrowLeft')stepBy(-1)
 if(e.key==='ArrowRight')stepBy(1)
}
compare.onclick=()=>{
 const baseline=$('#baseline')
 baseline.hidden=!baseline.hidden
 compare.setAttribute('aria-checked',String(!baseline.hidden))
 update()
}
param.oninput=update
play.onclick=()=>playback(!running)
$('#replay').onclick=()=>{cycle=0;time=0;playback(true);render()}
$('#speed').onclick=()=>{
 speed=speed===1 ? 0.5 : speed===0.5 ? 0.25 : 1
 $('#speed').textContent=speed+'×'
}
seek.oninput=()=>{playback(false);time=+seek.value/1000;render()}
copy.onclick=async()=>{
 const prompt=$('#prompt')
 try{
  await navigator.clipboard.writeText(prompt.textContent)
 }catch{
  const range=document.createRange()
  range.selectNodeContents(prompt)
  getSelection().removeAllRanges()
  getSelection().addRange(range)
  if(!document.execCommand('copy')){copy.textContent=tr('请选中复制','Copy manually');return}
  getSelection().removeAllRanges()
 }
 copy.textContent=tr('复制成功','Copied!')
 clearTimeout(notice)
 notice=setTimeout(()=>copy.textContent=tr('复制 Prompt','Copy prompt'),1600)
}
function tick(now){
 if(running){
  time+=Math.min(.05,(now-last)/1000)*speed
  if(time>=3){time-=3;cycle++}
  render()
 }
 last=now
 requestAnimationFrame(tick)
}
select()
requestAnimationFrame(tick)
