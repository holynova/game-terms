{
const combat=['战斗机制','Combat mechanics']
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

entry('hitbox',['攻击判定框','Hitbox'],combat,
 ['攻击判定框与敌人的受击区域相交，攻击才能命中。观察红框右端。','A strike connects when its hitbox overlaps a target’s hurtbox. Watch the right edge of the red box.'],
 ['猫挥出长枪，敌人受击框的左边缘距枪柄 90 像素。','The enemy’s near edge sits 90 pixels from the grip of the spear.'],
 ['为长枪生成宽 $、高 18 px 的攻击框，持续半秒。绘制双方判定框，接触边缘也算命中，每次出招只结算一次。','Give the spear a hitbox $ wide and 18 px tall for half a second. Draw both boxes, count touching edges and damage each target once per thrust.'],
 ['攻击宽度','Reach'],[20,150,5,110,'px',40],(t,v)=>{
 ground()
 const d=t-1
 hero(84+30*clamp(t),106)
 foe(220)
 box(210,86,20,20,'#7ceaff80')
 if(d>=0&&d<.5){
  box(120,87,v,18,'#ff462a77')
  box(120+v-2,87,2,18,red)
  box(120,94,v,3,gold)
 }
 if(d>=0)result(v>=90)
 if(v>=90)spark(210,96,d,24)
})
entry('active-frames',['攻击生效帧','Active Frames'],combat,
 ['只有在生效帧内，武器与目标接触才会造成伤害。','A weapon can deal damage only during the active frames of its attack.'],
 ['刀光出现 200 毫秒后，冲过来的怪物才碰到刀尖。','A charging monster reaches the tip of the blade 200 ms after the slash begins.'],
 ['以 60 fps 运行，挥刀后开放攻击判定 $ 帧。敌人经过 12 帧后进入范围，按左闭右开区间检查并防止重复命中。','At 60 fps, keep the slash active for $ frames. The enemy arrives after 12 frames. Include the starting frame, exclude the end and allow one hit.'],
 ['生效帧数','Frames'],[0,36,1,24,'',0],(t,v)=>{
 ground();hero(110,106)
 const d=t-.8
 foe(310-120*clamp(t))
 if(d>=0&&d*60<v){
  box(116,88,64,8,gold)
  tag(tr('生效中','Active'),148,53,teal)
 }
 if(t>=1)result(v>12,224,34)
 if(v>12)spark(180,94,t-1,26)
})
entry('recovery',['攻击后摇','Attack Recovery'],combat,
 ['出招结束后，要等后摇结束才能再次行动。','Recovery is the time after an attack when the attacker cannot act again.'],
 ['小猫挥空后一直按住后退键。看它什么时候能离开原地。','The cat holds back after missing a swing. Watch when it can retreat.'],
 ['攻击在第 1 秒结束，锁定移动 $。解除锁定时读取当前方向，以每秒 100 像素后退 90 像素。','End the swing at one second. Lock movement for $, then read the held direction and retreat 90 pixels at 100 pixels per second.'],
 ['后摇时长','Recovery'],[0,1000,50,650,'ms',0],(t,v)=>{
 ground();foe(284)
 const d=t-1-v/1000
 hero(185-90*clamp(d/.9),106)
 if(t>.5&&t<1)box(190,92,60,4,gold)
 if(t>=1)tag(d<0?tr('收招','Recovering'):tr('后退','Retreat'),185,46,d<0?ink:teal)
})
entry('hitstun',['受击硬直','Hitstun'],combat,
 ['受击者在硬直期间无法行动，攻击者仍能移动。','Hitstun prevents the target from acting while the attacker remains free to move.'],
 ['小猫射出火球后继续前进，怪物受击后暂停追击。','The cat advances behind its fireball. The monster briefly stops chasing when struck.'],
 ['怪物在第 1 秒受击，暂停追击 $，结束后以每秒 50 像素继续靠近。不要暂停攻击者。','Hit the enemy at one second. Suspend pursuit for $, then resume at 50 pixels per second. Keep the attacker moving.'],
 ['硬直时长','Hitstun'],[0,1400,50,950,'ms',0],(t,v)=>{
 ground();hero(40+t*30,106)
 const d=t-1
 const x=300-50*(Math.min(t,1)+Math.max(0,d-v/1000))
 foe(x)
 if(d<0)orb(50+190*t,95)
 spark(240,95,d,24)
 if(d>=0)tag(d<v/1000?tr('硬直','Stunned'):tr('追击','Pursuing'),x,53)
})
entry('iframes',['无敌帧','Invincibility Frames'],combat,
 ['受伤后的一段时间内，后续攻击无法再扣血。','A brief period of immunity after taking damage blocks subsequent hits.'],
 ['两枚火球相隔 400 毫秒命中小猫。观察第二枚是否扣血。','Two fireballs hit the cat 400 ms apart. Watch whether the second costs health.'],
 ['每次受伤扣 30 点生命，开启 $ 无敌时间并闪烁。无敌期间忽略伤害且不刷新计时。测试相隔 400 毫秒的两次攻击。','Lose 30 HP per hit and flash for $ of immunity. Ignore hits during immunity without extending it. Test impacts 400 ms apart.'],
 ['无敌时间','Immunity'],[0,1200,50,800,'ms',0],(t,v)=>{
 ground();foe(310)
 const blocked=v>400
 const last=blocked||t<1.4?1:1.4
 const immune=t>=last&&t<last+v/1000
 hero(112,106,immune&&Math.floor(t*16)%2?.3:1)
 for(const start of [0,.4])if(t>=start&&t<start+1)orb(298-174*(t-start),96)
 hp(112,72,t<1?100:t<1.4||blocked?70:40)
 if(t>=1.4)tag(blocked?tr('免疫','Immune'):'−30 HP',112,45,blocked?teal:ink)
})
entry('parry',['弹反','Parry'],combat,
 ['在攻击到达前短暂开启格挡，成功时把攻击反送给敌人。','Time a guard just before impact to send the attack back at the enemy.'],
 ['小猫提前 180 毫秒举盾。窗口太短，火球抵达前盾牌就会消失。','The cat raises its shield 180 ms early. A short window expires before the fireball arrives.'],
 ['举盾后开启 $ 弹反窗口。180 毫秒后火球抵达，若窗口有效则反转速度、转移归属并允许击中原发射者。','Open a parry window of $ on guard. A fireball arrives 180 ms later. On success reverse its velocity and change ownership so it can hit the caster.'],
 ['弹反窗口','Parry window'],[0,500,20,260,'ms',0],(t,v)=>{
 ground();hero(100,106);foe(300)
 const ok=v>180
 if(t>=.82&&t<.82+v/1000)box(110,78,5,28,'#65ffff')
 if(t<1||ok&&t<2)orb(119+169*Math.abs(t-1),94)
 if(t>=1)tag(ok?tr('反弹','Reflected'):tr('受伤','Damaged'),110,48,ok?teal:ink)
 spark(ok?290:108,94,t-(ok?2:1),30)
})
entry('charge',['蓄力攻击','Charged Attack'],combat,
 ['按住攻击键积累能量，松开时释放更强的攻击。','Hold the attack button to build power, then release a stronger attack.'],
 ['短按发射小火球，蓄满一秒可一击消灭满血怪物。','A tap fires a small orb. A full second of charge defeats a healthy enemy in one hit.'],
 ['按住 $ 后发射。将 0 到 1000 毫秒的蓄力线性映射为 20 到 100 点伤害，用火球大小显示威力。','Release after holding for $. Map 0 to 1000 ms linearly to 20 to 100 damage. Scale fireball size with power.'],
 ['蓄力时长','Charge'],[0,1000,50,850,'ms',0],(t,v)=>{
 ground();hero(80,106)
 const d=t-.3-v/1000,power=v/1000
 if(t>=.3&&d<.8)orb(105+180*clamp(d/.8),90,4+Math.round(14*clamp(Math.min(t-.3,power))))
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
 ground();hero(45,106)
 const x=60+140*Math.max(t-.25,0)
 for(let i=0;i<4;i++){
  const pos=120+i*65
  const d=(x-pos)/140
  if(i>v||d<0)foe(pos)
  else spark(pos,96,d,26)
 }
 if(x<120+65*v){box(x-18,94,18,3,gold);disc(x,95,3,red)}
 tag(tr('命中 ','Hits ')+Math.min(v+1,Math.max(0,1+Math.floor((x-120)/65))),192,32)
})
entry('ricochet',['弹射','Ricochet'],combat,
 ['弹体撞到墙面时改变方向，能击中直线路径外的敌人。','A projectile bounces off a surface to reach an enemy outside its direct path.'],
 ['火球先撞上天花板，再反射向地面的怪物。','A fireball banks off the ceiling toward a monster on the ground.'],
 ['从左下向右上发射火球，撞到水平天花板时反转竖直速度，最多反弹 $ 次。无剩余次数时碰墙销毁。','Fire upward to the right. Invert vertical velocity at the ceiling for up to $ bounces. Destroy the orb on wall contact when no bounces remain.'],
 ['反弹次数','Bounces'],[0,1,1,1,'',0],(t,v)=>{
 ground();hero(57,106);foe(309)
 box(125,24,114,10,ink)
 for(let i=0;i<120;i+=9)box(66+i,94-54*i/120,3,2,gold)
 if(t<1||v&&t<2)orb(66+120*t,40+54*Math.abs(1-t))
 spark(186,40,t-1,22)
 if(v)spark(306,94,t-2,28)
 if(t>=2)result(v,309,60)
})
entry('spread',['弹道散布','Shot Spread'],combat,
 ['同一发射点的多枚弹丸沿不同方向飞出。角度越大，远处覆盖越宽。','Pellets leave the same muzzle in different directions. A wider angle covers more space at range.'],
 ['三发齐射瞄准中间的怪物，调节散布让上下两只也被击中。','Aim at the middle enemy and tune the spread to catch the ones above and below.'],
 ['从同一点发射三枚等速弹丸，中心水平，两侧分别偏转 $。在 200 像素外布置纵向间隔 35 像素的三个目标。','Fire three equal-speed pellets, one level and two angled by $ above and below. Place three targets 200 pixels away with 35 pixels of vertical separation.'],
 ['单侧夹角','Half angle'],[0,18,1,10,'°',0],(t,v)=>{
 ground();hero(65,75)
 box(38,75,56,6,ink)
 for(let i=-1;i<=1;i++){
  const y=65+35*i
  foe(280,y+9)
  const a=i*v*Math.PI/180,r=140*Math.max(0,t-.25)
  const d=(r-200/Math.cos(a))/140
  const hit=Math.abs(200*Math.tan(a)-35*i)<=10
  if(d<0||(!hit&&Math.abs(200*Math.tan(a))>10))orb(80+r*Math.cos(a),65+r*Math.sin(a),3)
  if(hit&&d>=0){spark(280,y,d,17);box(296,y-3,9,6,gold)}
 }
})
entry('aoe',['范围伤害','Area of Effect'],combat,
 ['攻击在一个区域内生效，圈内所有目标都能受到伤害。','An area attack affects every target inside its radius.'],
 ['炸弹落在敌群中间。观察哪些敌人的中心落在爆炸圈内。','A bomb falls into a group of enemies. Watch which enemy centers fall inside the blast.'],
 ['炸弹落地时以落点为圆心，半径 $。按敌人中心到圆心的距离判定，边界也计入，每个目标只结算一次。','On impact, test enemy centers against a blast radius of $. Include the boundary and apply damage once per target.'],
 ['爆炸半径','Radius'],[0,130,5,90,'px',0],(t,v)=>{
 ground();hero(32,106)
 for(const x of [80,130,190,270,310]){
  if(t<1||Math.abs(x-190)>v)foe(x)
  else spark(x,96,t-1,28)
 }
 if(t<1)orb(42+t*148,96-arc(t,65))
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
 ground();hero(86,106)
 const d=t-.6
 if(d<0)box(100+245*t,94,14,3,'#baff48')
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
 ground();hero(52,106);foe(320)
 let count=0
 for(let i=0;i<5;i++){
  const d=t-.2-i*.5
  const ready=i%Math.max(1,Math.ceil(v/500))===0
  box(121+i*30,36,24,7,d<0?ink:ready?gold:red)
  if(!ready||d<0)continue
  count++
  if(d<.9)orb(66+d*270,95)
  spark(310,95,d-.9,19)
 }
 tag(tr('施放 ','Casts ')+count,191,53)
})
}
