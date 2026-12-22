const combat=['战斗机制','Combat mechanics']
{
const teal='#087660'
const orb=(x,y,r=5)=>{
 disc(x,y,r+1,ink)
 disc(x,y,r,red)
 disc(x-1,y-1,Math.floor(r*.65),gold)
}
const hp=(x,y,n)=>{
 box(x-26,y,52,7,ink)
 box(x-24,y+2,48*clamp(n/100),3,n>35?'#aef16e':red)
}
const result=(yes,x=210,y=45)=>tag(yes?tr('命中','Hit'):tr('落空','Miss'),x,y,yes?teal:ink)

function cast(x,y,t,release=0,scale=.68){
 const phase=attackPhase(t-release,.24,.33,.03)
 fighter(x,y,scale,phase,'cast')
}
entry('hitbox',['攻击判定框','Hitbox'],combat,
 ['长枪刺出时，红色攻击框与蓝色受击框相交才会命中。试着把红框缩短到枪尖以内。','A thrust hits when its red attack box touches the blue hurtbox. Try shortening the box so it ends before the tip.'],
 ['枪尖已经碰到目标，判定框却可能太短。把攻击宽度调到 57 像素，观察结果。','Even when the spear reaches the target, its hitbox can fall short. Set the reach to 57 pixels and check the result.'],
 ['原地刺出长枪。以站位为起点生成宽 $、高 20 px 的攻击框，持续半秒。目标近端相距 57 px。显示双方判定框，接触边缘也能命中，每次只结算一次。','Thrust in place. Activate a hitbox $ wide and 20 px tall from the stance for half a second. Place the near edge of the hurtbox 57 px away. Show both boxes and count edge contact once.'],
 ['攻击宽度','Reach'],[15,110,1,65,'px',35],(t,v)=>{
 ground()
 const d=t-1
 monster(202,106,1,d,v>=57?d:-1)
 fighter(145,106,1,attackPhase(d,.8,.7,.5),'spear')
 box(202,60,62,46,'#7ceaff80')
 if(d>=0&&d<.5){
  box(145,67,v,20,'#ff462a77')
  box(145+v-1,67,1,20,red)
 }
 if(d>=0)result(v>=57,246,18)
 if(v>=57)spark(202,77,d,24)
})
entry('active-frames',['攻击生效帧','Active Frames'],combat,
 ['只有在生效帧内武器才具有攻击判定。枪仍伸在前方，伤害窗口却可能已经关闭。','The weapon only deals damage during its active frames. The damage window can close while the spear is still extended.'],
 ['枪刺出 200 毫秒后护盾才消失。比较长短两种生效窗口能否穿过防御。','A shield drops 200 ms after the thrust. Compare a short and a long damage window.'],
 ['以 60 fps 运行，长枪刺到目标时开放 $ 帧判定。第 12 帧结束时移除护盾。按左闭右开区间检查，每次出招只结算一次伤害。','Run at 60 fps. Enable the spear hitbox for $ frames on contact. Remove the shield after 12 frames. Exclude the end of the active interval and deal damage at most once.'],
 ['生效帧数','Frames'],[0,36,1,24,'',8],(t,v)=>{
 ground()
 const d=t-.8
 monster(202,106,1,d,v>12?t-1:-1)
 fighter(145,106,1,attackPhase(d,.65,.7,.6),'spear')
 if(t<1)box(200,56,4,50,'#7ceaff')
 if(d>=0&&t<.8+v/60){
  box(191,74,13,5,gold)
  tag(tr('生效中','Active'),254,17,teal)
 }
 if(t>=1)result(v>12,254,39)
 if(v>12)spark(202,77,t-1,26)
})
entry('recovery',['攻击后摇','Attack Recovery'],combat,
 ['攻击判定结束后，到角色能再次行动前的时间。观察锤头下沉、双腿卸力和双手提锤复位。','Recovery begins when the active hit ends and lasts until the next action is allowed. Watch the knees absorb the weight and the hands lift the hammer back into guard.'],
 ['两次重击同时命中。比较哪一边先稳住重心、收回重锤，恢复到可以再次出招的姿势。','Both blows land together. Compare how soon each fighter regains balance and returns the hammer to a ready position.'],
 ['双脚站定，用双手重锤下砸。第 1 秒命中，80 毫秒后关闭判定，在接下来的 $ 内保持动作锁定。让锤头随惯性下沉，屈膝缓冲，再蹬地提锤复位。恢复后才允许下一击。','Plant the feet for a two-handed hammer blow. Hit at one second and close the damage window 80 ms later. Lock actions for $ after that. Follow through, bend the knees to absorb momentum, then drive upward to recover the hammer. Enable the next attack only when ready.'],
 ['后摇时长','Recovery'],[350,1500,50,1150,'ms',350],(t,v)=>strike(t,{recovery:v/1000,explain:true}))
entry('hitstun',['受击硬直','Hitstun'],combat,
 ['受击者在硬直期间无法行动。观察哪一边的目标先恢复反击能力。','A stunned target cannot act. Watch which target can counterattack first.'],
 ['重锤命中后，怪物必须等硬直结束才能释放反击火球。','The monster must wait for hitstun to end before it can fire back.'],
 ['重锤命中后锁定目标 $。硬直结束时让目标原地发射一枚火球反击。攻击者收招独立计时。','After a hammer blow, stun the target for $. Fire one counter projectile from the same position as soon as hitstun ends. Time the attacker’s recovery independently.'],
 ['硬直时长','Hitstun'],[0,1400,50,950,'ms',0],(t,v)=>{
 strike(t,{force:0})
 const d=t-1-v/1000
 if(t>=1)tag(d<0?tr('硬直','Stunned'):tr('反击','Counter'),252,23)
 if(d>=0&&d<.42)orb(194-110*d,77-16*d)
 if(d>=.42)spark(148,70,d-.42,22)
})
entry('iframes',['无敌帧','Invincibility Frames'],combat,
 ['受伤后的一段时间内，后续攻击无法再扣血。','A brief period of immunity after taking damage blocks subsequent hits.'],
 ['两枚火球相隔 400 毫秒命中战士。观察第二枚是否扣血。','Two fireballs hit the fighter 400 ms apart. Watch whether the second costs health.'],
 ['每次受伤扣 30 点生命，开启 $ 无敌时间并闪烁。无敌期间忽略伤害且不刷新计时。测试相隔 400 毫秒的两次攻击。','Lose 30 HP per hit and flash for $ of immunity. Ignore hits during immunity without extending it. Test impacts 400 ms apart.'],
 ['无敌时间','Immunity'],[0,1200,50,800,'ms',0],(t,v)=>{
 ground();foe(310)
 const blocked=v>400
 const last=blocked||t<1.4?1:1.4
 const immune=t>=last&&t<last+v/1000
 ctx.save();ctx.globalAlpha=immune&&Math.floor(t*16)%2?.3:1
 fighter(112,106,.72,0,"cast");ctx.restore()
 for(const start of [0,.4])if(t>=start&&t<start+1)orb(298-174*(t-start),96)
 hp(112,48,t<1?100:t<1.4||blocked?70:40)
 if(t>=1.4)tag(blocked?tr('免疫','Immune'):'−30 HP',112,25,blocked?teal:ink)
})
entry('parry',['弹反','Parry'],combat,
 ['在攻击到达前短暂开启格挡，成功时把攻击反送给敌人。','Time a guard just before impact to send the attack back at the enemy.'],
 ['战士提前 180 毫秒举盾。窗口太短，火球抵达前盾牌就会消失。','The fighter raises a shield 180 ms early. A short window expires before the fireball arrives.'],
 ['举盾后开启 $ 弹反窗口。180 毫秒后火球抵达，若窗口有效则反转速度、转移归属并允许击中原发射者。','Open a parry window of $ on guard. A fireball arrives 180 ms later. On success reverse its velocity and change ownership so it can hit the caster.'],
 ['弹反窗口','Parry window'],[0,500,20,260,'ms',0],(t,v)=>{
 ground();cast(100,106,t,.82);foe(300)
 const ok=v>180
 if(t>=.82&&t<.82+v/1000)box(115,72,4,34,'#65ffff')
 if(t<1||ok&&t<2)orb(119+169*Math.abs(t-1),94)
 if(t>=1)tag(ok?tr('反弹','Reflected'):tr('受伤','Damaged'),110,33,ok?teal:ink)
 spark(ok?290:108,94,t-(ok?2:1),30)
})
entry('charge',['蓄力攻击','Charged Attack'],combat,
 ['按住攻击键积累能量，松开时释放更强的攻击。','Hold the attack button to build power, then release a stronger attack.'],
 ['短按发射小火球，蓄满一秒可一击消灭满血怪物。','A tap fires a small orb. A full second of charge defeats a healthy enemy in one hit.'],
 ['按住 $ 后发射。将 0 到 1000 毫秒的蓄力线性映射为 20 到 100 点伤害，用火球大小显示威力。','Release after holding for $. Map 0 to 1000 ms linearly to 20 to 100 damage. Scale fireball size with power.'],
 ['蓄力时长','Charge'],[0,1000,50,850,'ms',0],(t,v)=>{
 ground();cast(80,106,Math.max(0,t-Math.min(v/1000,Math.max(0,t-.3))),.3,.8)
 const d=t-.3-v/1000,power=v/1000
 if(t>=.3&&d<.8)orb(105+180*clamp(d/.8),81+12*clamp(d/.8),4+Math.round(14*clamp(Math.min(t-.3,power))))
 if(d<.8||power<1)foe(300)
 hp(300,66,d<.8?100:80-80*power)
 spark(296,94,d-.8,22+power*27)
 if(d>=.8)tag('−'+Math.round(20+80*power)+' HP',300,38)
})
entry('piercing',['弹体穿透','Projectile Piercing'],combat,
 ['弹体击中一个目标后，还能继续飞行并击中后方的目标。','Piercing lets a projectile continue through a target and hit enemies behind it.'],
 ['四只怪物排成一列，一箭能打中几只？','Four enemies stand in line. How many can a single arrow hit?'],
 ['箭矢首次命中后还能穿透 $ 次。按距离处理沿途碰撞，每个敌人只受一次伤害，用尽次数后在下一次命中时销毁。','Give an arrow $ passes through enemies. Process contacts in distance order and hit each enemy once. Destroy the arrow on the first impact with no passes left.'],
 ['穿透次数','Passes'],[0,3,1,2,'',0],(t,v)=>{
 ground();cast(45,106,t,.25,.6)
 const x=60+140*Math.max(t-.25,0)
 for(let i=0;i<4;i++){
  const pos=120+i*65
  const d=(x-pos)/140
  if(i>v||d<0)foe(pos)
  else spark(pos,96,d,26)
 }
 if(t>=.25&&x<120+65*v){const y=87+8*clamp((x-60)/60);box(x-18,y-1,18,3,gold);disc(x,y,3,red)}
 tag(tr('命中 ','Hits ')+Math.min(v+1,Math.max(0,1+Math.floor((x-120)/65))),192,32)
})
entry('ricochet',['弹射','Ricochet'],combat,
 ['弹体撞到墙面时改变方向，能击中直线路径外的敌人。','A projectile bounces off a surface to reach an enemy outside its direct path.'],
 ['火球先撞上天花板，再反射向地面的怪物。','A fireball banks off the ceiling toward a monster on the ground.'],
 ['从左下向右上发射火球，撞到水平天花板时反转竖直速度，最多反弹 $ 次。无剩余次数时碰墙销毁。','Fire upward to the right. Invert vertical velocity at the ceiling for up to $ bounces. Destroy the orb on wall contact when no bounces remain.'],
 ['反弹次数','Bounces'],[0,1,1,1,'',0],(t,v)=>{
 ground();cast(49,106,t);foe(335,106)
 box(125,24,114,10,ink)
 for(let i=0;i<120;i+=9)box(66+i,84-44*i/120,3,2,gold)
 const arrival=1+54/44
 if(t<1||v&&t<arrival)orb(66+120*t,40+44*Math.abs(1-t))
 spark(186,40,t-1,22)
 if(v)spark(333,94,t-arrival,28)
 if(t>=arrival)result(v,335,60)
})
entry('spread',['弹道散布','Shot Spread'],combat,
 ['同一发射点的多枚弹丸沿不同方向飞出。角度越大，远处覆盖越宽。','Pellets leave the same muzzle in different directions. A wider angle covers more space at range.'],
 ['三发齐射瞄准中间的怪物，调节散布让上下两只也被击中。','Aim at the middle enemy and tune the spread to catch the ones above and below.'],
 ['从同一点发射三枚等速弹丸，中心水平，两侧分别偏转 $。在 200 像素外布置纵向间隔 35 像素的三个目标。','Fire three equal-speed pellets, one level and two angled by $ above and below. Place three targets 200 pixels away with 35 pixels of vertical separation.'],
 ['单侧夹角','Half angle'],[0,18,1,10,'°',0],(t,v)=>{
 ground();cast(64,85,t,.25,.625)
 box(38,85,56,6,ink)
 for(let i=-1;i<=1;i++){
  const y=65+35*i
  foe(280,y+9)
  const a=i*v*Math.PI/180,r=140*Math.max(0,t-.25)
  const d=(r-200/Math.cos(a))/140
  const hit=Math.abs(200*Math.tan(a)-35*i)<=10
  if(t>=.25&&(d<0||(!hit&&Math.abs(200*Math.tan(a))>10)))orb(80+r*Math.cos(a),65+r*Math.sin(a),3)
  if(hit&&d>=0){spark(280,y,d,17);box(296,y-3,9,6,gold)}
 }
})
entry('aoe',['范围伤害','Area of Effect'],combat,
 ['攻击在一个区域内生效，圈内所有目标都能受到伤害。','An area attack affects every target inside its radius.'],
 ['炸弹落在敌群中间。观察哪些敌人的中心落在爆炸圈内。','A bomb falls into a group of enemies. Watch which enemy centers fall inside the blast.'],
 ['炸弹落地时以落点为圆心，半径 $。按敌人中心到圆心的距离判定，边界也计入，每个目标只结算一次。','On impact, test enemy centers against a blast radius of $. Include the boundary and apply damage once per target.'],
 ['爆炸半径','Radius'],[0,130,5,90,'px',0],(t,v)=>{
 ground();cast(25,106,t)
 for(const x of [80,130,190,270,310]){
  if(t<1||Math.abs(x-190)>v)foe(x)
  else spark(x,96,t-1,28)
 }
 if(t<1)orb(42+t*148,84+12*t-arc(t,59))
 if(t>=.6&&t<1.6){
  ctx.save();ctx.beginPath();ctx.arc(190,96,v,0,Math.PI*2)
  ctx.fillStyle=t<1?'#ffffff33':'#ff6f3455';ctx.fill()
  ctx.strokeStyle=gold;ctx.lineWidth=2;ctx.stroke();ctx.restore()
 }
})
entry('dot',['持续伤害','Damage over Time'],combat,
 ['一次命中留下持续效果，之后按固定间隔扣血。','One attack leaves a lingering effect that deals damage at regular intervals.'],
 ['毒箭先造成 20 点伤害，随后每半秒毒发一次。','A poison arrow deals 20 damage on impact, then poison ticks every half second.'],
 ['毒箭造成 20 点直接伤害，附加持续 $ 的中毒效果。每满半秒再扣 20 点生命，结算最后一跳后移除状态。','Deal 20 direct damage and poison the target for $. Deal another 20 damage every half second. Remove poison after the last tick.'],
 ['中毒时长','Duration'],[0,2,.5,1.5,'s',0],(t,v)=>{
 ground();cast(86,106,t)
 const d=t-.6
 if(d<0)box(100+245*t,83+18*t,14,3,'#baff48')
 const n=d<0?0:1+Math.floor(Math.min(v,d)*2+1e-8)
 if(n<5)foe(260)
 hp(260,68,100-n*20)
 if(d>=0&&d<v)for(let i=0;i<5;i++)disc(244+i*8,98-26*((d*2+i*.2)%1),3,'#acff33')
 if(n)tag('−'+n*20+' HP',260,40)
})
entry('cooldown',['技能冷却','Cooldown'],combat,
 ['技能施放后必须等待一段时间，才能再次施放同一个技能。','A cooldown sets the minimum time between uses of the same ability.'],
 ['每隔半秒按一次施法键，观察多少次输入能发出火球。','Press cast every half second and count how many fireballs launch.'],
 ['每次成功施法后进入 $ 冷却。冷却中丢弃输入，不延长计时。以 500 毫秒为间隔连续尝试施法五次。','Start a $ cooldown after each successful cast. Ignore early inputs without resetting the timer. Try five casts spaced 500 ms apart.'],
 ['冷却时间','Cooldown'],[0,2000,100,1000,'ms',0],(t,v)=>{
 ground();foe(320)
 let lastCast=-5
 let count=0
 for(let i=0;i<5;i++){
  const d=t-.2-i*.5
  const ready=i%Math.max(1,Math.ceil(v/500))===0
  box(121+i*30,36,24,7,d<0?ink:ready?gold:red)
  if(!ready)continue
  if(d>=-.18)lastCast=t-d
  if(d<0)continue
  count++
  if(d<.9)orb(66+d*270,84+12*d)
  spark(310,95,d-.9,19)
 }
 cast(52,106,t,lastCast)
 tag(tr('施放 ','Casts ')+count,191,53)
})
}
