/* Kitten platformer practice level. Classic script; exposes window.mountPractice(root, en, step) -> cleanup. */
;(function(){
'use strict'
const W=384,H=140,DT=1/120,MS=DT*1000,SPEED=96,WORLD=1500,STOP_X=250,GOAL_X=1462
const INK='#202336',LIME='#d4fa65',CREAM='#f6f0e1',CORAL='#ff7a59',TEAL='#6fd3c7',AMBER='#ffcf5a',GOLD='#ffe27d'
const SPEC={
 delay:[0,200,10,0,'ms'],accel:[0,500,10,90,'ms'],brake:[0,600,10,80,'ms'],
 height:[24,64,2,40,'px'],rise:[160,700,10,320,'ms'],fall:[120,700,10,260,'ms'],
 coyote:[0,200,10,90,'ms'],buffer:[0,200,10,100,'ms'],
 lead:[0,90,1,36,'px'],lag:[0,600,20,160,'ms'],juice:[0,1,1,1,'']
}
const ROUGH={delay:120,accel:260,brake:420,height:40,rise:520,fall:560,coyote:0,buffer:0,lead:0,lag:520,juice:0}
const NAMES={
 delay:['输入延迟','Input delay','按下到小猫动起来的间隔','Gap between key and motion'],
 accel:['起步加速','Acceleration','从静止到全速','Standstill to full speed'],
 brake:['松手刹车','Braking','松手到停稳，越大越滑','Release to stop; higher slides'],
 height:['跳跃高度','Jump height','固定高度再调时间','Keep fixed, tune timing'],
 rise:['上升时间','Rise time','起跳到顶点','Takeoff to apex'],
 fall:['下落时间','Fall time','顶点回到原高度（重力）','Apex back down (gravity)'],
 coyote:['土狼时间','Coyote time','跑出边缘后仍可起跳','Jump after leaving the edge'],
 buffer:['跳跃缓冲','Jump buffer','落地前按跳也算数','Early press still counts'],
 lead:['镜头前视','Camera lead','向移动方向多看','Look ahead of motion'],
 lag:['镜头跟随','Camera lag','越大越慢跟上','Higher follows slower'],
 juice:['拾取与落地反馈','Pickup & landing juice','闪光、尘土、压扁、音效','Sparkle, dust, squash, sound']
}
const FOCUS=[['buffer','coyote','delay'],['accel','brake'],['height','rise','fall'],['delay'],['coyote','buffer'],['lead','lag'],['juice']]
const CHAPTERS=[
 ['输入','Input','把跳跃缓冲或土狼时间调到零，重放同一段输入，看小猫还能不能跳起来。','Set jump buffer or coyote time to zero. Replay and check if the same jump succeeds.'],
 ['移动','Movement','跑到 STOP 线松手，看滑过多远。滑过线改刹车，起跑慢改加速。','Run to the STOP line and let go. Sliding past it is braking; a slow start is acceleration.'],
 ['跳跃','Jump','高度不变，只改上升和下落时间。说清是上升慢、顶点太飘，还是落地慢。','Keep the height, change rise and fall time. Is it a slow rise, a floaty apex, or a slow fall?'],
 ['战斗','Combat','本关不打怪，练同一课：按下到动作之间不能拖。调输入延迟，感受「按了没动」。','No enemies here; same lesson: no lag between press and motion. Tune input delay to feel “I pressed and nothing moved”.'],
 ['公平','Fairness','故意早按、晚按各一次。时间线会告诉你是缓冲还是土狼时间救了你。','Press early once and late once. The timeline shows whether the buffer or coyote time saved you.'],
 ['镜头','Camera','调前视让小猫看得见前方缺口，调跟随让画面不晃也不拖。','Lead lets the kitten see the next gap; lag keeps the view calm without dragging.'],
 ['反馈','Feedback','关掉再打开反馈，重放同一段：数值没变，金币和落地是否更「确定」？','Toggle juice and replay: numbers are the same, do coins and landings feel more certain?']
]
const PLATS=[[0,300,106],[340,120,106],[500,60,88],[600,100,74],[752,148,106],[930,30,92],[995,30,82],[1060,30,92],[1125,135,106],[1310,190,100]].map(([x,w,y])=>({x,w,y}))
const COINS=[[140,96],[190,96],[320,80],[400,96],[480,78],[530,74],[580,62],[650,60],[726,52],[826,96],[945,74],[1010,64],[1075,74],[1190,96],[1285,72],[1400,86]]
const KEYMAP={ArrowLeft:'L',KeyA:'L',ArrowRight:'R',KeyD:'R',Space:'J',ArrowUp:'J',KeyW:'J',KeyZ:'J',KeyK:'J'}
const HERO=['     ##       ##','     #o#     #o#','     #oo#####oo#','     #oooooooooo#','    #oooowwwwwww#','    #oooww#www#w#','    #oooww#www#w#','    #ooowwwwwwww#','     #ooooooooo#','###  ##########',' rrrr#rrrrrrrrr#','    ##bbbbbwbb#','   #o#bbwbwwwb#','   #o#bbbbbwbb#','    #bbbbbbbbb#','     ###bbb###','     #bb###bb#','    ####   ####']

function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
// Borrow art.js's shared drawing canvas safely: identity transform, restore afterwards.
function shared(paint){
 if(typeof ctx==='undefined'||!ctx||!ctx.canvas)return null
 const c=ctx.canvas
 if(c.width<W||c.height<H){c.width=Math.max(W,c.width);c.height=Math.max(H,c.height)}
 ctx.save()
 try{
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
  ctx.imageSmoothingEnabled=false
  paint(c)
 }finally{ctx.restore()}
 return c
}
function heroSprite(){
 const out=canvas(24,22),g=out.getContext('2d')
 let ok=false
 if(typeof hero==='function'){
  try{shared(c=>{ctx.clearRect(0,0,24,22);hero(11,20);g.drawImage(c,0,0,24,22,0,0,24,22);ok=true})}catch(e){ok=false}
 }
 if(!ok){
  g.clearRect(0,0,24,22)
  HERO.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]!==' '){g.fillStyle=({'#':INK,o:'#ff7b25',w:'#fffbe0',r:'#f3441d',b:'#39456c'})[row[i]];g.fillRect(i,j+2,1,1)}})
 }
 return out
}
function groundTile(){
 const out=canvas(W,61),g=out.getContext('2d')
 let ok=false
 if(typeof ground==='function'){
  try{shared(c=>{ctx.clearRect(0,0,W,61);ground(0,W,6);g.drawImage(c,0,0,W,61,0,0,W,61);ok=true})}catch(e){ok=false}
 }
 if(!ok){
  g.fillStyle=INK;g.fillRect(0,6,W,55);g.fillStyle='#58834d';g.fillRect(0,6,W,9);g.fillStyle='#bfd951';g.fillRect(0,6,W,4)
  for(let x=0;x<W;x+=3){g.fillStyle='#d4e85a';g.fillRect(x,6-(x*7%5),1,(x*7%5)+2)}
 }
 return out
}
const hasLandscape=()=>typeof landscape==='function'&&typeof ctx!=='undefined'

// Remounts (language or route changes) keep the last inputs for this exercise only.
const recordings=new Map()
window.mountPractice=function(root,en,step){
 step=Math.max(0,Math.min(6,step|0))
 const t=(zh,e)=>en?e:zh
 const tune={}
 let saved
 try{saved=JSON.parse(localStorage.getItem('kitten-tuning'))}catch{}
 for(const [k,[min,max,,initial]] of Object.entries(SPEC)){
  const value=saved?.[k]
  tune[k]=Number.isFinite(value)&&value>=min&&value<=max?value:initial
 }
 function remember(){
  try{localStorage.setItem('kitten-tuning',JSON.stringify(tune))}catch{}
 }
 const sprite=heroSprite(),tile=groundTile()
 let useLandscape=hasLandscape()
 const focus=FOCUS[step],ch=CHAPTERS[step]

 const knob=k=>{
  const [mn,mx,st,,unit]=SPEC[k],n=NAMES[k]
  const control=k==='juice'
   ?`<input type="checkbox" data-key="${k}" ${tune[k]?'checked':''}>`
   :`<input type="range" data-key="${k}" min="${mn}" max="${mx}" step="${st}" value="${tune[k]}">`
  return `<label class="kitten-knob${focus.includes(k)?' is-focus':''}" data-knob="${k}"><span class="kitten-knob-name">${en?n[1]:n[0]}<small>${en?n[3]:n[2]}</small></span>${control}<output data-out="${k}"></output></label>`
 }
 const others=Object.keys(SPEC).filter(k=>!focus.includes(k))
 root.innerHTML=`<section class="kitten" data-step="${step}" lang="${en?'en':'zh-CN'}">
 <div class="kitten-head"><span class="kitten-chip">${t('第一关 · ','Level 1 · ')}${en?ch[1]:ch[0]}</span><p>${en?ch[3]:ch[2]}</p></div>
 <div class="kitten-stage" tabindex="0" role="application" aria-label="${t('小猫平台跳跃关卡','Kitten platformer level')}">
  <canvas class="kitten-view" width="${W}" height="${H}"></canvas>
  <div class="kitten-hud"><span class="kitten-coins"></span><span class="kitten-mode"></span><span class="kitten-hint"></span></div>
  <div class="kitten-banner" hidden></div>
  <button type="button" class="kitten-start">▶ ${t('开始练习','Start practice')}
   <small class="kitten-keys">${t('← → 移动 · 空格跳 · E 重放 · R 重来','← → move · Space jump · E replay · R restart')}</small>
   <small class="kitten-touch">${t('按住方向键移动，点「跳」起跳','Hold an arrow to move. Tap Jump to leap.')}</small>
  </button>
  <div class="kitten-pad"><button type="button" data-k="L" aria-label="${t('向左移动','Move left')}">◀</button><button type="button" data-k="R" aria-label="${t('向右移动','Move right')}">▶</button><button type="button" data-k="J" class="kitten-jump">${t('跳','Jump')}</button></div>
 </div>
 <div class="kitten-log${step===0||step===3||step===4?' is-focus':''}">
  <canvas class="kitten-timeline" aria-label="${t('按键与起落时间线','Input and landing timeline')}"></canvas>
  <div class="kitten-legend">${t('▼ 按跳　▲ 起跳　● 落地　│ 离边','▼ Press　▲ Takeoff　● Land　│ Edge')} <span>${t('黄色为缓冲，青色为土狼时间','Amber = buffer, teal = coyote time')}</span></div>
  <p class="kitten-verdict" aria-live="polite"></p>
 </div>
 <div class="kitten-bar">
  <button type="button" data-act="replay" class="is-primary" disabled>↻ ${t('用当前参数重放','Replay with settings')}</button>
  <button type="button" data-act="reset" disabled>${t('回到起点','Restart run')}</button>
  <span class="kitten-preset"><button type="button" data-act="rough">${t('粗糙版','Rough')}</button><button type="button" data-act="tuned">${t('调好版','Tuned')}</button></span>
  <button type="button" data-act="copy" class="kitten-copy">${t('复制 AI 提示词','Copy AI prompt')}</button>
 </div>
 <div class="kitten-tune">${focus.map(knob).join('')}</div>
 <details class="kitten-more"><summary>${t('其他参数','More settings')}</summary><div class="kitten-tune">${others.map(knob).join('')}</div></details>
 <details class="kitten-prompt"><summary>${t('提示词预览（随参数和失误更新）','Prompt preview (follows settings and misses)')}</summary><pre></pre></details>
</section>`
 const $=s=>root.querySelector(s)
 const view=$('.kitten-view'),g=view.getContext('2d'),stage=$('.kitten-stage'),line=$('.kitten-timeline'),lg=line.getContext('2d')
 const coinsEl=$('.kitten-coins'),modeEl=$('.kitten-mode'),hintEl=$('.kitten-hint'),verdictEl=$('.kitten-verdict'),banner=$('.kitten-banner'),startBtn=$('.kitten-start'),pre=$('.kitten-prompt pre'),copyBtn=$('.kitten-copy')
 g.imageSmoothingEnabled=false

 // ---------- audio ----------
 let ac=null
 function wakeAudio(){
  try{
   if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(A)ac=new A()}
   if(ac&&ac.state==='suspended')ac.resume()
  }catch(e){ac=null}
 }
 function tone(f1,f2,dur,type,vol){
  if(!tune.juice||!ac||ac.state!=='running')return
  const now=ac.currentTime,o=ac.createOscillator(),v=ac.createGain()
  o.type=type;o.frequency.setValueAtTime(f1,now);o.frequency.exponentialRampToValueAtTime(f2,now+dur)
  v.gain.setValueAtTime(vol,now);v.gain.exponentialRampToValueAtTime(.0001,now+dur)
  o.connect(v).connect(ac.destination);o.start(now);o.stop(now+dur+.02)
 }

 // ---------- simulation ----------
 function newSim(){
  return {s:0,x:24,y:106,vx:0,vy:0,face:1,ground:PLATS[0],leftAt:-1e9,leftBy:'',pend:null,hold:{L:0,R:0,J:0},queue:[],
   coins:new Set(),log:[],cp:{x:24,p:PLATS[0]},camX:0,sq:0,done:0,deaths:0,slideFrom:null,slide:null,verdict:null,trace:[],fx:[],flash:0}
 }
 let sim=newSim(),mode='live',rec=[],lastRec=recordings.get(step),ghost=null,replayIdx=0,replayEnd=0
 const replayBtn=$('[data-act=replay]'),restartBtn=$('[data-act=reset]')
 function updateActions(){
  replayBtn.disabled=!rec.length&&!lastRec
  restartBtn.disabled=!rec.length&&mode==='live'
 }
 updateActions()
 const now=()=>sim.s*MS
 function feed(ev){
  sim.queue.push({at:ev.s+Math.round(tune.delay/MS),k:ev.k,d:ev.d})
  if(ev.k==='J'&&ev.d)sim.log.push({t:ev.s*MS,type:'raw'})
 }
 function setVerdict(v){sim.verdict=Object.assign({at:now(),delay:tune.delay,coyote:tune.coyote,buffer:tune.buffer},v);verdictDirty=true}
 function burst(x,y,n,cols,spd,up){
  if(!tune.juice)return
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2+i;sim.fx.push({x,y,vx:Math.cos(a)*spd*(.5+(i%3)/3),vy:Math.sin(a)*spd*.6-up,life:.5+(i%4)*.08,c:cols[i%cols.length],s:i%3?1:2})}
 }
 function jump(){
  const v0=2*tune.height/(tune.rise/1000)
  sim.vy=-v0;sim.ground=null;sim.leftBy='jump';sim.leftAt=now();sim.pend=null
  sim.log.push({t:now(),type:'takeoff'})
  if(tune.juice){sim.sq=-.6;burst(sim.x,sim.y,6,['#e9e3c8','#c9c1a2'],30,4)}
  tone(330,660,.09,'square',.035)
 }
 function press(){
  const t=now()
  sim.log.push({t,type:'press',buffer:tune.buffer})
  if(sim.ground){setVerdict({kind:'ground'});jump();return}
  if(sim.leftBy==='edge'&&t-sim.leftAt<=tune.coyote){setVerdict({kind:'coyote',ms:t-sim.leftAt,t1:sim.leftAt,t2:t});jump();return}
  sim.pend={t,late:sim.leftBy==='edge'?t-sim.leftAt:null,edge:sim.leftAt}
 }
 function land(p){
  const t=now(),impact=sim.vy
  sim.y=p.y;sim.vy=0;sim.ground=p
  sim.log.push({t,type:'land'})
  sim.cp={x:p.x+Math.min(14,p.w/2),p}
  if(tune.juice){sim.sq=Math.min(1,impact/260);burst(sim.x-4,sim.y,4,['#e9e3c8','#bfb790'],26,10);burst(sim.x+4,sim.y,4,['#e9e3c8','#bfb790'],26,10)}
  tone(140,70,.07,'triangle',.06)
  const pd=sim.pend
  if(pd){
   const gap=t-pd.t
   sim.pend=null
   if(gap<=tune.buffer){setVerdict({kind:'buffer',ms:gap,t1:pd.t,t2:t});jump()}
   else if(pd.late!=null&&pd.late>tune.coyote&&pd.late<gap)setVerdict({kind:'late',ms:pd.late,t1:pd.edge,t2:pd.t})
   else setVerdict({kind:'early',ms:gap,t1:pd.t,t2:t})
  }
 }
 function supported(){
  for(const p of PLATS)if(Math.abs(p.y-sim.y)<.01&&sim.x+5>p.x&&sim.x-5<p.x+p.w)return p
  return null
 }
 function simulate(){
  const t=now()
  for(let i=0;i<sim.queue.length;i++){
   const q=sim.queue[i]
   if(q.at>sim.s)continue
   sim.queue.splice(i--,1)
   if(sim.hold[q.k]===q.d)continue
   sim.hold[q.k]=q.d
   if(q.k==='J')q.d?press():sim.log.push({t,type:'release'})
   else sim.log.push({t,type:q.d?'move':'stop',k:q.k})
  }
  const dir=sim.hold.R-sim.hold.L
  if(dir)sim.face=dir
  const acc=tune.accel?SPEED/(tune.accel/1000):1e9,brk=tune.brake?SPEED/(tune.brake/1000):1e9
  const rate=dir===0||sim.vx*dir<0?brk:acc,target=dir*SPEED,dv=rate*DT
  sim.vx=Math.abs(target-sim.vx)<=dv?target:sim.vx+Math.sign(target-sim.vx)*dv
  if(sim.ground&&dir===0&&Math.abs(sim.vx)>SPEED*.5&&sim.slideFrom==null)sim.slideFrom=sim.x
  if(dir!==0||!sim.ground)sim.slideFrom=null
  // horizontal
  sim.x+=sim.vx*DT
  for(const p of PLATS){
   if(sim.y>p.y+.5&&sim.y-15<H+80&&sim.x+5>p.x&&sim.x-5<p.x+p.w){
    if(sim.vx>0||sim.x<p.x+p.w/2)sim.x=p.x-5;else sim.x=p.x+p.w+5
    sim.vx=0
   }
  }
  sim.x=Math.max(6,Math.min(WORLD-6,sim.x))
  if(sim.slideFrom!=null&&sim.vx===0){sim.slide={from:sim.slideFrom,to:sim.x,at:t,brake:tune.brake};sim.slideFrom=null;verdictDirty=true}
  // vertical
  if(sim.ground){
   const p=supported()
   if(p)sim.ground=p
   else{sim.ground=null;sim.leftBy='edge';sim.leftAt=t;sim.log.push({t,type:'edge',coyote:tune.coyote})}
  }
  if(!sim.ground){
   const gUp=2*tune.height/Math.pow(tune.rise/1000,2),gDn=2*tune.height/Math.pow(tune.fall/1000,2)
   sim.vy=Math.min(420,sim.vy+(sim.vy<0?gUp:gDn)*DT)
   const prev=sim.y
   sim.y+=sim.vy*DT
   if(sim.vy>=0)for(const p of PLATS){
    if(prev<=p.y+.01&&sim.y>=p.y&&sim.x+5>p.x&&sim.x-5<p.x+p.w){land(p);break}
   }
  }
  if(sim.y>H+30){
   const pd=sim.pend
   if(pd&&pd.late!=null)setVerdict({kind:'late',ms:pd.late,t1:pd.edge,t2:pd.t})
   else if(!pd&&sim.leftBy==='edge')setVerdict({kind:'fell'})
   else setVerdict({kind:'pit'})
   sim.log.push({t,type:'fall'})
   sim.x=sim.cp.x;sim.y=sim.cp.p.y;sim.vx=sim.vy=0;sim.ground=sim.cp.p;sim.pend=null;sim.deaths++;sim.flash=.6;sim.leftBy=''
   tone(300,90,.25,'sawtooth',.03)
  }
  // coins & goal
  COINS.forEach(([cx,cy],i)=>{
   if(sim.coins.has(i)||Math.abs(sim.x-cx)>8||sim.y-15>cy+5||sim.y<cy-5)return
   sim.coins.add(i);sim.log.push({t,type:'coin'})
   burst(cx,cy,10,[GOLD,'#fffbe0',LIME],55,10)
   if(tune.juice)sim.fx.push({ring:1,x:cx,y:cy,life:.3})
   tone(988,1568,.12,'square',.03)
  })
  if(!sim.done&&sim.ground&&sim.x>=GOAL_X){
   sim.done=t;sim.log.push({t,type:'goal'});verdictDirty=true
   if(tune.juice)for(let i=0;i<3;i++)burst(GOAL_X+4,60,14,[LIME,GOLD,CORAL,TEAL],70,30)
   tone(523,1046,.35,'square',.04)
  }
  // camera
  const camT=sim.x-W/2+tune.lead*sim.vx/SPEED
  sim.camX+=(camT-sim.camX)*(tune.lag?1-Math.exp(-MS/tune.lag):1)
  sim.camX=Math.max(0,Math.min(WORLD-W,sim.camX))
  // juice decay
  sim.sq*=Math.exp(-DT*12);sim.flash=Math.max(0,sim.flash-DT)
  for(let i=0;i<sim.fx.length;i++){const f=sim.fx[i];f.life-=DT;if(f.life<=0){sim.fx.splice(i--,1);continue}if(!f.ring){f.x+=f.vx*DT;f.y+=f.vy*DT;f.vy+=140*DT}}
  if(sim.s%2===0&&sim.trace.length<20000)sim.trace.push(sim.x,sim.y,sim.face)
  sim.s++
 }

 // ---------- run control ----------
 function resetRun(){
  if(rec.length)lastRec=rec
  sim=newSim();rec=[];mode='live';ghost=null;banner.hidden=true;verdictDirty=true;promptDirty=true
  updateActions()
 }
 function startReplay(){
  const src=rec.length?rec:lastRec
  if(!src||!src.length){flashHint(t('先玩一段，再用新参数重放','Play a bit first, then replay with new settings'));return}
  if(sim.trace.length)ghost=sim.trace.slice()
  lastRec=src;rec=[]
  sim=newSim();mode='replay';replayIdx=0;replayEnd=lastRec[lastRec.length-1].s+240;banner.hidden=true;verdictDirty=true
  updateActions()
 }
 function setKey(k,d){
  if(held[k]===d)return
  held[k]=d
  if(mode==='replay')return
  if(mode==='replayDone'){if(!d)return;resetRun()}
  const ev={s:sim.s,k,d}
  rec.push(ev);feed(ev)
  if(rec.length===1){updateActions();verdictDirty=true}
 }
 const held={L:0,R:0,J:0}
 function releaseAll(){for(const k in held)if(held[k])setKey(k,0)}

 // ---------- drawing ----------
 function px(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
 function backdrop(cam){
  if(useLandscape){
   try{const c=shared(()=>landscape(cam,1));if(c){g.drawImage(c,0,0,W,H,0,0,W,H);return}}catch(e){useLandscape=false}
  }
  const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#4caecd');sky.addColorStop(.6,'#ffebb6');g.fillStyle=sky;g.fillRect(0,0,W,H)
  for(let i=0;i<3;i++){g.fillStyle=['#92bdbf','#619ca3','#38797c'][i];for(let x=0;x<W;x+=2){const wx=x+cam*(.2+i*.3);g.fillRect(x,70+i*14+Math.round(10*Math.sin(wx*.02+i)),2,H)}}
 }
 function drawHero(x,y,face,alpha,sq,bob){
  g.save();g.globalAlpha=alpha
  g.translate(Math.round(x),Math.round(y)+bob)
  const sx=1+Math.max(0,sq)*.35-Math.max(0,-sq)*.18,sy=1-Math.max(0,sq)*.3+Math.max(0,-sq)*.2
  g.scale(face*sx,sy)
  g.drawImage(sprite,-10,-20)
  g.restore()
 }
 function drawCoin(x,y,tm){
  const w=[4,3,1,3][Math.floor(tm*7)%4]
  px(x-w-1,y-4,2*w+2,8,INK);px(x-w,y-5,2*w,10,INK)
  px(x-w,y-4,2*w,8,GOLD)
  if(w>1){px(x-w+1,y-3,1,4,'#fffbe0');px(x+w-1,y-2,1,5,'#d9a640')}
 }
 function render(tm){
  const s=sim,cam=Math.round(s.camX)
  backdrop(cam)
  const shade=g.createLinearGradient(0,104,0,H);shade.addColorStop(0,'rgba(13,15,26,0)');shade.addColorStop(1,'rgba(13,15,26,.92)')
  g.fillStyle=shade;g.fillRect(0,104,W,H-104)
  for(const p of PLATS){
   if(p.x+p.w<cam-2||p.x>cam+W+2)continue
   for(let x=p.x;x<p.x+p.w;){const sx=x%W,w=Math.min(W-sx,p.x+p.w-x);g.drawImage(tile,sx,0,w,61,x-cam,p.y-6,w,61);x+=w}
   if(p.y+55<H)px(p.x-cam,p.y+55,p.w,H-p.y-55,INK)
   px(p.x-cam,p.y+4,1,H,'#151726');px(p.x+p.w-cam-1,p.y+4,1,H,'#151726')
  }
  // stop line
  const sl=STOP_X-cam
  if(sl>-10&&sl<W+10){for(let y=70;y<106;y+=4)px(sl,y,1,2,LIME);px(sl-1,66,13,7,INK);px(sl,67,11,5,LIME);g.fillStyle=INK;g.font='5px monospace';g.fillText('STOP',sl+1,71.5)}
  if(s.slide&&now()-s.slide.at<2200){
   const a=Math.min(s.slide.from,s.slide.to)-cam,b=Math.max(s.slide.from,s.slide.to)-cam
   px(a,s.ground?s.ground.y+2:108,Math.max(1,b-a),1,CORAL);px(a,s.ground?s.ground.y:106,1,4,CORAL);px(b,s.ground?s.ground.y:106,1,4,CORAL)
  }
  // goal flag
  const gx=GOAL_X-cam
  if(gx>-20&&gx<W+20){px(gx,52,2,48,'#e9e3c8');px(gx-1,50,4,3,GOLD);for(let i=0;i<14;i++){const wv=Math.round(Math.sin(tm*6+i*.5)*1.5);px(gx+2+i,54+wv+(i>>2)*0,1,9-(i>>1),s.done?LIME:CORAL)}}
  // coins
  COINS.forEach(([cx,cy],i)=>{if(!s.coins.has(i)&&cx-cam>-8&&cx-cam<W+8)drawCoin(cx-cam,cy+Math.round(Math.sin(tm*3+i)*1),tm+i*.13)})
  // ghost (previous version of the same inputs)
  if(ghost&&ghost.length){
   g.fillStyle='rgba(246,240,225,.35)'
   for(let i=0;i<ghost.length;i+=18){const gxp=ghost[i]-cam;if(gxp>0&&gxp<W)g.fillRect(Math.round(gxp),Math.round(ghost[i+1]-8),1,1)}
   const gi=Math.min(ghost.length-3,Math.floor(s.s/2)*3)
   if(gi>=0)drawHero(ghost[gi]-cam,ghost[gi+1],ghost[gi+2],.32,0,0)
  }
  // camera target hint
  if(step===5){const tx=Math.round(s.x+tune.lead*s.vx/SPEED-cam);px(tx-6,24,4,1,LIME);px(tx+3,24,4,1,LIME);px(tx-6,24,1,4,LIME);px(tx+6,24,1,4,LIME)}
  // hero
  const blink=s.flash>0&&Math.floor(s.flash*20)%2
  if(!blink){
   const bob=s.ground&&Math.abs(s.vx)>12?(Math.floor(s.s/9)%2?-1:0):0
   drawHero(s.x-cam,s.y,s.face,1,s.sq,bob)
  }
  for(const f of s.fx){
   if(f.ring){const r=Math.round((.3-f.life)*40);g.strokeStyle='rgba(255,226,125,'+(f.life*3)+')';g.lineWidth=1;g.strokeRect(f.x-cam-r+.5,f.y-r+.5,r*2,r*2)}
   else{g.globalAlpha=Math.min(1,f.life*2.5);px(f.x-cam,f.y,f.s,f.s,f.c);g.globalAlpha=1}
  }
 }

 // ---------- timeline ----------
 function sizeTimeline(){
  const dpr=Math.min(2,window.devicePixelRatio||1),w=Math.max(200,line.clientWidth|0)
  line.width=Math.round(w*dpr);line.height=Math.round(70*dpr);lg.setTransform(dpr,0,0,dpr,0,0)
 }
 function timeline(){
  const w=line.width/(line.height/70),Hh=70,span=4000,end=Math.max(span,now()),start=end-span,L=46
  const X=tt=>L+(tt-start)/span*(w-L-6)
  lg.clearRect(0,0,w,Hh)
  lg.fillStyle='rgba(246,240,225,.06)';lg.fillRect(L,8,w-L-6,18);lg.fillRect(L,36,w-L-6,18)
  lg.font='600 10px system-ui,sans-serif';lg.fillStyle='rgba(246,240,225,.6)'
  lg.fillText(t('按键','Keys'),6,21);lg.fillText(t('身体','Body'),6,49)
  lg.fillStyle='rgba(246,240,225,.12)'
  for(let k=Math.ceil(start/500)*500;k<=end;k+=500)lg.fillRect(Math.round(X(k)),6,1,52)
  let ground=true,gFrom=0,jFrom=null,mv={L:null,R:null}
  const bar=(a,b,y,h,c)=>{const xa=Math.max(L,X(a)),xb=Math.min(w-6,X(b));if(xb>xa){lg.fillStyle=c;lg.fillRect(xa,y,xb-xa,h)}}
  const marks=[]
  for(const e of sim.log){
   if(e.type==='takeoff'||e.type==='edge'){if(ground)bar(gFrom,e.t,40,10,'rgba(246,240,225,.55)');ground=false;marks.push(e)}
   else if(e.type==='land'||e.type==='fall'){if(!ground){ground=true;gFrom=e.t}marks.push(e)}
   else if(e.type==='press'){jFrom=e.t;marks.push(e)}
   else if(e.type==='release'){if(jFrom!=null)bar(jFrom,e.t,14,6,'rgba(212,250,101,.45)');jFrom=null}
   else if(e.type==='move')mv[e.k]=e.t
   else if(e.type==='stop'){if(mv[e.k]!=null)bar(mv[e.k],e.t,23,2,'rgba(246,240,225,.35)');mv[e.k]=null}
   else marks.push(e)
  }
  const nt=now()
  if(ground)bar(gFrom,nt,40,10,'rgba(246,240,225,.55)')
  if(jFrom!=null)bar(jFrom,nt,14,6,'rgba(212,250,101,.45)')
  for(const k of ['L','R'])if(mv[k]!=null)bar(mv[k],nt,23,2,'rgba(246,240,225,.35)')
  for(const e of marks){
   const x=X(e.t);if(x<L-1||x>w-5)continue
   if(e.type==='press'){
    if(e.buffer)bar(e.t,e.t+e.buffer,8,4,'rgba(255,207,90,.55)')
    lg.fillStyle=LIME;tri(x,10,1)
   }else if(e.type==='raw'){lg.strokeStyle=LIME;lg.lineWidth=1.2;lg.beginPath();lg.moveTo(x-4,27);lg.lineTo(x+4,27);lg.lineTo(x,32);lg.closePath();lg.stroke()}
   else if(e.type==='takeoff'){lg.fillStyle=LIME;tri(x,56,-1)}
   else if(e.type==='edge'){if(e.coyote)bar(e.t,e.t+e.coyote,36,4,'rgba(111,211,199,.7)');lg.fillStyle=CORAL;lg.fillRect(x-1,36,2,18)}
   else if(e.type==='land'){lg.fillStyle=CREAM;lg.beginPath();lg.arc(x,45,3.5,0,7);lg.fill()}
   else if(e.type==='fall'){lg.fillStyle=CORAL;lg.font='700 11px system-ui';lg.fillText('✕',x-4,50)}
   else if(e.type==='coin'){lg.fillStyle=GOLD;lg.fillRect(x-2,58,4,4)}
  }
  const v=sim.verdict
  if(v&&v.t1!=null){
   const a=X(v.t1),b=X(v.t2),bad=v.kind==='early'||v.kind==='late'
   if(b>L){lg.strokeStyle=bad?CORAL:LIME;lg.lineWidth=1.5;lg.beginPath();lg.moveTo(Math.max(L,a),63);lg.lineTo(b,63);lg.moveTo(Math.max(L,a),60);lg.lineTo(Math.max(L,a),66);lg.moveTo(b,60);lg.lineTo(b,66);lg.stroke()
    lg.fillStyle=bad?CORAL:LIME;lg.font='700 10px system-ui';lg.fillText(Math.round(v.ms)+'ms',Math.min(w-40,b+4),67)}
  }
 }
 function tri(x,y,dirn){lg.beginPath();lg.moveTo(x-4,y-3*dirn);lg.lineTo(x+4,y-3*dirn);lg.lineTo(x,y+3*dirn);lg.closePath();lg.fill()}

 // ---------- copy ----------
 const fmt=k=>k==='juice'?(tune.juice?t('开','on'):t('关','off')):tune[k]+SPEC[k][4]
 function verdictText(){
  const v=sim.verdict,ms=v&&Math.round(v.ms)
  if(sim.done&&(!v||v.at<=sim.done))return [t(`过关！金币 ${sim.coins.size}/${COINS.length} · 掉坑 ${sim.deaths} 次 · ${(sim.done/1000).toFixed(1)}s`,`Clear! Coins ${sim.coins.size}/${COINS.length} · falls ${sim.deaths} · ${(sim.done/1000).toFixed(1)}s`),'ok']
  if(!v){
   if(mode==='live'&&!rec.length&&lastRec)return [t('上次操作已保留。可调参重放，移动或跳跃会开始新录制。','Replay your last run with new settings, or move or jump to record a new run.'),'info']
   if(sim.slide)return [t(`松手后滑行 ${Math.round(Math.abs(sim.slide.to-sim.slide.from))}px · 刹车 ${sim.slide.brake}ms`,`Slid ${Math.round(Math.abs(sim.slide.to-sim.slide.from))}px after release · braking ${sim.slide.brake}ms`),'info']
   return [t('先跑一段、跳过第一个缺口。每次按跳都会在时间线留下记号。','Run and clear the first gap. Every jump press leaves a mark on the timeline.'),'info']
  }
  const map={
   ground:[v.delay?t(`在地面上按跳，延迟 ${v.delay}ms 后起跳`,`Ground jump delayed by ${v.delay}ms`):t('在地面上按跳，立刻起跳','Pressed on the ground: instant jump'),v.delay?'miss':'ok'],
   coyote:[t(`离边 ${ms}ms 后才按，土狼时间 ${v.coyote}ms 接住了`,`Pressed ${ms}ms after the edge; coyote time ${v.coyote}ms saved it`),'ok'],
   buffer:[t(`落地前 ${ms}ms 就按了，缓冲 ${v.buffer}ms 记住了它`,`Pressed ${ms}ms before landing; the ${v.buffer}ms buffer kept it`),'ok'],
   early:[t(`落地前 ${ms}ms 按跳，缓冲只有 ${v.buffer}ms，这次按键被吞。调大缓冲，或晚一点按。`,`Pressed ${ms}ms before landing; buffer is only ${v.buffer}ms, so the press was dropped. Raise the buffer or press later.`),'miss'],
   late:[t(`跑出平台 ${ms}ms 后才按，土狼时间只有 ${v.coyote}ms，没跳起来。调大土狼时间，或早一点按。`,`Pressed ${ms}ms after leaving the edge; coyote time is only ${v.coyote}ms, so no jump. Raise coyote time or press earlier.`),'miss'],
   fell:[t('走出边缘掉进缺口，这次没有按跳。','Walked off into the gap without pressing jump.'),'miss'],
   pit:[t('跳了但没够到对岸。试试靠近边缘再起跳，或调上升/下落时间。','Jumped but fell short. Take off later at the edge, or tune rise/fall time.'),'miss']
  }
  return map[v.kind]||['','info']
 }
 function promptText(){
  const v=sim.verdict,ms=v?Math.round(v.ms):0
  const slide=sim.slide?Math.round(Math.abs(sim.slide.to-sim.slide.from)):null
  const params=Object.keys(SPEC).map(k=>(en?NAMES[k][1]:NAMES[k][0])+' '+fmt(k)).join(en?', ':'，')
  let fix
  if(v&&v.kind==='early')fix=t(`加入 ${Math.ceil((ms+30)/10)*10}ms 的跳跃输入缓冲：落地前这么早按下，落地时自动起跳一次；超过这个时间就过期；持续按住不重复起跳。`,`Add a ${Math.ceil((ms+30)/10)*10}ms jump input buffer: a press this early before landing jumps once on touchdown, older presses expire, and holding the key never repeats.`)
  else if(v&&v.kind==='late')fix=t(`把土狼时间（离开平台后仍可起跳的宽限）设为 ${Math.ceil((ms+30)/10)*10}ms，只对走出边缘生效，已经起跳的不算。`,`Set coyote time (grace to jump after leaving a ledge) to ${Math.ceil((ms+30)/10)*10}ms, only for walking off an edge, not after a jump.`)
  else if(v&&v.kind==='fell')fix=t('先不改手感数值。在缺口前 24px 的地面画一条提示线，并把离边时刻标在回放上。','Do not change feel values yet. Draw a hint line 24px before each gap and mark the edge-leave moment on the replay.')
  else if(v&&v.kind==='pit')fix=t(`保持跳高 ${tune.height}px，把上升时间从 ${tune.rise}ms 调到 ${Math.min(700,tune.rise+40)}ms 对照一次，看能否越过缺口，不加二段跳。`,`Keep jump height ${tune.height}px, try rise time ${Math.min(700,tune.rise+40)}ms instead of ${tune.rise}ms, and check the gap without adding a double jump.`)
  else fix=[
   tune.delay?t(`去掉按键到动作之间的 ${tune.delay}ms 延迟，按下当帧就开始起跳。`,`Remove the ${tune.delay}ms delay between key and action; start the jump on the press frame.`):t('保持按下当帧响应，再加 2 帧起跳拉伸，让按下立刻看得见。','Keep same-frame response and add a 2-frame takeoff stretch so the press is visible at once.'),
   slide!=null&&slide>8?t(`把松手刹车从 ${tune.brake}ms 缩短到 ${Math.max(40,Math.round(tune.brake/2/10)*10)}ms，让小猫松手后滑行不超过 6px（现在 ${slide}px）。`,`Cut braking from ${tune.brake}ms to ${Math.max(40,Math.round(tune.brake/2/10)*10)}ms so the kitten slides under 6px after release (now ${slide}px).`):t(`把起步加速调到 ${Math.min(tune.accel,90)}ms 到全速，松手后在 STOP 线前停住。`,`Reach full speed in ${Math.min(tune.accel,90)}ms and stop before the STOP line on release.`),
   t(`保持跳高 ${tune.height}px 不变，上升 ${tune.rise}ms，下落改为 ${Math.max(120,Math.round(tune.fall*.8/10)*10)}ms，让落地更干脆；不要加主动快速下落。`,`Keep jump height ${tune.height}px and rise ${tune.rise}ms; change fall to ${Math.max(120,Math.round(tune.fall*.8/10)*10)}ms for a crisper landing. No manual fast-fall.`),
   t(`按下跳跃到小猫离地不超过 1 帧；输入延迟现在是 ${tune.delay}ms，请改为 0。`,`Takeoff must start within 1 frame of the press; input delay is ${tune.delay}ms now, make it 0.`),
   t(`把土狼时间设为 ${Math.max(tune.coyote,90)}ms，跳跃缓冲设为 ${Math.max(tune.buffer,100)}ms，两个计时器分开调。`,`Set coyote time to ${Math.max(tune.coyote,90)}ms and jump buffer to ${Math.max(tune.buffer,100)}ms, tuned as two separate timers.`),
   t(`镜头向移动方向前视 ${Math.max(tune.lead,30)}px，水平跟随时间常数 ${Math.min(Math.max(tune.lag,100),240)}ms，跳跃时不跟随垂直方向。`,`Camera leads ${Math.max(tune.lead,30)}px in the move direction with a ${Math.min(Math.max(tune.lag,100),240)}ms horizontal follow; no vertical follow during jumps.`),
   t('金币拾取加 0.3s 闪光圈与上抛火花、短促高音；落地加两团尘土和 1 帧压扁。不改碰撞与数值。','On coin pickup add a 0.3s sparkle ring, rising sparks and a short high blip; on landing add two dust puffs and a 1-frame squash. Keep collisions and numbers unchanged.')
  ][step]
  const seen=v?verdictText()[0]:t('暂无失误记录。','No miss recorded yet.')
  return en
   ?`I'm making a 2D pixel platformer level: a kitten runs, jumps over gaps and collects coins.\nCurrent feel settings: ${params}.\nWhat just happened: ${seen}\nChange only one thing: ${fix}\nKeep every other value as is, expose this value as a tunable parameter, and mark jump press, takeoff and landing on the replay so I can compare the same inputs before and after.`
   :`我在做一个 2D 像素平台跳跃关卡：小猫跑、跳，越过缺口捡金币。\n当前手感参数：${params}。\n刚才发生了什么：${seen}\n这次只改一个条件：${fix}\n其他数值保持不变，把这个数值做成可调参数，并在回放上标出按跳、离地和落地时刻，方便我用同一段输入对比改前改后。`
 }
 let verdictDirty=true,promptDirty=true,hintTimer=0,hintMsg=''
 function flashHint(m){hintMsg=m;hintTimer=2.2}
 function hud(dt){
  coinsEl.textContent='● '+sim.coins.size+'/'+COINS.length
  const label=mode==='live'?(rec.length?t('● 录制中','● REC'):lastRec?t('可重放','Replay ready'):t('● 待录制','● READY')):mode==='replay'?t('▶ 重放','▶ REPLAY'):t('重放完 · 按键重新录','Replay done · press to record')
  if(modeEl.textContent!==label){modeEl.textContent=label;modeEl.dataset.mode=mode}
  hintTimer=Math.max(0,hintTimer-dt)
  const hint=hintTimer>0?hintMsg:(!armed&&started?t('点画面以继续操控','Click the scene to control'):'')
  if(hintEl.textContent!==hint)hintEl.textContent=hint
  if(sim.done&&banner.hidden){banner.hidden=false;banner.textContent=t('过关！','Clear!')}
  if(verdictDirty){
   verdictDirty=false;promptDirty=true
   const [txt,cls]=verdictText()
   verdictEl.textContent=txt;verdictEl.dataset.tone=cls
  }
  if(promptDirty&&pre.parentElement.open){pre.textContent=promptText();promptDirty=false}
 }
 function syncKnobs(){
  root.querySelectorAll('[data-key]').forEach(el=>{const k=el.dataset.key;if(el.type==='checkbox')el.checked=!!tune[k];else el.value=tune[k]})
  root.querySelectorAll('[data-out]').forEach(el=>{el.textContent=fmt(el.dataset.out)})
  verdictDirty=true
 }
 syncKnobs()

 // ---------- events ----------
 let armed=false,started=false
 const listeners=[]
 const on=(el,ev,fn,opt)=>{el.addEventListener(ev,fn,opt);listeners.push([el,ev,fn,opt])}
 function arm(){armed=true;started=true;startBtn.hidden=true;wakeAudio()}
 function focusGame(){arm();stage.focus({preventScroll:true})}
 on(window,'keydown',e=>{
  if(!armed||e.metaKey||e.ctrlKey||e.altKey||e.target!==stage)return
  const k=KEYMAP[e.code]
  if(k){e.preventDefault();if(!e.repeat)setKey(k,1);return}
  if(e.code==='KeyR'){e.preventDefault();releaseAll();resetRun()}
  else if(e.code==='KeyE'){e.preventDefault();releaseAll();startReplay()}
 })
 on(window,'keyup',e=>{const k=KEYMAP[e.code];if(k&&held[k]){e.preventDefault();setKey(k,0)}})
 on(window,'blur',releaseAll)
 on(stage,'blur',()=>{armed=false;releaseAll()})
 on(stage,'focus',()=>{if(started)armed=true})
 on(stage,'click',e=>{if(!e.target.closest('.kitten-pad'))focusGame()})
 root.querySelectorAll('.kitten-pad button').forEach(b=>{
  const k=b.dataset.k
  const down=e=>{e.preventDefault();focusGame();try{b.setPointerCapture(e.pointerId)}catch(_){}b.classList.add('is-down');setKey(k,1)}
  const up=()=>{b.classList.remove('is-down');setKey(k,0)}
  on(b,'pointerdown',down);on(b,'pointerup',up);on(b,'pointercancel',up);on(b,'lostpointercapture',up)
  on(b,'contextmenu',e=>e.preventDefault())
  on(b,'click',e=>{if(e.detail===0){focusGame();setKey(k,1);setKey(k,0)}})
 })
 root.querySelectorAll('[data-key]').forEach(el=>{
  on(el,'input',()=>{const k=el.dataset.key;tune[k]=el.type==='checkbox'?(el.checked?1:0):+el.value;const o=root.querySelector(`[data-out="${k}"]`);if(o)o.textContent=fmt(k);remember();verdictDirty=true})
  if(el.type==='range')on(el,'pointerup',()=>{if(started)stage.focus({preventScroll:true})})
 })
 async function copyPrompt(){
  const text=promptText()
  pre.textContent=text
  let ok=false
  try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(text);ok=true}}catch(e){ok=false}
  if(!ok){const ta=document.createElement('textarea');ta.value=text;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;left:-9999px;top:0';root.append(ta);ta.select();try{ok=document.execCommand('copy')}catch(e){ok=false}ta.remove()}
  copyBtn.textContent=ok?t('已复制 ✓','Copied ✓'):t('请从预览中复制','Copy from preview')
  if(!ok)pre.parentElement.open=true
  setTimeout(()=>{if(copyBtn.isConnected)copyBtn.textContent=t('复制 AI 提示词','Copy AI prompt')},1600)
 }
 root.querySelectorAll('[data-act]').forEach(b=>on(b,'click',()=>{
  const a=b.dataset.act
  if(a==='replay'){releaseAll();startReplay()}
  else if(a==='reset'){releaseAll();resetRun()}
  else if(a==='rough'||a==='tuned'){for(const k in SPEC)tune[k]=a==='rough'?ROUGH[k]:SPEC[k][3];syncKnobs();remember();flashHint(a==='rough'?t('已换粗糙版','Rough settings'):t('已换调好版','Tuned settings'))}
  else if(a==='copy'){copyPrompt();return}
  if(started||a==='replay'||a==='reset')focusGame()
 }))
 on($('.kitten-prompt'),'toggle',()=>{promptDirty=true})
 let ro=null
 if(window.ResizeObserver){ro=new ResizeObserver(sizeTimeline);ro.observe(line)}else on(window,'resize',sizeTimeline)
 sizeTimeline()

 // ---------- loop ----------
 let raf=0,last=performance.now(),acc=0,alive=true
 function frame(tm){
  if(!alive)return
  const dt=Math.min(.1,Math.max(0,(tm-last)/1000));last=tm;acc+=dt
  let n=0
  while(acc>=DT&&n<24){
   if(mode==='replay'){
    while(replayIdx<lastRec.length&&lastRec[replayIdx].s<=sim.s)feed(lastRec[replayIdx++])
    if(sim.s>replayEnd){mode='replayDone';verdictDirty=true}
   }
   if(mode==='replay'||(mode==='live'&&rec.length))simulate()
   acc-=DT;n++
  }
  if(n===24)acc=0
  render(tm/1000);timeline();hud(dt)
  raf=requestAnimationFrame(frame)
 }
 raf=requestAnimationFrame(frame)

 const cleanup=function(){
  if(!alive)return
  releaseAll()
  if(rec.length||lastRec)recordings.set(step,rec.length?rec:lastRec)
  alive=false;cancelAnimationFrame(raf)
  for(const [el,ev,fn,opt] of listeners)el.removeEventListener(ev,fn,opt)
  listeners.length=0
  if(ro)ro.disconnect()
  if(ac){try{ac.close()}catch(e){}ac=null}
  root.replaceChildren()
 }
 return cleanup
}
})()
