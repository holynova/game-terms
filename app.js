const nav=$('nav'), param=$('#param'), play=$('#play'), copy=$('#copy')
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
  ['damage-numbers','chip-bar','shake','zoom','vignette','preview','rejection'].includes(active.id)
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
 const genre=active.category[0]==='交互反馈'?['回合制卡牌游戏','a card game']:contexts[active.category[0]]||['2D 横版游戏','a 2D platformer']
 $('#prompt').textContent=tr('帮我在'+genre[0]+'里实现「'+active.name[0]+'」。'+instruction+' 请沿用现有项目结构，把这个数值做成可调参数。说明怎样复现并验证改动，其他规则保持不变。',
 'Help me build '+active.name[1]+' for '+genre[1]+'. '+instruction+' Preserve the project structure. Expose this setting and explain how to verify the change. Keep other rules intact.')
 clearTimeout(notice)
 copy.textContent=tr('复制 Prompt','Copy prompt')
 render()
}
function label(selector,text){
 $(selector).setAttribute('aria-label',text)
}

function present(term,reset){
 active=term
 if(reset){
  frameScene()
  const {min,max,step,value}=active
  Object.assign(param,{min,max,step,value})
  cycle=0
  time=running?0:1.12
 }
 $('#lang').textContent=tr('EN','中文')
 $('#compare span').textContent=tr('对比','Compare')
 label('#speed',tr('切换播放速度','Change speed'))
 $('#fixed').textContent=format(active.baseline)
 $('#def').textContent=active.definition[lang]
 $('#example').textContent=active.example[lang]
 playback(running)
 update()
}
function playback(on){
 running=on
 play.textContent=running?'Ⅱ':'▶'
 label('#play',running?tr('暂停','Pause'):tr('播放','Play'))
}
function switchLanguage(){
 lang=1-lang
 try{localStorage.setItem('game-terms-lang',tr('zh','en'))}catch{}

}
$('#shareBtn').onclick=()=>{
 window.GameShare?.open({
  id:active.id,
  en:Boolean(lang),
  title:active.name[lang],
  altTitle:active.name[1-lang],
  category:active.category[lang],
  numberLabel:num(terms.indexOf(active)+1),
  definition:active.definition[lang],
  paramLabel:active.label[lang],
  paramValue:format(param.value),
  sourceCanvas:$('#scene')
 })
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
 if(running&&document.body.dataset.view!=="studio"){
  const previous=time
  time+=Math.min(.05,(now-last)/1000)*speed
  if(time>=3){time-=3;cycle++}
  window.fx.sync(active.id,time,previous)
  render()
 }
 last=now
 requestAnimationFrame(tick)
}
requestAnimationFrame(tick)
