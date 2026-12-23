{
 const lane=['MOBA 与兵线','MOBA & laning'],stats=['角色与属性','RPG stats']
 const teal='#54f1de',ember='#ff7763',rim='#181831',sand='#f4cb78'
 function orb(x,y,r,c,outline){
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2)
  ctx.fillStyle=c;ctx.fill()
  if(outline){ctx.lineWidth=1.5;ctx.strokeStyle=outline;ctx.stroke()}
 }
 function line(x,y,u,v,c,w=2){
  ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
 }
 const shapes=new Map()
 function plate(d,c,outline=rim){
  if(!shapes.has(d))shapes.set(d,new Path2D(d))
  const p=shapes.get(d)
  ctx.fillStyle=c;ctx.fill(p)
  if(outline){ctx.strokeStyle=outline;ctx.lineWidth=1.25;ctx.stroke(p)}
 }
 function ruin(night=false){
  ctx.lineJoin='round'
  box(0,0,384,140,night?'#24233e':'#21534d')
  box(0,30,384,83,rim)
  box(0,32,384,78,night?'#775c71':'#aea690')
  for(let j=0;j<3;j++)for(let i=-1;i<12;i++){
   const x=i*36+j%2*18,y=35+j*24
   box(x,y,35,23,night?'#54405f':(i+j)%3?'#808590':'#858c96')
   box(x,y,35,1,night?'#a17886':'#c5c5b9')
   box(x+8,y+5,10,2,'#191b361c')
  }
  for(const y of [7,135]){
   for(let i=0;i<31;i++){
    const x=i*13,h=y+(i*17%21)-10
    orb(x,h,14,night?'#332a51':'#153e46')
    orb(x,h-4,11,night?'#543d68':'#287260')
    orb(x-2,h-6,7,night?'#70517c':'#449876')
    orb(x+2,h-7,2,night?'#ba7792':'#a6c563')
   }
  }
  for(const y of [33,108]){
   box(0,y,384,1,sand)
   for(const x of [12,83,301,372]){
    box(x-8,y-6,16,12,rim);box(x-6,y-6,12,9,'#847894')
    orb(x,y-2,4,night?ember:teal,rim)
   }
  }
 }
 function hp(x,y,p,color,w=36){
  box(x-w/2-1,y-1,w+2,7,rim);box(x-w/2,y,w*clamp(p),5,color)
 }
 function pawn(x,y,color=teal,scale=1){
  ctx.save();ctx.translate(x,y);ctx.scale(scale*(color===teal?1:-1),scale)
  orb(0,3,9,'#16142966')
  plate('M-8 -3L-10 7 -3 5 1 9 6 5 5 -4Z',color)
  plate('M-7 -2L-4 -9 4 -10 8 -4 6 3 -3 4Z','#d6e2e3')
  plate('M-4 -2L8 -3 6 2 -4 2Z',rim)
  box(1,-2,4,2,color)
  plate('M-4 -8L-5 -12 4 -10 2 -6Z',color)
  line(8,6,13,-5,rim,3);line(9,4,13,-5,sand,1.5)
  ctx.restore()
 }
 function mage(x,y,t,color=teal,scale=1){
  ctx.save();ctx.translate(x,y);ctx.scale(color===teal?scale:-scale,scale)
  orb(-1,5,12,'#19163380')
  ctx.translate(0,Math.sin(t*7)*1.3)
  plate('M-6 -9Q-17 -2 -16 11L-8 9 -9 14 6 11 9 -5Z',color)
  plate('M-5 -7L-9 7 0 12 6 8 4 -5Z','#444369')
  plate('M-9 -4L-14 -16 -3 -13 5 -18 10 -4 5 2 -6 2Z',color)
  plate('M-5 -4L3 -10 8 -5 6 1 -4 1Z',rim)
  box(0,-5,2,3,'white');box(5,-5,2,3,'white')
  line(10,12,14,-10,rim,4);line(10,12,14,-10,sand,2)
  orb(14,-11,5,sand,rim);orb(14,-11,3,color)
  orb(10,2,3,'#fff5be',rim)
  ctx.restore()
 }
 function shot(age,x,y,u,v,color=teal,duration=.35){
  if(age<0||age>duration+.3)return
  if(age>=duration){spark(u,v,age-duration,17);return}
  const p=age/duration,a=x+(u-x)*p,b=y+(v-y)*p
  line(a,b,a-(u-x)*.13,b-(v-y)*.13,color,3)
  orb(a,b,5,color,rim);orb(a,b,2,'white')
 }
 function turret(x,y,color){
  orb(x,y,20,rim);orb(x,y,17,'#777693',sand)
  orb(x,y,13,'#343553',rim)
  ctx.save();ctx.translate(x,y)
  plate('M-14 2L-15 -17 -5 -11 5 -11 15 -17 14 2 0 12Z','#c2c3cf')
  plate('M-8 -9L0 -24 8 -9 0 4Z',color)
  plate('M0 -21L6 -9 0 -1Z','#fff9cd',null)
  ctx.restore()
 }
 entry('last-hit',['补刀','Last Hit'],lane,
 ['小兵倒下时，打出最后一击的英雄获得金币。观察自己的法球落地时，小兵还剩多少生命。','The hero who lands the finishing blow earns gold. Watch the minion’s health as your spell lands.'],
 ['小兵有 60 点生命，友军每次打 20 点。你的法球只有 25 点伤害，等第二次友军攻击后再补刀。','The minion starts with 60 HP. Allies deal 20 per hit. Wait for the second hit before your 25-damage spell lands.'],
 ['小兵有 60 HP，友军在 0.6、1.2、1.8 秒各打 20。英雄法球在 $ 命中并造成 25 伤害。只给完成击杀的英雄 30 金币，同帧友军先结算。','Give a minion 60 HP. Allied hits deal 20 at 0.6, 1.2 and 1.8 s. The hero hits for 25 at $. Resolve allied hits first on ties. Award 30 gold only if the hero finishes the minion.'],
 ['命中时刻','Impact time'],[400,2200,50,1450,'ms',850],(t,v)=>{
  ruin();mage(65,77,t);pawn(161,61)
  const hit=v/1000
  let health=60,earned=false
  const events=[.6,1.2,1.8].map(time=>({time,hero:false}))
  events.push({time:hit,hero:true})
  for(const e of events.sort((a,b)=>a.time-b.time)){
   if(health>0)shot(t-e.time+.35,e.hero?79:172,e.hero?67:61,256,71,e.hero?teal:gold)
   if(e.time<=t&&health>0){
    health=Math.max(0,health-(e.hero?25:20));earned=e.hero&&!health
   }
  }
  if(health)pawn(256,71,ember,1.4)
  hp(256,46,health/60,ember,48)
  tag(health+' HP',256,12)
  tag(tr('金币 ','Gold ')+(earned?'+30':'0'),69,11,earned?'#886113':rim)
 })
 entry('freeze-lane',['控线','Lane Freeze'],lane,
 ['让交战点留在己方塔前。这里用双方每秒清掉的小兵数演示兵线的移动方向。','Hold the clash near your own tower. The difference in clear rates determines which way the wave drifts here.'],
 ['敌方每秒清两只。你也清两只时，交战点留在塔外。清得过快就会把兵线送远。','The enemy clears two per second. Match that rate to hold the clash outside your tower. Clear faster and it moves away.'],
 ['己方塔在横坐标 40，交战点从 134 开始。己方每秒清 $ 只，敌方每秒清两只。按清兵速度差乘 16 px/s 模拟交战点移动。','Place a friendly tower at x=40 and a clash at x=134. Clear $ minions per second against two per second. Move the clash by 16 px/s per unit of rate advantage.'],
 ['每秒清兵','Clears per second'],[1,5,1,2,'',5],(t,v)=>{
  ruin();turret(40,71,teal)
  const x=134+t*(v-2)*16
  line(134,33,134,108,gold)
  for(const y of [54,88]){
   pawn(x-16,y);pawn(x+16,y,ember);spark(x,y,t%.5,9)
  }
  tag(tr('距塔 ','Tower gap ')+Math.round(x-40)+' px',x,6)
 })
 entry('slow-push',['慢推线','Slow Push'],lane,
 ['让前排多撑一会儿，后续援兵就有机会赶上，几小队兵会合成一大波。','Keep the front line occupied so reinforcements catch up. Several small groups can merge into one big push.'],
 ['准备争夺野区目标前，先堆一波兵。敌方若离开防线，整队小兵就会一起前进。','Build a wave before contesting an objective. If defenders leave, the whole group advances together.'],
 ['前排在横坐标 210 等待 $ 再以每秒 100 px 推进。两排援兵从 90 和 10 出发，每秒走 100 px，每排在前排身后 24 px 处跟进。','Hold the lead row at x=210 for $, then push at 100 px/s. Start two reinforcement rows at 90 and 10. Move at 100 px/s and stop 24 px behind the preceding row.'],
 ['交战停留','Clash duration'],[500,2500,100,1900,'ms',600],(t,v)=>{
  ruin()
  const x=Math.min(329,210+100*Math.max(0,t-v/1000))
  let joined=0
  for(const [i,start] of [210,90,10].entries()){
   const pos=Math.min(x-i*24,start+t*100)
   if(pos===x-i*24)joined+=2
   pawn(pos,56);pawn(pos,87)
  }
  if(t<v/1000){pawn(241,71,ember);spark(226,71,t%.5,12)}
  tag(tr('前队 ','Together ')+joined+'/6',x,5)
 })
 entry('wave-clear',['清线','Wave Clear'],lane,
 ['清线是尽快消灭一波敌兵。观察一发横扫能同时打掉几只小兵，以及何时清空整队。','Wave clear removes an enemy group quickly. Count how many minions each sweep hits and when the last one falls.'],
 ['赶去支援队友前要先清掉六只兵。一击能打三只，就能在第二次横扫后离开。','Clear six minions before rotating to help a teammate. Hitting three at once frees you after the second sweep.'],
 ['六只小兵依次排开。从第 0.4 秒起每隔 0.4 秒施放横扫，一次击倒最多 $ 只。显示剩余数量和清空用时。','Line up six enemies. Sweep every 0.4 seconds starting at 0.4 s. Remove up to $ per sweep. Show the remaining count and time to clear.'],
 ['每次目标数','Targets per sweep'],[1,6,1,3,'',1],(t,v)=>{
  ruin();mage(54,72,t)
  const n=Math.floor(t/.4+1e-8),kills=Math.min(6,n*v)
  for(let i=0;i<6;i++){
   const x=126+41*i
   if(i>=kills)pawn(x,71,ember,1.35)
   else spark(x,71,t-(Math.floor(i/v)+1)*.4,16)
  }
  if(n*v<6)line(75+51*(t/.4-n),71,75+51*(t/.4-n)+v*41-24,71,teal,4)
  tag(kills===6?tr('清空 ','Clear ')+(.4*Math.ceil(6/v)).toFixed(1)+' s':tr('剩余 ','Left ')+(6-kills),192,8)
 })
 entry('tower-dive',['越塔','Tower Dive'],lane,
 ['冲进对方防御塔的射程追击英雄，就要承担塔的攻击。看蓝方法师能否活着退出红圈。','Chasing a hero into turret range exposes you to tower fire. See if the blue mage escapes the circle alive.'],
 ['防御塔每次打掉 35 点生命。多追半秒，就可能多挨致命的一击。','The turret deals 35 damage per hit. Staying half a second longer can turn a chase into a lethal dive.'],
 ['法师以 100 HP 进入塔下，停留 $ 后离开。塔每半秒命中一次，每击扣 35，离开同帧先结算伤害。生命归零时停止移动。','Enter turret range with 100 HP and leave after $. Apply 35 damage every half second, including a hit on the exit frame. Stop moving at zero HP.'],
 ['塔下时间','Time in range'],[500,2100,100,1200,'ms',1700],(t,v)=>{
  ruin();orb(262,71,112,'#ff583940',ember);turret(262,71,ember);mage(324,70,t,ember)
  const d=t-.4,s=v/1000,n=Math.max(0,Math.floor(Math.min(d,s)*2+1e-8)),health=Math.max(0,100-35*n)
  const x=150+Math.max(-100,Math.min(.4,d,s-d)*180)
  if(health)mage(x,71,t)
  if(d>=0&&d<=s&&d%0.5<.12&&n>0&&n<=3)line(262,61,x,71,ember,4)
  tag(health+' HP',84,13)
 })
 entry('ward',['插眼','Warding'],lane,
 ['视野守卫能在英雄离开后继续侦察。观察红方经过时，守卫是否还在生效。','A ward keeps watch after you leave. See whether it is still active when the enemy passes.'],
 ['在河道入口放一枚眼。红方晚到一步，短时守卫已经消失，队友收不到预警。','Ward the river entrance. A late arrival slips past if the short-lived ward has already expired.'],
 ['在路中央放置持续 $、视野半径 80 px 的守卫。敌人从右侧以每秒 120 px 移动，仅在有效范围内显示。','Place a ward in the lane center for $ with an 80 px radius. Move an enemy from the right at 120 px/s. Reveal it only within active vision.'],
 ['守卫时长','Ward duration'],[300,3000,100,2400,'ms',700],(t,v)=>{
  ruin();const x=372-120*t,on=t<v/1000
  box(0,0,384,140,'#12142a9e')
  if(on){
   orb(192,52,80,'#64fff530',teal)
   line(192,47,192,63,sand,5);orb(192,47,11,sand,rim);orb(192,47,7,teal,rim)
   orb(192+3*Math.sin(t*6),47,3,rim)
   if(Math.hypot(x-192,34)<=80)mage(x,86,t,ember)
  }
  tag(Math.max(0,v-Math.round(t*1000))+' ms',65,10)
 })
 entry('recall',['回城','Recall'],lane,
 ['原地引导结束后英雄返回基地。这里受到伤害会打断引导，注意进度条和来袭法球的先后。','Finish channeling to return to base. Damage interrupts the channel here. Watch the incoming shot race the bar.'],
 ['残血撤退时，敌人还有一发远程攻击。回城能否赶在法球打到之前完成？','An enemy fires one last shot as you retreat. Can you reach base before it connects?'],
 ['英雄引导 $ 后传回左侧基地。敌方法球在第 1.6 秒到达原位，若引导尚未结束或刚好同帧则打断。','Channel for $ to teleport home on the left. An enemy shot reaches the original position at 1.6 s. Interrupt any unfinished channel, including a tie.'],
 ['引导时长','Channel time'],[600,2500,100,1200,'ms',2100],(t,v)=>{
  ruin();turret(43,71,teal);mage(333,71,t,ember)
  const home=t>=v/1000&&v<1600,broken=t>=1.6&&!home
  if(!home&&!broken)orb(194,72,23+4*Math.sin(12*t),'#56ffff33',teal)
  mage(home?86:194,72,t);shot(t-.6,316,60,194,72,ember,1)
  hp(194,103,broken?0:t*1000/v,teal,94)
  tag(home?tr('已回城','Home'):broken?tr('被打断','Interrupted'):tr('引导中','Channeling'),194,9)
 })
 entry('gank',['游走抓人','Gank'],lane,
 ['队友从另一条路线突然加入战斗。看增援赶到路口时，红方是否已经逃走。','An ally joins the fight from another route. Watch whether the enemy has escaped before help arrives.'],
 ['中路把对手逼向河道。打野早点动身，才有机会从侧面截住对手。','A laner forces the enemy toward the river. An early rotation lets the jungler cut off the escape.'],
 ['红方从横坐标 140 以每秒 70 px 撤退。蓝方援兵延迟 $ 后从侧路用 0.6 秒抵达 266 处，提前到达则拦截。','Retreat east from x=140 at 70 px/s. After $, send a flanker down the side path to x=266 in 0.6 seconds. Stop the enemy if help arrives in time.'],
 ['出发延迟','Start delay'],[0,2000,100,750,'ms',1600],(t,v)=>{
  ruin();box(245,0,42,74,'#8594a1')
  const p=clamp((t-v/1000)/.6),caught=v<=1200&&t>=1.8,x=caught?266:140+t*70
  mage(x-64,78,t);mage(x,78,t,ember);mage(266,9+36*p,t)
  if(caught)orb(x,78,22,'#ffbd3636',gold)
  tag(caught?tr('拦住','Caught'):t>=1.8?tr('逃脱','Escaped'):tr('追击','Chase'),66,7)
 })

 function duel(t,health,enemy,age,reverse=false){
  ruin(true)
  mage(84,79,t,teal,1.5)
  if(enemy>0)monster(245,105,1.25,t,reverse?-1:age)
  else orb(277,96,11,'#332841',sand)
  hp(85,36,health/100,teal,77);hp(283,36,enemy/100,ember,77)
  tag(health+' HP',85,9);tag(enemy+' HP',283,9)
  if(reverse)shot(age+.5,250,69,84,73,ember,.5)
  else shot(age+.5,105,62,252,73,teal,.5)
 }
 entry('armor',['护甲','Armor'],stats,
 ['护甲能减少受到的物理伤害。比较同一记攻击落下后，左侧角色还剩多少生命。','Armor reduces incoming physical damage. Compare how much health the mage keeps after the same blow.'],
 ['这里采用递减公式。护甲从零升到一百，受到的伤害减半。再堆一百，伤害降到原来的三分之一。','Here 100 armor halves incoming damage. Another 100 reduces it to a third of the original hit.'],
 ['角色初始生命 100，护甲为 $。第 1 秒受到 90 点物理攻击，实际伤害为 9000 除以护甲加 100 的和，四舍五入。','Start at 100 HP with $ armor. At one second, take a physical hit of 90. Round the damage from 9000 divided by (armor + 100).'],
 ['护甲值','Armor'],[0,200,10,100,'',0],(t,v)=>{
  const loss=t>=1?Math.round(9000/(100+v)):0
  duel(t,100-loss,100,t-1,true)
  orb(84,79,33,'#69deff23','#98efff')
  tag(tr('承伤 ','Taken ')+loss,192,113)
 })
 entry('armor-pen',['护甲穿透','Armor Penetration'],stats,
 ['固定穿透让攻击忽略一部分护甲。这次命中按剩下的有效护甲计算伤害。','Flat penetration ignores a fixed amount of armor. Only the remaining armor mitigates this hit.'],
 ['目标有 100 护甲。穿透 50 点后，这一击只按 50 护甲结算。','Against 100 armor, 50 points of penetration leave only 50 effective armor for the hit.'],
 ['目标有 100 HP 和 100 护甲，攻击者有 $ 点固定穿透。有效护甲最低为零。第 1 秒伤害取 9000 除以（100 加有效护甲）的四舍五入值。','Give the target 100 HP and 100 armor. Subtract $ flat penetration, flooring effective armor at zero. At 1 s deal round(9000 / (100 + effective armor)).'],
 ['固定穿透','Penetration'],[0,100,5,80,'',0],(t,v)=>{
  const armor=100-v
  duel(t,100,t>=1?100-Math.round(9000/(100+armor)):100,t-1)
  for(let i=0;i<10;i++)box(228,47+i*6,5,5,i*10<armor?'#b0faff':rim)
  tag(tr('有效护甲 ','Effective armor ')+armor,192,113)
 })
 entry('lifesteal',['生命偷取','Lifesteal'],stats,
 ['按实际造成的伤害回复自身生命。观察每次命中后，绿色光点带回多少生命。','Recover a share of the damage dealt. Watch the green motes carry health back after each hit.'],
 ['只剩 40 点生命，连续两次各打 40 点伤害。偷取率为一半时，共能回复 40 点。','At 40 HP, land two 40-damage hits. With 50% lifesteal you regain 40 HP in total.'],
 ['攻击者初始 40 HP，在 0.8 和 1.8 秒各造成 40 点实际伤害。每次在 0.3 秒后回复伤害的 $，生命不超过 100。','Start at 40 HP and deal 40 damage at 0.8 and 1.8 s. After each hit wait 0.3 s and heal for $ of damage, capped at 100 HP.'],
 ['偷取率','Lifesteal'],[0,100,5,50,'%',0],(t,v)=>{
  const hpNow=Math.min(100,40+Math.round((Number(t>=1.1)+Number(t>=2.1))*40*v/100))
  duel(t,hpNow,100-40*(Number(t>=.8)+Number(t>=1.8)),t<1.3?t-.8:t-1.8)
  const p=(t-.8)%1/.3
  if(t>=.8&&t<2.1&&p<=1&&v)orb(252-168*p,73+arc(p,27),5,teal,rim)
  tag('+'+(hpNow-40)+' HP',192,113)
 })
 entry('crit-damage',['暴击伤害','Critical Damage'],stats,
 ['暴击发生时，普通伤害会乘上一个倍率。第一发普通命中，第二发必定暴击。','Critical hits multiply normal damage. Compare the opening normal shot with a guaranteed critical strike.'],
 ['一发普通攻击打掉 20 点生命，三倍暴击则打掉 60 点。可以用固定暴击来测试装备收益。','A normal hit deals 20. A triple critical deals 60. Force a critical to compare equipment bonuses.'],
 ['目标有 100 HP。第 0.8 秒普通命中造成 20 点伤害，第 1.8 秒保证暴击，基础伤害仍为 20，暴击倍率为 $。','Give the target 100 HP. Deal 20 at 0.8 s, then guarantee a critical hit at 1.8 s for 20 base damage with a $ multiplier.'],
 ['暴击倍率','Crit multiplier'],[1,4,.5,3,'×',1.5],(t,v)=>{
  duel(t,100,t<.8?100:t<1.8?80:80-20*v,t<1.3?t-.8:t-1.8)
  if(t>=.8)tag(t<1.8?tr('普通 20','Normal 20'):tr('暴击 ','Critical ')+20*v,192,113,t<1.8?rim:'#a33928')
 })
 entry('regen',['生命再生','Health Regeneration'],stats,
 ['即使没有攻击目标，角色也可以随时间恢复生命。观察头顶血条每隔半秒跳动一次。','Regeneration restores health over time even without attacking. Watch the bar rise every half second.'],
 ['撤回安全区等待下一次交锋。每秒恢复 20 点时，两秒能从 30 点回到 70 点。','Wait in safety between fights. At 20 HP per second, two seconds take you from 30 HP to 70.'],
 ['从 30 HP 开始，设每秒再生 $ 点，每半秒结算一半。显示绿色上升光点，满 100 后停止。','Start at 30 HP. Regenerate $ HP per second in half-second ticks. Show rising green motes until reaching 100 HP.'],
 ['每秒回复','HP per second'],[0,40,2,20,'',4],(t,v)=>{
  ruin(true)
  const h=Math.min(100,30+Math.floor(t*2)*v/2)
  orb(192,78,39,'#43d6bb55',teal)
  mage(192,78,t,teal,1.6)
  if(h<100&&v)for(let i=0;i<6;i++)orb(166+10*i,103-(t*35+i*22)%57,2,teal)
  hp(192,31,h/100,teal,103);tag(h+' HP',192,8)
 })
 entry('shield-duration',['护盾持续时间','Shield Duration'],stats,
 ['临时护盾会在倒计时结束时消失。即使还有剩余护盾，过期后也无法再挡伤害。','Temporary shields expire when their timer ends. Even unused protection vanishes before a late hit.'],
 ['提前套上 50 点护盾，敌方在 1.5 秒后打来。护盾若还在，生命值只会少 10 点。','Cast a 50-point shield before an attack lands at 1.5 s. If it lasts long enough, only 10 damage reaches health.'],
 ['满血 100 的角色获得 50 点护盾，持续 $。第 1.5 秒承受 60 伤害，护盾优先吸收，同帧先处理过期。','Give a 100 HP mage a 50-point shield lasting $. Apply 60 damage at 1.5 s to the shield first. Expire it before impact on ties.'],
 ['护盾时长','Shield duration'],[400,2600,100,2000,'ms',1000],(t,v)=>{
  duel(t,t<1.5?100:v>1500?90:40,100,t-1.5,true)
  if(t<1.5&&t<v/1000){
   orb(84,78,34,'#5feaff44',teal)
   hp(84,117,1-t*1000/v,teal,70)
  }
  tag(t>=1.5?tr('命中','Hit'):t<v/1000?tr('护盾生效','Shielded'):tr('已过期','Expired'),192,113)
 })
 entry('execute',['斩杀线','Execute Threshold'],stats,
 ['敌人生命比例低到指定阈值时，斩杀技能可以直接带走目标。留意血条下的金色刻度。','An execute can finish a target at or below a health threshold. Watch the gold marker on the health bar.'],
 ['目标挨了一击还剩 30% 生命。把斩杀线设为 25% 时，第二发只会打出普通伤害。','The first hit leaves the enemy at 30% health. With a 25% threshold, the second hit only deals normal damage.'],
 ['目标初始 100 HP，第 0.8 秒损失 70。第 1.8 秒检查剩余生命比例，若不超过 $ 则清零，否则扣 10。用刻度标出阈值。','Start at 100 HP and remove 70 at 0.8 s. At 1.8 s finish the target if its remaining health fraction is at most $. Otherwise deal 10. Mark the threshold.'],
 ['斩杀阈值','Threshold'],[5,60,5,35,'%',25],(t,v)=>{
  duel(t,100,t<.8?100:t<1.8?30:v>=30?0:20,t<1.3?t-.8:t-1.8)
  box(244+77*v/100,32,2,13,gold)
  if(t>=1.8)tag(v>=30?tr('斩杀','Executed'):tr('普通命中','Normal hit'),192,113)
 })
}
