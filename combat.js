const combat=['战斗机制','Combat mechanics']
{
const teal='#087660'
const orb=(x,y,r=5)=>{
 shine(x,y,r*2.8,'#ff9429a8')
 const plasma=ctx.createRadialGradient(x-r*.25,y-r*.2,0,x,y,r)
 plasma.addColorStop(0,'#fffef3');plasma.addColorStop(.33,'#fff9b3')
 plasma.addColorStop(.72,'#ff8c1e');plasma.addColorStop(1,'#d13716')
 disc(x,y,r+.7,'#86311b');disc(x,y,r,plasma)
 if(r>=6)for(let i=0;i<4;i++){
  const a=i*1.57+stage.time*4
  splinter(x+Math.cos(a)*r,y+Math.sin(a)*r,a+1.5,r*.85,1.25,'#fff2a6')
 }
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
 ["动作游戏靠判定框算命中，不是看武器画面。留意红框有没有碰到蓝框，试着把红框缩进枪尖里看看差别。","Games check hits with invisible boxes rather than weapon artwork. Watch whether the red attack box meets the blue hurtbox, and try pulling the red box behind the spear tip."],
 ["做格斗或动作关卡时，美术画得长不代表真能打到。就算枪尖看着蹭到敌人，调成 57 像素宽度才能刚好碰上边缘。","In action games, a long spear graphic does not guarantee reach. Even if the tip looks like it touches the enemy, setting the width to 57 pixels shows the exact point where the boxes meet."],
 ["让角色站在原地向前刺枪。从站位起点生成一个宽 $、高 20 px 的红色攻击框，维持半秒。把目标蓝色受击框的近边放在前方 57 px 处。同时画出两个判定框，边缘相切也算命中，这次刺击最多结算一次。","Have the character thrust the spear forward without stepping. Spawn a hitbox $ wide and 20 px high from the stance for 0.5 seconds, with the target hurtbox's near edge 57 px ahead. Render both boxes, treat touching edges as a hit, and count each thrust only once."],
 ['攻击宽度','Reach'],[15,110,1,65,'px',35],(t,v)=>{
 ground()
 const d=t-1
 monster(202,106,1,d,v>=57?d:-1)
 fighter(145,106,1,attackPhase(d,.8,.7,.5),'spear')
 pill(202,60,62,46,.6,'#40daff44','#27f8ff')
 if(d>=0&&d<.5){
  pill(145,67,v,20,.6,'#ff462a55','#ff4829')
  box(145+v-1,67,1,20,red)
 }
 if(d>=0)result(v>=57,246,18)
 if(v>=57)spark(202,77,d,24)
})
entry('active-frames',['攻击生效帧','Active Frames'],combat,
 ["武器挥出去的整段动画里，只有几帧真正能造成伤害。注意看长枪明明还停在前面，攻击判定却可能早已关掉。","A weapon only hurts targets during a slice of its swing animation. Notice how the damage window can shut off even while the spear is still extended."],
 ["格斗游戏里常用持久攻击压起身，就看判定留得够不够久。这里护盾在出枪 200 毫秒后散开，对比长短窗口谁能打进去。","Fighting games often keep a hitbox out to catch an opponent as defense drops. Here the shield fades 200 ms after the thrust, letting you compare whether a short or long window gets through."],
 ["动画按 60 fps 播放，长枪刺抵目标时打开持续 $ 帧的攻击判定。护盾在第 12 帧走完后撤掉。用包含起点但不含终点的区间判断是否命中，同一次攻击最多结算一次伤害。","Play at 60 fps and keep the spear's hitbox active for $ frames once it reaches the target. Drop the shield as soon as frame 12 finishes. Evaluate overlap on a half-open interval that excludes the final boundary, and apply damage no more than once per attack."],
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
 ["招式打完后，角色还得花一阵子把姿势收回来才能继续操作。盯紧锤头往下坠、双腿弯曲卸力，再重新提起的过程。","After an attack stops dealing damage, a fighter still needs time to reset before acting again. Watch the heavy hammer drop, the knees bend to soak up the weight, and the hands haul it back up."],
 ["魂类游戏里抡大锤最怕贪刀，因为挥空后的破绽特别长。两个角色同时砸中目标，比比谁先站稳身子摆好下一击的架势。","Swinging a heavy weapon in an action RPG feels risky because a long reset leaves you wide open. Both fighters land their slams at the same instant, showing who regains footing and gets ready to swing again first."],
 ["角色双脚站稳，双手挥大锤向下猛砸。第 1 秒打中目标，过 80 毫秒关掉伤害判定，接着锁住操作持续 $。动作里表现出锤头借惯性继续下沉，双膝弯曲卸掉冲力，随后蹬腿把锤子提回待机位。整套收招结束前不能出下一击。","Keep both feet planted while delivering a two-handed overhead hammer slam. Land the hit at 1 second, turn off the hitbox 80 ms later, and lock further inputs for the next $. Show the hammer dipping with follow-through, the knees flexing to cushion the weight, and the legs driving up to pull the hammer back into guard. Only unlock the next swing once recovery finishes."],
 ['后摇时长','Recovery'],[350,1500,50,1150,'ms',350],(t,v)=>strike(t,{recovery:v/1000,explain:true}))
entry('hitstun',['受击硬直','Hitstun'],combat,
 ["角色挨打后会短暂僵住，这段时间按什么都没反应。仔细对比两边挨完重锤的怪物，看看谁能更快动起来反击。","Taking a blow briefly freezes a character so they cannot move or attack. Compare both monsters after the hammer lands and see which one breaks free to strike back first."],
 ["动作游戏里打连招全靠硬直留出空当，免得对手半路还手。被重锤砸到后，怪物只能干等僵直过去，才能原地吐出火球回击。","Combos in action games rely on keeping foes stunned long enough so they cannot interrupt you. After the hammer connects, the monster has to wait out the freeze before shooting a fireball back."],
 ["重锤打中敌人后，让目标进入时长 $ 的受击锁定状态。锁定一结束，目标立刻在原地射出一颗火球反击。攻击方自己的收招时间分开单独计算，不受目标硬直影响。","Once the hammer connects, lock the target in hitstun for $. The moment that stun expires, have the target fire a single counter fireball from where it stands. Run the attacker's own recovery timer separately."],
 ['硬直时长','Hitstun'],[0,1400,50,950,'ms',0],(t,v)=>{
 strike(t,{force:0})
 const d=t-1-v/1000
 if(t>=1)tag(d<0?tr('硬直','Stunned'):tr('反击','Counter'),252,23)
 if(d>=0&&d<.42)orb(194-110*d,77-16*d)
 if(d>=.42)spark(148,70,d-.42,22)
})
entry('iframes',['无敌帧','Invincibility Frames'],combat,
 ["角色挨打后通常会获得一小段免伤保护，期间再碰攻击也不会掉血。留意战士挨第一下后身上闪烁的时机，看它能不能挡掉下一发。","Right after taking damage, a character often gets a short safety window where extra hits do nothing. Watch the fighter blink after the first blow to see whether the next hit passes harmlessly through."],
 ["横版闯关怕玩家踩陷阱瞬间暴毙，常靠闪烁无敌留点喘息空间。两颗火球隔 400 毫秒飞来，看看第二发还会不会扣血。","Platformers use post-hit blinking so a single hazard cannot drain your health bar in an instant. Here two fireballs arrive 400 ms apart, showing whether the second shot still takes away HP."],
 ["战士每次挨打减少 30 点血量，同时触发时长 $ 的免伤保护并让身体闪烁。保护期间完全无视新伤害，也不会重置或延长倒计时。用间隔 400 毫秒的两记火球来做对比测试。","Subtract 30 HP on each valid hit, then grant $ of invulnerability with a flashing effect. Discard any hits that land during that window without resetting or extending the timer. Test this setup with two impacts spaced 400 ms apart."],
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
 ["卡准敌人打到身前的那一瞬举盾，不仅能防住攻击，还能原样弹回去。留意盾牌举起的时间够不够撑到火球撞上来。","Raising your guard right before an attack connects turns defense into a counterattack. Watch whether the shield stays up long enough to meet the incoming fireball and send it flying back."],
 ["动作游戏里架招很吃手感，盾举早了还没等火球飞到就会收回去。这里战士提前 180 毫秒抬盾，窗口一旦太短就挡不住。","Mistiming a parry in an action game leaves you exposed, especially when you press guard too early. Here the fighter lifts the shield 180 ms ahead of impact, so a brief window runs out before the fireball arrives."],
 ["角色举盾瞬间开启时长 $ 的弹反判定窗口。火球会在 180 毫秒后飞到面前，如果此时窗口仍开着，就把火球的速度方向完全反转，切换它的阵营归属，让它能打中原本的施法者。","Start a $ parry window the moment the shield comes up. Have the fireball reach the defender 180 ms later. If the window is still open on contact, flip the fireball's velocity and switch its ownership so it can strike the original caster."],
 ['弹反窗口','Parry window'],[0,500,20,260,'ms',0],(t,v)=>{
 ground();cast(100,106,t,.82);foe(300)
 const ok=v>180
 if(t>=.82&&t<.82+v/1000)box(115,72,4,34,'#65ffff')
 if(t<1||ok&&t<2)orb(119+169*Math.abs(t-1),94)
 if(t>=1)tag(ok?tr('反弹','Reflected'):tr('受伤','Damaged'),110,33,ok?teal:ink)
 spark(ok?290:108,94,t-(ok?2:1),30)
})
entry('charge',['蓄力攻击','Charged Attack'],combat,
 ["按着攻击键不放就能持续攒力，松手那一下打出的伤害更高。留意蓄力越久，飞出去的火球个头怎么跟着变大。","Holding down the attack button builds up energy so the shot hits harder when you let go. Watch how a longer hold swells the fireball to show its growing strength."],
 ["不少动作游戏让玩家自己拿捏出手节奏。快按一下只会吐出小火球蹭点血，按住蓄满一秒再放，就能把满血怪物直接带走。","Many action games let you pick your own tempo between quick pokes and heavy bursts. A brief tap only lobs a small orb, while holding for a full second knocks out a full-health monster in one shot."],
 ["模拟按住按键 $ 后松手发射火球。把 0 到 1000 毫秒的蓄力时长按线性比例换算成 20 到 100 点伤害，并同步放大火球体积来直观表现威力变化。","Hold the attack input for $ before releasing the shot. Linearly map hold times from 0 to 1000 ms onto 20 to 100 damage, and scale the fireball's size in step with its power."],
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
 ["普通子弹碰到一个敌人就会消失，穿透弹却能直接钻过去接着打后面的人。留意箭矢串过前排怪物后还能飞出多远。","Normal shots vanish on the first hit, while a piercing shot punches right through to strike targets behind. Watch how far the arrow keeps flying after passing through the monsters in front."],
 ["肉鸽刷怪时敌人排成一排最解压，拉弓一发就能连带后面一起打。眼前站着四只怪物，调调穿透次数看这一箭能串几只。","Lining enemies up in a roguelike lets one well-aimed shot cut through the whole row. Four monsters stand single file here, so adjust the pierce count to see how many a single arrow can hit."],
 ["让射出的箭矢首次命中后还能继续穿透 $ 次。按从发射点由近到远的顺序处理沿途碰撞，每只怪物只结算一次伤害，次数用完后再撞到下一个目标时销毁箭矢。","Let the arrow make $ passes through enemies along its flight. Resolve hits in order of distance from the origin, damage each enemy only once, and destroy the arrow on the impact where no passes remain."],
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
 ["子弹打在墙上不会立刻消散，而是顺着角度折返继续飞，用来绕开掩体打盲区。观察火球撞上天花板后轨迹怎么折向地面。","Instead of vanishing on a wall, a ricocheting shot bounces off at an angle to reach targets out of direct sight. Watch the fireball hit the ceiling and angle down toward the floor."],
 ["玩解谜射击或地牢游戏时，敌人躲在墙角不好直打，靠借墙反弹就能拐弯补刀。这里火球擦过天花板，顺势落到下方怪物头上。","In puzzle shooters and dungeon crawlers, bouncing a shot off a surface lets you hit foes tucked around corners. Here the fireball banks off the ceiling and drops straight onto the monster on the ground."],
 ["从画面左下角朝右上方射出一枚火球，碰到水平天花板时把竖直速度反向，全程最多允许反弹 $ 次。一旦剩余次数归零，再次撞墙就直接销毁火球。","Launch a fireball from the bottom left toward the upper right, flipping its vertical velocity whenever it hits the flat ceiling for up to $ bounces. Remove the fireball as soon as it touches a wall with zero bounces left."],
 ['反弹次数','Bounces'],[0,1,1,1,'',0],(t,v)=>{
 ground();cast(49,106,t);foe(335,106)
 Frames.sprite(ctx,'platform',2,125,24,11,0,0,114)
 for(let i=0;i<120;i+=9)box(66+i,84-44*i/120,3,2,gold)
 const arrival=1+54/44
 if(t<1||v&&t<arrival)orb(66+120*t,40+44*Math.abs(1-t))
 spark(186,40,t-1,22)
 if(v)spark(333,94,t-arrival,28)
 if(t>=arrival)result(v,335,60)
})
entry('spread',['弹道散布','Shot Spread'],combat,
 ["同一个枪口同时射出多颗弹丸，彼此带点夹角散开飞行。留意夹角拉大以后，弹道在远处铺开的范围怎么跟着变宽。","Multiple pellets fire from one muzzle at slightly different angles and fan out as they travel. Notice how widening the angle stretches the coverage further downrange."],
 ["射击游戏里用霰弹或扇形技能清怪，角度收太紧会漏掉边上的敌人。瞄准中间那只怪物慢慢调散布，试着把上下两只也带上。","When firing a shotgun or a fan spell, a narrow pattern leaves the outer enemies untouched. Aim straight at the middle monster and tune the spread until the top and bottom targets get hit too."],
 ["从同一个发射点同时射出三颗速度相同的弹丸，中间那颗保持水平飞行，上下两颗分别朝上下偏开 $。在前方 200 像素处竖排摆三个目标，相邻两个纵向隔开 35 像素。","Launch three pellets at identical speed from a single point, sending the middle one straight ahead and tilting the other two up and down by $. Set up three targets 200 pixels out, stacked vertically with 35 pixels between neighbors."],
 ['单侧夹角','Half angle'],[0,18,1,10,'°',0],(t,v)=>{
 ground();cast(64,85,t,.25,.625)
 Frames.sprite(ctx,'platform',2,38,84,9,0,0,56)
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
 ["这类技能不只打单人，而是划出一整片波及范围，圈里站着的敌人都会挨炸。留意每个敌人的中心点有没有落进爆炸圈里。","Instead of hitting a single foe, an area attack covers a whole zone and hurts everyone caught inside. Keep an eye on which enemies have their center point within the blast circle."],
 ["策略或动作游戏里清小怪时，往人堆正中扔颗炸弹最省事。看着炸弹落进敌群，就能看清边缘那几个敌人到底算不算被波及。","Dropping a bomb into the middle of a squad is the go-to way to clear crowds in action and tactics games. Watch where the bomb lands among the enemies to see which ones on the fringe still get caught."],
 ["炸弹砸中地面后，以着陆点为圆心画出一个半径为 $ 的爆炸圆。拿每名敌人的中心点到圆心的距离来做判定，刚好压在圆边上也算命中，同一敌人只扣一次血。","When the bomb hits the ground, define a circular blast of radius $ centered on the impact point. Check the distance from each enemy's center to that point, count targets sitting right on the rim as hit, and damage each enemy only once."],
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
 ["攻击打中后不止瞬间掉一截血，还会在目标身上挂个负面状态，隔一小会儿就再扣一次。盯着血条一跳一跳往下掉的节奏。","Some attacks keep hurting long after the first hit, leaving a status effect that chips away health on a steady beat. Watch the health bar drop step by step with each tick."],
 ["角色扮演游戏里常见的中毒和灼烧都是这套路，慢慢把厚血怪磨死。这支毒箭扎中先扣 20 血，接着每隔半秒再毒发一次。","Poison and burn spells in RPGs work this way, wearing tough enemies down over time. Here the poison arrow takes 20 HP right away, then triggers another burst of damage every half second."],
 ["毒箭命中时立刻扣掉目标 20 点血量，同时挂上持续 $ 的中毒状态。此后每经过整半秒就再扣 20 点生命，等到最后一跳伤害结算完毕再清除中毒效果。","Have the poison arrow deal 20 damage on contact and apply poison lasting $. Subtract another 20 HP every full half second, then clear the poison status once the final tick finishes."],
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
 ["强力技能不能连着狂按，用过一次就得等倒计时跑完才能放下一发。观察倒计时没走完时，提前按下的输入是怎么被跳过的。","Strong abilities cannot be spammed nonstop because each use starts a wait timer before you can trigger it again. Watch how button presses get skipped whenever the timer is still running."],
 ["动作和竞技游戏都靠冷却控住爆发节奏，不能见人就狂点技能。每隔半秒连按五次施法键，数数最后真正飞出几颗火球。","Action and competitive games rely on cooldowns to pace strong skills so players cannot spam them nonstop. Pressing cast every half second for five tries lets you count how many fireballs actually launch."],
 ["每次成功放出火球后立刻开始持续 $ 的技能冷却。冷却还没转完时直接忽略新按键，不要重置或加长计时。按每 500 毫秒一次的节奏连续触发五次施法尝试。","Begin a $ cooldown right after every successful cast. Drop any button presses that arrive early without resetting or extending the timer. Trigger five cast attempts spaced 500 ms apart."],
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
