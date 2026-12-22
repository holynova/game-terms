const nav=$('nav'),search=$('#search'),param=$('#param'),play=$('#play'),copy=$('#copy')
let active,time,last=0,running=!matchMedia('(prefers-reduced-motion: reduce)').matches
const num=n=>String(n).padStart(2,'0')
function list(){
 nav.replaceChildren()
 let group=''
 terms.forEach((term,i)=>{
  if(![term.cn,term.en,term.category,term.definition].join(' ').toLowerCase().includes(search.value.trim().toLowerCase()))return
  if(group!==term.category){
   group=term.category
   const title=document.createElement('h3')
   title.textContent=group
   nav.append(title)
  }
  const a=document.createElement('a')
  a.href='#'+term.id
  a.innerHTML='<span>'+num(i+1)+'</span>'+term.cn
  a.setAttribute('aria-current',String(active===term))
  nav.append(a)
 })
 if(!nav.children.length)nav.textContent='没有找到，试试「跳跃」'
}
const backdrop=document.createElement("canvas")
backdrop.width=384
backdrop.height=140
landscape()
backdrop.getContext("2d").drawImage(ctx.canvas,0,0)
function render(){
 ctx.drawImage(backdrop,0,0)
 active.draw(time,+param.value)
}
function update(){
 const value=param.value+' '+active.parameter[5]
 $('output').textContent=value
 $('#prompt').textContent='请为 2D 横版游戏实现「'+active.cn+'」。'+active.prompt.replace('$',value)+' 给出核心代码和可调整的参数。'
 copy.textContent='复制 Prompt'
 render()
}
function select(){
 active=terms.find(x=>'#'+x.id===location.hash)||terms[0]
 const i=num(terms.indexOf(active)+1)
 document.title=active.cn+' · 游戏手感图鉴'
 $('#number').textContent='NO. '+i
 $('#count').textContent=i+' / '+terms.length
 $('#group').textContent=active.category
 $('h1').innerHTML=active.cn+' <span>'+active.en+'</span>'
 $('#def').textContent=active.definition
 $('#scene').setAttribute('aria-label',active.cn+'动画演示')
 $('#example').textContent=active.example
 const [label,min,max,step,value]=active.parameter
 Object.assign(param,{min,max,step,value})
 param.setAttribute('aria-label',label)
 $('#name').textContent=label
 time=running?0:1.16
 update()
 list()
}
function stepBy(n){
 search.value=""
 location.hash=terms[(terms.indexOf(active)+terms.length+n)%terms.length].id
}
function toggleMenu(show){
 $('aside').classList.toggle('open',show)
 $('#menu').setAttribute('aria-expanded',show)
}
function playback(on){
 running=on
 play.textContent=running?'Ⅱ':'▶'
 play.setAttribute('aria-label',running?'暂停':'播放')
}
$('#menu').onclick=()=>toggleMenu(!$('aside').classList.contains('open'))
nav.onclick=e=>{
 if(!e.target.closest('a'))return
 toggleMenu(false)
 if(search.value){search.value='';list()}
}
search.oninput=list
window.onhashchange=select
$('#prev').onclick=()=>stepBy(-1)
$('#next').onclick=()=>stepBy(1)
window.onkeydown=e=>{
 if(e.target.tagName==='INPUT')return
 if(e.key==='/'){e.preventDefault();toggleMenu(true);search.focus()}
 if(e.key==='ArrowLeft')stepBy(-1)
 if(e.key==='ArrowRight')stepBy(1)
}
param.oninput=update
play.onclick=()=>playback(!running)
$('#replay').onclick=()=>{time=0;playback(true)}
let notice
copy.onclick=async()=>{
 const prompt=$('#prompt')
 try{
  await navigator.clipboard.writeText(prompt.textContent)
 }catch{
  const range=document.createRange()
  range.selectNodeContents(prompt)
  getSelection().removeAllRanges()
  getSelection().addRange(range)
  if(!document.execCommand('copy')){copy.textContent='请手动复制';return}
  getSelection().removeAllRanges()
 }
 copy.textContent='已复制'
 clearTimeout(notice)
 notice=setTimeout(()=>copy.textContent='复制 Prompt',1600)
}
function tick(now){
 if(running){
  time=(time+Math.min(.05,(now-last)/1000))%3
  render()
 }
 last=now
 requestAnimationFrame(tick)
}
select()
playback(running)
requestAnimationFrame(tick)
