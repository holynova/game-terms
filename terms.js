const terms=[]
function entry(id,name,category,definition,example,prompt,label,range,draw){
 const [min,max,step,value,unit,baseline]=range
 terms.push({id,name,category,definition,example,prompt,label,min,max,step,value,unit,baseline,draw})
}
const clamp=n=>Math.min(1,Math.max(0,n))
const arc=(t,h)=>4*h*clamp(t)*(1-clamp(t))
const move=['移动与跳跃','Movement'],fight=['战斗反馈','Combat feedback'],view=['镜头与表现','Camera & animation']
entry('coyote',["土狼时间", "Coyote Time"],move,
 ["走出平台后，系统仍会给你一小段起跳时间。把宽限调到 100 毫秒以下，看看小猫能否跳过峡谷。", "A short grace period lets you jump just after walking off a ledge. Try less than 100 ms."],
 ["小猫离开悬崖 100 毫秒后才按跳跃。只要宽限还没结束，这次迟到的按键就能救它一命。", "The cat presses jump 100 ms after leaving the cliff. Only a long enough grace period lets it cross."],
 ["记下角色走出平台的时刻，允许在离地后 $ 内执行一次地面跳跃。主动起跳立即耗尽宽限，落地重置。分别用延迟 100 毫秒和超出宽限的输入验证。", "Record when the player walks off a platform. Allow one ground jump for $ afterward. Consume it on jump and reset on landing. Test inputs at 100 ms and just outside the window."],
 ["起跳宽限", "Grace period"],[0,250,10,150,'ms',0],(t,v)=>{
  ground(0,152);ground(228,156)
  const x=62+90*t, d=t-1.1,ok=v>=100
  box(152,106,v*.09,2,red)
  for(let i=0;i<1;i+=.045)box(161+i*90,107-arc(i,65),2,2,'white')
  tag(tr('离地 +100 ms','Off ledge +100 ms'),161,13)
  if(d>=0)tag(ok?tr('起跳成功','Jumped'):tr('错过时机','Too late'),270,65,ok?'#127258':'#bc3417')
  hero(x,106+(t>1?ok&&d>=0?1-clamp(d)-arc(d,65):100*(t-1)**2:0))
})
entry('buffer',["输入缓冲", "Input Buffer"],move,
 ["落地前提前按跳，系统会暂存指令。落地时按键还有效，就立刻再跳。", "A jump pressed before landing stays queued. If it is still valid on contact, the next jump starts immediately."],
 ["连跳过尖刺时，小猫在落地前 120 毫秒按了跳跃。缓冲太短就只能停在地面。", "The cat presses jump 120 ms before landing between spikes. A shorter buffer drops the input."],
 ["保存最近一次跳跃按下事件 $，落地检查有效期，成功起跳后清空，长按不得重复触发。用提前 120 毫秒按下的回放测试。", "Queue the latest jump press for $. Check expiry on landing, clear on use and prevent repeats while held. Replay a press 120 ms before contact."],
 ["缓存时长", "Buffer length"],[0,250,10,160,'ms',0],(t,v)=>{
 ground();hero(70+t*80,106-arc(t,56)-arc(t-1,v>=120?56:0))
 tag(t<.88?tr('即将按跳','Press soon'):t<1?tr('按键已记录','Queued'):v>=120?tr('落地再跳','Jumped'):tr('输入过期','Expired'),150,18)
 box(140,108,10,2,red)
})
entry('height',["可变跳高", "Variable Jump Height"],move,
 ["轻点跳过矮障碍，长按越过高墙。松开按键会提前结束上升。", "A tap produces a short hop. Holding the button keeps the character rising for longer."],
 ["在有低天花板的走廊里，短跳能让角色更早回到地面，接下一次冲刺。", "A short hop under a low ceiling lets the player land early and dash again."],
 ["以 80 毫秒为最短按键样本，400 毫秒达到最高点，线性映射至 18 到 72 像素跳高。按住 $ 后松开，显示实际高度与满跳轨迹。", "Map holds of 80 to 400 ms linearly to heights of 18 to 72 px. Release after $ and show the actual height against the full jump arc."],
 ["按住时长", "Hold time"],[80,400,10,240,'ms',80],(t,v)=>{
 ground()
 const h=18+54*(v-80)/320
 for(let i=0;i<1;i+=.035)box(110+i*128,106-arc(i,72),2,2,'white')
 hero(70+80*t,106-arc((t-.5)/(1.6*Math.sqrt(h/72)),h))
 tag(Math.round(h)+' px',260,86-h)
})
entry('dash',["冲刺", "Dash"],move,
 ["短时间内高速移动一段距离。持续时间相同时，冲刺越远，速度就越快。", "A dash covers ground in a brief burst. Increasing the distance at a fixed duration raises the speed."],
 ["要穿过正在落下的闸门，先用短冲刺试探落点，再把距离拉到门外。", "To clear a closing gate, compare a short dash with one that ends beyond the gate."],
 ["按冲刺键后在 180 毫秒内匀速前移 $，沿途做连续碰撞检测，撞墙提前停止。留下渐隐残影，并标出最终落点。", "Move $ at constant speed over 180 ms. Sweep for collisions and stop at walls. Draw fading afterimages and mark the end point."],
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
 monster(target+force*knock,106-arc(knock,force?13:0),scale,motion,motion)
 fighter(target-64*scale,106,scale,phase)
 if(size)spark(target+2*scale,106-40*scale,motion,size)
 if(explain){
  const state=t<.2?tr('就绪','Ready'):elapsed<0?tr('前摇','Windup'):
   motion<.08?tr('命中','Impact'):phase<3?tr('后摇','Recovery'):tr('可再出招','Ready again')
  tag(state,266,16,phase>=3?'#087660':motion>=0&&motion<.08?red:ink)
 }
}
entry('hitstop',["命中停顿", "Hit Stop"],fight,
 ["攻击命中时，双方动作短暂停住。拉长停顿，就能看清接触和击退的分界。", "Both characters pause at contact. Watch when the enemy starts moving away in each scene."],
 ["重锤砸中怪物时，先让锤头停在接触点，再播放击飞动作。", "A heavy hammer hangs at the point of impact before the enemy flies back."],
 ["近战碰撞首次命中后冻结攻守双方 $，保留命中特效首帧。用独立计时器恢复动作再结算击退，确保同一挥击只造成一次伤害。", "Freeze both fighters for $ on the first melee hit. Hold the first impact frame, then resume knockback using an independent timer. Apply damage only once per swing."],
 ["冻结时长", "Freeze time"],[0,600,20,160,'ms',0],(t,v)=>{
 strike(t,{hold:v/1000});if(t>=1&&t<1+v/1000)tag(tr('冻结','Frozen'),265,16)
})
entry('knockback',["击退", "Knockback"],fight,
 ["命中会把目标沿受力方向推开。调大距离，观察两者之间多出了多少安全空间。", "An impact pushes the target away. Watch the gap that opens between the two characters."],
 ["挥锤推开贴身的敌人，给自己腾出喝药的空隙。", "A hammer strike creates enough room to drink a potion."],
 ["重锤命中后将怪物沿远离玩家的水平方向推出 $，耗时半秒，附加小幅抛物线，撞墙截断位移。用标尺显示理论距离。", "Push the enemy $ away from the player over half a second with a low arc. Stop at walls and mark the intended distance."],
 ["击退距离", "Push distance"],[0,140,10,80,'px',0],(t,v)=>{
 strike(t,{target:168,force:v})
 if(t>=1){box(168,110,v,2,gold);tag(v+' px',168+v/2,35)}
})
entry('windup',['攻击前摇','Attack Windup'],fight,
 ['从按下攻击键到首次产生攻击判定的时间。观察双手提锤、重心后移和加速下砸。','Windup lasts from the attack input to the first active hit. Watch the grip rise, the weight shift back and the hammer accelerate downward.'],
 ['两次攻击同时开始。前摇较长的一方还在举锤，给对手留下更长的闪避时间。','Both fighters start on the same cue. A longer windup gives the opponent more time to dodge before the hammer lands.'],
 ['双脚固定站位，双手持重锤。按下攻击后用 $ 完成屈膝、提锤、转髋和下砸，挥落末段加速。接触前关闭伤害判定，命中后只结算一次。','Plant both feet. Take $ from input to contact, bending the knees, lifting a two-handed hammer, turning the hips and accelerating into the strike. Deal damage once at contact, never during the lift.'],
 ['前摇时长','Windup'],[450,1500,50,1150,'ms',450],(t,v)=>strike(t,{windup:v/1000,explain:true}))
entry('particles',["命中粒子", "Hit Particles"],fight,
 ["碰撞点迸出的碎片能指明攻击落在哪里。扩散过远会盖住战斗信息。", "Sparks mark the point of contact. A wide spray can obscure the fight."],
 ["刀刃撞上盔甲时，短促的火星让玩家知道这一击被挡住了。", "A burst of sparks where a blade meets armor signals a blocked attack."],
 ["命中时在接触点生成 16 枚橙黄火星，交错两档半径，基准扩散尺度为 $。加入重力和半秒的缩小消失过程，结束后回收粒子。", "Spawn 16 orange and yellow sparks at impact with two alternating radii based on $. Apply gravity and shrink them over half a second, then recycle them."],
 ["扩散尺度", "Spread"],[0,75,5,50,'px',0],(t,v)=>strike(t,{size:v}))
entry('shake',["镜头震动", "Screen Shake"],view,
 ["冲击瞬间让画面偏离原位，再迅速衰减。留意远山和界面文字的相对位置。", "The camera shifts on impact and quickly settles. Compare the mountains with the fixed interface."],
 ["重锤命中时让场景抖一下，界面保持固定，玩家仍然能看清血量。", "A hammer strike shakes the scene while the health display stays readable."],
 ["命中时对世界镜头施加最大 $ 的双轴振动，半秒内线性衰减到零，预留画面边缘并固定界面层。提供零振幅选项。", "Shake the world on both axes up to $ on impact. Decay linearly over half a second, overscan the edges and keep the interface fixed. Support zero amplitude."],
 ["振幅", "Amplitude"],[0,12,1,5,'px',0],(t,v)=>{
 const a=t<1?0:v*clamp(1-(t-1)*2)
 ctx.save();ctx.translate(Math.sin(t*86)*a,Math.cos(t*68)*a)
 ctx.save();ctx.translate(-14,-14);ctx.scale(1.08,1.2);landscape();ctx.restore();strike(t);ctx.restore();tag('HP  100',62,14)
})
entry('parallax',["视差滚动", "Parallax Scrolling"],view,
 ["镜头向前移动时，近处的景物掠过得快，远处的山移动得慢，平面就有了纵深。", "Nearby scenery moves faster than distant mountains. Compare the layers at the same running speed."],
 ["奔跑时，脚下的路标迅速向后退，远山则像一直陪在身旁。", "As the cat runs, the markers rush past while the far hills barely move."],
 ["地面以 120 px/s 左移。按 $ 的强度，从各层同速过渡到远、中、近景分别以地面速度的 15%、35%、65% 移动，前景草叶以 125% 掠过。保持角色居中。", "Scroll the ground at 120 px/s. Blend by $ from uniform motion to layers moving at 15%, 35% and 65% of ground speed, with foreground grass at 125%. Keep the runner centered."],
 ["景深强度", "Depth"],[0,100,5,100,'%',0],(t,v)=>{
 const scroll=(t+cycle*3)*120
 landscape(scroll,v/100);scrollingGround(scroll,v/100)
 for(let i=0;i<6;i++)box(i*80-scroll%80,101,4,7,gold)
 hero(192,106-3*Math.abs(Math.sin(scroll*.08)))
})
entry('zoom',["镜头推近", "Camera Zoom"],view,
 ["围绕动作焦点扩大画面中的主体，短暂减少周围环境占比。", "The view closes in on the action, briefly hiding the edges of the scene."],
 ["打出最后一击时，镜头向接触点推近，击退后平滑恢复。", "Zoom in on the finishing blow, then ease back during knockback."],
 ["在命中前半秒开始向接触点推近，命中瞬间达到 $ 放大倍率，再用半秒回到原构图。始终让人物全身和武器留在画面内。", "Start zooming half a second before contact, peak at $ on impact, then restore the view over half a second. Keep the full figure and weapon in view."],
 ["峰值倍率", "Peak zoom"],[1,2,.1,1.6,'×',1],(t,v)=>{
 const z=1+arc(t-.5,v-1)
 ctx.save();ctx.translate(192,75);ctx.scale(z,z);ctx.translate(-192,-75);landscape();strike(t,{scale:.68});ctx.restore()
})
entry('squash',["挤压与拉伸", "Squash and Stretch"],view,
 ["起跳时拉长，落地时压扁，再恢复原形。相反方向的缩放能维持角色的体积感。", "Stretch on takeoff and flatten on landing. Inverse scaling on the other axis preserves apparent volume."],
 ["果冻状的小猫落地时横向摊开，几帧后弹回正常比例。", "A jelly cat spreads sideways when it lands, then springs back into shape."],
 ["起跳时纵向拉伸，落地时纵向压缩 $，横向按倒数缩放，脚底锚点固定。用 350 毫秒恢复原形，碰撞盒保持不变。", "Stretch vertically on takeoff and compress by $ on landing. Scale width inversely with the feet anchored. Recover over 350 ms without changing the collider."],
 ["压缩比例", "Compression"],[0,60,5,40,'%',0],(t,v)=>{
 ground();const z=1+v/100*(arc((t-.3)/.4,1)-arc((t-1.5)/.35,1))
 ctx.save();ctx.translate(192,106-arc((t-.5),58));ctx.scale(1/z,z);hero(0,0);ctx.restore()
})
