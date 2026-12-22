const nav=$('nav'), search=$('#search'), param=$('#param'), play=$('#play'), copy=$('#copy')
const seek=$('#time'), reference=$('#reference').getContext('2d')
let active,time,last=0,speed=1,notice,lang=0
let running=!matchMedia('(prefers-reduced-motion: reduce)').matches
try{lang=localStorage.getItem('game-terms-lang')==='en'?1:0}catch{}
const tr=(zh,en)=>lang?en:zh
const num=n=>String(n).padStart(2,'0')
const backdrop=document.createElement('canvas')
backdrop.width=384
backdrop.height=140
landscape()
backdrop.getContext('2d').drawImage(ctx.canvas,0,0)

function list(){
 nav.replaceChildren()
 const query=search.value.trim().toLowerCase()
 let group=''
 terms.forEach((term,i)=>{
  if(![...term.name,...term.category,...term.definition].join(' ').toLowerCase().includes(query))return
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
 if(!nav.children.length)nav.textContent=tr('没有找到，试试「跳跃」','No results. Try “jump”.')
 const current=nav.querySelector('[aria-current=true]')
 if(current&&!query)nav.scrollTop=current.offsetTop-nav.clientHeight/2
}
function draw(value){
 ctx.save()
 ctx.drawImage(backdrop,0,0)
 active.draw(time,value)
 ctx.restore()
}
function render(){
 draw(active.baseline)
 reference.drawImage(ctx.canvas,0,0)
 draw(+param.value)
 seek.value=Math.round(time*1000)
 $('time').textContent=time.toFixed(2)+' s'
}
function format(v){
 const unit=active.unit
 return String(v)+(!unit||unit==='%'||unit==='×'?'':' ')+unit
}
function update(){
 const value=format(param.value)
 $('output').textContent=$('#value').textContent=value
 $('#base').textContent=active.id==='hitstop'?tr('无停顿','No freeze'):tr('基准','Baseline')
 $('#variant').textContent=+param.value===active.baseline?tr('与 A 相同','Same as A'):
  active.id==='hitstop'?tr('有停顿','With freeze'):tr('可调','Adjusted')
 label('#reference',active.name[lang]+' A · '+$('#base').textContent+' '+$('#fixed').textContent)
 label('#scene',active.name[lang]+' B · '+$('#variant').textContent+' '+value)
 const instruction=active.prompt[lang].replace('$',value)
 $('#prompt').textContent=tr('请为 2D 横版游戏实现「'+active.name[0]+'」。'+instruction+' 给出核心代码和可调整的参数。',
 'Implement '+active.name[1]+' in a 2D platformer. '+instruction+' Include the core code and tunable parameters.')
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
 search.placeholder=tr('搜索术语 / English','Search terms')
 label('#search',search.placeholder)
 label('#prev',tr('上一条','Previous term'))
 label('#next',tr('下一条','Next term'))
 label('#replay',tr('同步重播','Replay both'))
 label('#speed',tr('切换播放速度','Change speed'))
 label('#time',tr('同步进度','Shared timeline'))
 $('#fixed').textContent=format(active.baseline)
 const name=active.name[lang]
 document.title=name+' · '+$('header strong').textContent
 $('#group').textContent=active.category[lang]
 $('h1').innerHTML=name+' <span>'+active.name[1-lang]+'</span>'
 $('#def').textContent=active.definition[lang]
 $('#example').textContent=active.example[lang]
 $('#name').textContent='B · '+active.label[lang]
 playback(running)
 update()
 list()
}
function select(){
 active=terms.find(x=>'#'+x.id===location.hash)||terms[0]
 const i=num(terms.indexOf(active)+1)
 $('#number').textContent='NO. '+i
 $('#count').textContent=i+' / '+terms.length
 const {min,max,step,value}=active
 Object.assign(param,{min,max,step,value})
 time=running?0:1.12
 search.value=''
 toggleMenu(false)
 localize()
}
function stepBy(n){
 location.hash=terms[(terms.indexOf(active)+terms.length+n)%terms.length].id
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
search.oninput=list
window.onhashchange=select
$('#prev').onclick=()=>stepBy(-1)
$('#next').onclick=()=>stepBy(1)
window.onkeydown=e=>{
 if(e.key==='Escape'){toggleMenu(false);search.blur()}
 if(e.target.tagName==='INPUT')return
 if(e.key==='/'){e.preventDefault();toggleMenu(true);search.focus()}
 if(e.key==='ArrowLeft')stepBy(-1)
 if(e.key==='ArrowRight')stepBy(1)
}
param.oninput=update
play.onclick=()=>playback(!running)
$('#replay').onclick=()=>{time=0;playback(true);render()}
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
  if(!document.execCommand('copy')){copy.textContent=tr('请手动复制','Select and copy');return}
  getSelection().removeAllRanges()
 }
 copy.textContent=tr('已复制','Copied')
 clearTimeout(notice)
 notice=setTimeout(()=>copy.textContent=tr('复制 Prompt','Copy prompt'),1600)
}
function tick(now){
 if(running){
  time=(time+Math.min(.05,(now-last)/1000)*speed)%3
  render()
 }
 last=now
 requestAnimationFrame(tick)
}
select()
requestAnimationFrame(tick)
