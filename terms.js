const terms=[]
function entry(id,name,category,definition,example,prompt,label,range,draw){
 const [min,max,step,value,unit,baseline]=range
 terms.push({id,name,category,definition,example,prompt,label,min,max,step,value,unit,baseline,draw})
}
const clamp=n=>Math.min(1,Math.max(0,n))
const arc=(t,h)=>4*h*clamp(t)*(1-clamp(t))
const move=['移动与跳跃','Movement'],fight=['战斗反馈','Combat feedback'],view=['镜头与表现','Camera & animation']
entry('coyote',["土狼时间", "Coyote Time"],move,
 ["角色踩空离开边缘后，游戏还会短暂允许起跳。试着把这段宽限调到 100 毫秒以内，留意小猫还能不能跃过缺口。","Even after stepping off an edge, the game briefly lets you jump. Drop the window below 100 ms and watch whether the cat still clears the gap."],
 ["跑过平台边缘时手慢半拍很常见。小猫离地 100 毫秒后才按键，只要宽限够长，它照样能稳稳跳到对面。","Late jump presses happen all the time at platform edges. Here the cat hits jump 100 ms after stepping off, so it only makes the crossing when the grace window covers that delay."],
 ["记录角色步行离地的时间点，并在接下来的 $ 内保留一次普通起跳机会。只要主动起跳就立刻取消剩余宽限，重新着地后再恢复。测试离地 100 毫秒和刚好超过上限这两种输入。","Track the exact moment the character steps off a ledge and keep one grounded jump available for $. Clear that allowance as soon as the player jumps on their own, then restore it upon touching down. Verify behavior with a press 100 ms after leaving the edge and another just past the cutoff."],
 ["起跳宽限", "Grace period"],[0,250,10,150,'ms',0],(t,v)=>{
  ground(0,152);ground(228,156)
  const x=62+90*t, d=t-1.1,ok=v>=100
  box(152,106,v*.09,2,red)
  for(let i=0;i<1;i+=.045)trailPoint(161+i*90,107-arc(i,65))
  tag(tr('离地 +100 ms','Off ledge +100 ms'),98,12)
  if(d>=0)tag(ok?tr('起跳成功','Jumped'):tr('错过时机','Too late'),270,65,ok?'#127258':'#bc3417')
  hero(x,106+(t>1?ok&&d>=0?1-clamp(d)-arc(d,65):100*(t-1)**2:0))
})
entry('buffer',["输入缓冲", "Input Buffer"],move,
 ["还没落地就提前按跳时，系统会先记住这次输入。留意小猫着地的那一帧，只要指令没过期，它就会立刻跳起。","When you press jump slightly before touching down, the game remembers that input. Watch the exact landing frame to see the cat spring straight back up if the timer has not expired."],
 ["穿过一排尖刺往往得连续起跳。小猫在落脚前 120 毫秒就按了键，要是缓冲时间不够，这次抢拍就会被直接吞掉。","Clearing a row of spikes calls for quick consecutive hops. The cat hits jump 120 ms before its feet touch the floor, and a buffer shorter than that simply drops the early press."],
 ["缓存最新一次跳跃按下的时刻并维持 $，在角色触地时检查它是否仍有效。触发起跳后马上清除记录，持续按住按键不能反复起跳。用落地前 120 毫秒按下的输入回放做检验。","Store the timestamp of the most recent jump press for $ and check whether it is still valid upon touchdown. Wipe the stored input once the jump fires, and make sure holding the button down never triggers another jump. Test with a recorded press timed 120 ms before landing."],
 ["缓存时长", "Buffer length"],[0,250,10,160,'ms',0],(t,v)=>{
 ground();hero(70+t*80,106-arc(t,56)-arc(t-1,v>=120?56:0))
 tag(t<.88?tr('即将按跳','Press soon'):t<1?tr('按键已记录','Queued'):v>=120?tr('落地再跳','Jumped'):tr('输入过期','Expired'),150,18)
 box(140,108,10,2,red)
})
entry('height',["可变跳高", "Variable Jump Height"],move,
 ["跳跃高度会跟着按键时长变化，一松手上升就会提前收住。对照实际高度和满跳轨迹，就能看出短按和长按的区别。","How long you hold the jump button controls how high the character rises, and letting go cuts the climb short. Compare the actual height against the full jump arc to see the difference."],
 ["钻过低矮通道时，跳太高反而浪费时间。轻点一下做个小跳，角色就能更快落回地面，紧接着衔接下一次冲刺。","Under a low ceiling, jumping to full height just wastes time in midair. Tapping for a low hop gets the character back on the ground sooner so you can chain straight into a dash."],
 ["把 80 毫秒设为最短按键时长，400 毫秒对应最高高度，按线性比例换算成 18 到 72 像素的跳跃高度。模拟按住 $ 后松手，同时标出实际达到的高度和完整的满跳路径。","Treat 80 ms as the minimum press and 400 ms as peak height, mapping that range linearly to jump heights between 18 and 72 px. Hold the button for $ before releasing, and display the resulting height alongside the full jump trajectory."],
 ["按住时长", "Hold time"],[80,400,10,240,'ms',80],(t,v)=>{
 ground()
 const h=18+54*(v-80)/320
 for(let i=0;i<1;i+=.035)trailPoint(110+i*128,106-arc(i,72))
 hero(70+80*t,106-arc((t-.5)/(1.6*Math.sqrt(h/72)),h))
 tag(Math.round(h)+' px',260,86-h)
})
entry('dash',["冲刺", "Dash"],move,
 ["让角色在极短时间里朝前猛窜一段。由于耗时固定，把距离调大时，留意落点往前推了多远，速度也跟着提上来了。","A dash launches the character forward in a quick burst. Because the duration stays fixed, raising the distance pushes the landing mark farther out and makes the movement noticeably faster."],
 ["前面有道正在合拢的闸门，光靠走肯定来不及。可以先拿短冲刺摸清能停在哪，再把距离加到足以直接穿出门外。","When a heavy gate is dropping ahead of you, normal running will not make it in time. Start with a short dash to gauge where you stop, then extend the distance until you clear the other side."],
 ["按下冲刺键后，让角色在 180 毫秒内保持恒定速度前进 $。移动全程开启连续碰撞检测，一旦碰到墙体就立即停下。沿路生成逐渐淡出的残影，并在最后停下的位置做出标记。","When the dash input fires, move the character forward by $ at a steady speed over 180 ms. Run continuous collision sweeps along the path so it stops immediately against any wall. Leave fading afterimages behind and place a marker at the final stopping point."],
 ["冲刺距离", "Dash distance"],[0,200,10,150,'px',0],(t,v)=>{
 ground()
 const pos=s=>80+clamp((s-1)/.18)*v
 box(80,110,v,2,gold);tag(v+' px',80+v,53)
 for(let i=8;i>0;i--)hero(pos(t-i*.05),106,.45-i*.05)
 hero(pos(t),106)
})
function attackPhase(elapsed,windup,recovery,contact,follow=0){
 const swing=Math.min(.28,windup*.42)
 if(elapsed < -swing)return clamp((elapsed+windup)/(windup-swing))
 if(elapsed < 0)return 1+clamp(1+elapsed/swing)
 if(elapsed<contact)return 2+follow*elapsed/contact
 return 3-(1-follow)*(1-clamp((elapsed-contact)/recovery))
}
function strike(t,{target=196,hold=0,force=30,size=32,windup=.8,recovery=.86,explain=false,scale=1}={}){
 const elapsed=t-(.2+windup)
 const motion=elapsed<0?elapsed:Math.max(0,elapsed-hold)
 const knock=clamp(motion/.5)
 const phase=attackPhase(motion,windup,recovery,.08,.07)
 ground()
 monster(target+force*knock,106-arc(knock,force?13:0),scale,motion,motion,106)
 fighter(target-64*scale,106,scale,phase)
 if(size)spark(target+2*scale,106-40*scale,motion,size)
 if(explain){
  const state=t<.2?tr('就绪','Ready'):elapsed<0?tr('前摇','Windup'):
   motion<.08?tr('命中','Impact'):phase<3?tr('后摇','Recovery'):tr('可再出招','Ready again')
  tag(state,266,16,phase>=3?'#087660':motion>=0&&motion<.08?red:ink)
 }
}
entry('hitstop',["命中停顿", "Hit Stop"],fight,
 ["攻击打中目标的那一刻，双方动作会短暂定格。把停顿调长一点，留意目标是在停顿结束之后才开始往后退的。","At the exact moment an attack connects, both fighters briefly freeze in place. Stretch the pause longer and watch how the enemy only starts getting pushed back once that freeze ends."],
 ["用重锤砸向怪物时，不急着把对方直接弹飞。先让锤面在兽角上停几帧，再让怪物飞出去，这一记重击的分量马上就出来了。","When a heavy hammer slams into a monster, letting the head hang against the target for a few frames before launching it backward makes the blow feel much heavier."],
 ["近战攻击第一次触发命中判定时，把攻击者和受击者同时定格 $，并停留在受击特效的第一帧。靠独立计时器在倒计时结束后恢复动作并触发击退，且单次挥击只能结算一次伤害。","On the first melee contact of a swing, freeze both the attacker and the target for $ while holding the opening frame of the impact effect. Use a separate timer to resume animation and trigger knockback afterward, making sure each swing deals damage only once."],
 ["冻结时长", "Freeze time"],[0,600,20,160,'ms',0],(t,v)=>{
 strike(t,{hold:v/1000});if(t>=1&&t<1+v/1000)tag(tr('冻结','Frozen'),265,16)
})
entry('knockback',["击退", "Knockback"],fight,
 ["攻击打实之后，冲击力会把目标顺着受力方向往外推。试着调大距离参数，注意看两个角色之间拉开的那段空档。","A solid hit shoves the target outward along the direction of force. Increase the distance setting and watch how much extra breathing room opens up between the two characters."],
 ["血量见底却被怪物贴脸追打时，一锤子把对方轰远一点，就能趁这个空档赶紧喝口药，顺便稳住站位。","If a monster corners you while your health is low, a heavy swing that shoves it back buys just enough breathing room to heal and reset your footing."],
 ["重锤打中怪物后，在半秒内将其沿远离玩家的水平方向推开 $，同时带上一点低弧度抛物线。途中遇墙立即截断剩余位移，并在画面上用标尺标出理论推动距离。","After the hammer connects, push the monster horizontally away from the player by $ over half a second with a gentle low arc. Cut the motion short if it hits a wall, and draw a ruler marking the full intended travel distance."],
 ["击退距离", "Push distance"],[0,140,10,80,'px',0],(t,v)=>{
 strike(t,{target:168,force:v})
 if(t>=1){box(168,110,v,2,gold);tag(v+' px',168+v/2,35)}
})
entry('windup',['攻击前摇','Attack Windup'],fight,
 ["从按下攻击键到攻击判定首次生效，这段时间叫前摇。留意角色抬锤、重心往后收再猛地挥下去的整套起手动作。","Windup is the buildup between pressing attack and the moment a hit can actually land. Watch how the character lifts the hammer, shifts weight back, and accelerates into the downward swing."],
 ["两个角色在同一拍起手出招，前摇偏长的那一边还在往后蓄力，对手光靠看清动作就能多赚出一段闪避时间。","When two fighters start swinging at the same instant, the one with a longer windup is still pulling the hammer back, giving the opponent a wider window to read the move and dodge."],
 ["让角色双脚原地站稳，双手握紧重锤。收到攻击指令后耗时 $ 依次做完屈膝、抬锤、转髋与向下猛砸，并在落锤末段明显提速。接触目标前保持伤害判定关闭，打中后仅结算一次伤害。","Keep both feet planted while gripping a heavy hammer with two hands. Spend $ after the attack input to bend the knees, raise the hammer, rotate the hips, and swing down with a burst of speed right at the end. Keep damage inactive during the entire buildup and apply it only once on contact."],
 ['前摇时长','Windup'],[450,1500,50,1150,'ms',450],(t,v)=>strike(t,{windup:v/1000,explain:true}))
entry('particles',["命中粒子", "Hit Particles"],fight,
 ["打中瞬间从接触点炸开的火星，能直接指明命中位置。把扩散调大试试，留意过宽的飞溅会不会遮住角色动作。","Sparks bursting out of the contact point immediately show where an attack landed. Widen the spread and notice how an overly large spray starts to clutter the action."],
 ["刀锋劈在厚重盔甲上，迸出一小撮利落的火星，玩家不用看文字提示，马上就知道这下被挡住了。","When a blade glances off metal armor, a tight pop of sparks tells the player right away that the hit was deflected, without needing any extra text on screen."],
 ["在碰撞接触点瞬间生成 16 颗橙黄色火星，按两档不同半径交替排列，以 $ 作为基准扩散尺度。给粒子加上重力下坠效果，并在半秒内逐步缩小直至消失，播完后放回对象池复用。","Emit 16 orange and yellow sparks at the point of contact, alternating between two radii scaled from a base spread of $. Pull them downward with gravity while shrinking them away over half a second, then return them to the pool for reuse."],
 ["扩散尺度", "Spread"],[0,75,5,50,'px',0],(t,v)=>strike(t,{size:v}))
entry('shake',["镜头震动", "Screen Shake"],view,
 ["受击瞬间把游戏画面猛地晃偏再很快拉稳，能放大撞击的力道。注意对比晃动的远山和纹丝不动的界面文字。","Jostling the view at impact and settling it quickly sells the force of a blow. Watch how the distant mountains jolt around while the interface text stays locked in place."],
 ["大锤砸下去时，整个战场跟着猛震一下，不过血条和界面数字稳稳不动，激烈交手时照样能一眼看清状态。","When a heavy hammer lands, the battlefield jolts hard while the health bar stays completely steady, so you never lose track of your status mid-fight."],
 ["攻击命中时给世界镜头加上横纵双轴、峰值不超过 $ 的抖动，并在半秒内匀速归零。画面四周预留防露白边缘，界面层始终固定不动，同时保留振幅为零的关闭选项。","On impact, shake the world camera along both axes up to a peak of $ and fade it linearly back to zero over half a second. Overscan the frame edges so no borders show, lock the interface layer in place, and include a zero-amplitude setting."],
 ["振幅", "Amplitude"],[0,12,1,5,'px',0],(t,v)=>{
 const a=t<1?0:v*clamp(1-(t-1)*2)
 ctx.save();ctx.translate(Math.sin(t*86)*a,Math.cos(t*68)*a)
 ctx.save();ctx.translate(-14,-14);ctx.scale(1.08,1.2);landscape();ctx.restore();strike(t);ctx.restore();tag('HP  100',62,14)
})
entry('parallax',["视差滚动", "Parallax Scrolling"],view,
 ["镜头向右平移时，近处景物很快甩到身后，远山却走得很慢，画面一下就有了纵深。跑速不变时，对照各层移动的快慢差。","As the camera tracks right, nearby objects whips past while distant hills drift slowly, giving a flat scene real depth. Keep the running speed steady and compare how fast each layer scrolls."],
 ["就像坐火车看窗外，路边的标牌刷刷往后闪，远处的山峰却慢悠悠跟着走，小猫奔跑时的画面正是用了这个原理。","Just like looking out a train window, roadside markers zip past the running cat while the far hills barely seem to budge."],
 ["让地面以 120 px/s 的速度向左滚动，角色始终停在画面中央。根据 $ 的混合强度，将所有图层从同步等速平滑过渡到远景 15%、中景 35%、近景 65% 的地面速度，并让前景草叶以 125% 的速度掠过。","Scroll the ground leftward at 120 px/s while keeping the runner centered on screen. Use $ to blend all layers from uniform speed to 15% for the far background, 35% for the midground, and 65% for the near layer, with foreground grass rushing past at 125% of ground speed."],
 ["景深强度", "Depth"],[0,100,5,100,'%',0],(t,v)=>{
 const scroll=(t+cycle*3)*120
 landscape(scroll,v/100);scrollingGround(scroll,v/100)
 for(let i=0;i<6;i++){
  const x=i*84-scroll*(1-.65*v/100)%84
  pennant(x,106,gold)
  const front=i*84-scroll*(1+.25*v/100)%84
  for(let j=0;j<8;j++)splinter(front+3*j,143,1.45+.45*Math.sin(j),10+j%4*3,2,'#233f3c')
 }
 hero(192,106-3*Math.abs(Math.sin(scroll*.08)))
})
entry('zoom',["镜头推近", "Camera Zoom"],view,
 ["顺着交手的焦点把画面临时拉近，主体变大、四周背景跟着收窄。留意命中瞬间画面放大的幅度和随后退回原景的节奏。","Closing in around the point of action briefly makes the fighters fill more of the frame while pushing the background aside. Watch how tightly the camera pushes in at impact and how smoothly it pulls back."],
 ["格斗或动作游戏里打出终结一击时，镜头贴近碰撞点给个短暂特写，等敌人被击退后再缓缓拉远，这一击的收尾感立刻更强。","During a finishing blow in an action game, pushing the lens toward the point of contact highlights the decisive hit before easing back out as the enemy flies away."],
 ["提前在命中前半秒朝接触点平滑推近镜头，在碰撞发生的瞬间抵达 $ 的最大缩放倍率，随后花半秒退回原本构图。整个推拉过程都要保证角色全身与手中武器完整留在取景框内。","Begin pushing the camera toward the impact point half a second before contact, peaking at a zoom factor of $ right when the hit lands, then ease back to the original framing over half a second. Keep every character's full body and weapon inside the frame throughout."],
 ["峰值倍率", "Peak zoom"],[1,2,.1,1.6,'×',1],(t,v)=>{
 const z=1+arc(t-.5,v-1)
 ctx.save();ctx.translate(192,75);ctx.scale(z,z);ctx.translate(-192,-75);landscape();strike(t,{scale:.68});ctx.restore()
})
entry('squash',["挤压与拉伸", "Squash and Stretch"],view,
 ["角色起跳瞬间会顺势拉长，落回地面时则压扁再弹回原状。留意纵向形变时横向反着缩放，这样看起来才不会忽大忽小。","The character stretches as it leaps and flattens on touchdown before springing back. Watch how the width scales opposite to the height so the body keeps a consistent sense of mass."],
 ["就像一颗弹力球砸在地上，果冻般的小猫落地时会顺着地面往两侧摊开，过几帧又弹回正常比例。","Much like a bouncy ball hitting the floor, the soft jelly cat squishes outward sideways on landing and snaps back to its normal proportions a few frames later."],
 ["让角色起跳时沿纵向拉长，触地时沿纵向压扁 $，同时让横向按倒数比例联动缩放，并把缩放锚点锁在脚底。形变后用 350 毫秒弹回原始比例，期间碰撞盒尺寸保持不变。","Elongate the character vertically on takeoff and compress its height by $ upon landing, scaling the width inversely while keeping the pivot anchored at the feet. Spring back to normal proportions over 350 ms without altering the collision box."],
 ["压缩比例", "Compression"],[0,60,5,40,'%',0],(t,v)=>{
 ground();const z=1+v/100*(arc((t-.3)/.4,1)-arc((t-1.5)/.35,1))
 ctx.save();ctx.translate(192,106-arc((t-.5),58));ctx.scale(1/z,z);hero(0,0);ctx.restore()
})
