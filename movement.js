{
const advanced=['移动进阶','Advanced movement']

entry('acceleration',['起步加速','Acceleration'],advanced,
 ['按住方向键后，速度逐渐升到上限。加速时间越长，起步越慢。','Holding right builds speed up to a cap. A longer ramp makes the first steps slower.'],
 ['小猫和对手同时起跑，最高速度一样，起步更快的一方先过线。','Two runners share a top speed. The one that gets up to speed sooner crosses the line first.'],
 ['从静止开始，在 $ 内匀加速到 110 px/s，之后保持匀速。时间为零时直接达到极速，显示实时速度。','Accelerate uniformly from rest to 110 px/s over $, then cruise. Reach top speed instantly at zero duration. Display current speed.'],
 ['加速时间','Ramp time'],[0,1800,50,1200,'ms',0],(t,v)=>{
  ground()
  const d=v/1000, x=38+110*(t<d?t*t/(2*d):t-d/2)
  for(let i=0;i<6;i++)box(292,106+i*4,7,4,i%2?ink:'white')
  tag(Math.round(110*(d?clamp(t/d):1))+' px/s',x,55)
  hero(x,106)
})

entry('braking',['刹车惯性','Braking Inertia'],advanced,
 ['松开方向键后，角色减速到停下还会滑行一段距离。','After you release the direction key, the character coasts to a stop.'],
 ['跑到红线时松手。冰面上要提前松手，才能停在同一个位置。','Release right at the red line. On ice, let go earlier to stop at the same spot.'],
 ['以 150 px/s 跑到红线，松手后用 $ 匀减速至零。禁止速度反向，标出滑行距离。','Run at 150 px/s up to the line. On release, decelerate uniformly to zero over $. Prevent reversal and mark the stopping distance.'],
 ['制动时间','Stop time'],[0,1600,50,1000,'ms',0],(t,v)=>{
  ground()
  const d=v/1000,u=Math.min(d,Math.max(0,t-1)),slide=d?150*u*(1-u/(2*d)):0
  box(200,76,2,40,red)
  box(200,113,slide,3,gold)
  tag(t<1?tr('按住 →','Hold →'):tr('松开','Release'),200,40)
  hero(50+150*clamp(t)+slide,106)
})

entry('turnaround',['折返制动','Turnaround'],advanced,
 ['突然反向时，角色会先消去原有速度，再向另一侧加速。','Reversing direction first cancels forward speed and then builds speed the other way.'],
 ['在路标处按左键。重型角色会向右多走几步，才开始往回跑。','Press left at the marker. A heavy character travels farther right before heading back.'],
 ['以 100 px/s 向右跑，1.4 秒时按左键。在 $ 内把速度从正 100 线性改为负 100 px/s，穿过零点时转身。','Run right at 100 px/s. At 1.4 seconds press left. Change velocity linearly from +100 to −100 px/s over $ and face left as it crosses zero.'],
 ['折返时间','Turn time'],[0,1400,50,1100,'ms',0],(t,v)=>{
  ground()
  const u=t-1.4,d=v/1000,x=210+100*(u<0?u:u<d?u*(1-u/d):d-u)
  box(210,103,3,15,red)
  tag(u<0?'→':'←',210,34)
  ctx.save();ctx.translate(x,106);ctx.scale(u<d/2?1:-1,1);hero(0,0);ctx.restore()
})

entry('double-jump',['二段跳','Double Jump'],advanced,
 ['在空中再按一次跳跃，重新获得向上的速度。','A second jump press in midair launches the character upward again.'],
 ['第一次跳跃快落地时再跳一次，小猫就能碰到高处的金币。','Jump again just before landing to reach the high coin.'],
 ['首跳高 40 px，持续 1 秒。在起跳 850 毫秒后允许一次额外跳跃，从当前位置再升高 $。高度为零时忽略输入，落地恢复次数。','Start with a 40 px jump lasting one second. At 850 ms allow one extra jump that rises $ from the current position. Ignore a zero height and reset on landing.'],
 ['二跳高度','Extra height'],[0,55,5,45,'px',0],(t,v)=>{
  ground()
  const u=t-1.15,x=47+95*t,fall=Math.sqrt(v/160)
  const h=u<0||!v?arc(t-.3,40):Math.max(0,20.4+v-160*(u-fall)**2)
  if(v<35||u<.45){disc(207,33,7,ink);disc(207,33,5,gold)}
  if(u>=0&&v)spark(156,86,u,18)
  hero(x,106-h)
})

entry('air-control',['空中转向','Air Control'],advanced,
 ['起跳后仍能用方向键改变水平速度，修正落点。','Steer horizontally after takeoff to adjust the landing point.'],
 ['小猫原地起跳，在空中按右键，尝试落进金色区域。','Jump straight up and press right in midair to land in the gold zone.'],
 ['原地跳跃 1.6 秒，离地 400 毫秒后按住右键，以 $ 向右加速到落地。标出目标区，落地时停止。','Jump vertically for 1.6 seconds. Hold right 400 ms after takeoff and accelerate at $ until landing. Mark the target and stop on contact.'],
 ['水平加速度','Air acceleration'],[0,300,10,220,'px/s²',0],(t,v)=>{
  ground()
  const u=t-.4,s=Math.min(1.2,Math.max(0,u-.4))
  box(236,106,48,5,gold)
  if(s>0&&u<1.6)tag(tr('向右 →','Right →'),290,43)
  hero(100+v*s*s/2,106-arc(u/1.6,66))
})

entry('apex-hang',['顶点滞空','Apex Hang'],advanced,
 ['到达跳跃最高点时，短暂延迟下落，水平移动保持不变。','A short pause at the top of a jump delays the descent while horizontal movement continues.'],
 ['多停留一瞬，小猫就能从长排尖刺上方滑过。','A brief hang carries the cat over a longer row of spikes.'],
 ['上升 600 毫秒后在 58 px 高处悬停 $，再用 600 毫秒落地。全程保持 100 px/s 水平速度，绘出轨迹。','Rise 58 px over 600 ms, hold at the apex for $, then descend over 600 ms. Keep moving at 100 px/s and show the path.'],
 ['滞空时间','Hang time'],[0,1000,50,700,'ms',0],(t,v)=>{
  ground()
  const y=s=>106-arc((s-.35-Math.min(v/1000,Math.max(0,s-.95)))/1.2,58)
  for(let i=.4;i<t;i+=.08)box(40+i*100,y(i),3,2,'white')
  for(let x=125;x<224;x+=10)for(let j=0;j<5;j++)box(x-j,96+j*2,j*2+1,2,red)
  hero(40+t*100,y(t))
})

entry('fast-fall',['快速下落','Fast Fall'],advanced,
 ['越过顶点后按下方向键，提高下落重力，更早回到地面。','Press down after the apex to increase gravity and land sooner.'],
 ['跳起躲开扫腿后快速落地，赶在下一次攻击前站稳。','After jumping over a sweep, drop quickly to regain footing before the next attack.'],
 ['起跳 800 毫秒到达 72 px 高的顶点。此时按下方向键，将重力改为原来的 $，只在下落时生效，落地恢复。','Reach a 72 px apex after 800 ms. On down input at the apex, multiply gravity by $ for the descent only. Reset on landing.'],
 ['重力倍率','Gravity scale'],[1,6,.5,4,'×',1],(t,v)=>{
  ground()
  const u=t-1.2,h=Math.max(0,72-112.5*u*u*(u>0?v:1))
  if(u>=0)tag(h?tr('下压 ↓','Down ↓'):tr('落地','Landed'),275,38)
  hero(54+t*92,106-h)
})

entry('wall-slide',['滑墙','Wall Slide'],advanced,
 ['贴墙下落时限制下降速度，给玩家留出选择跳跃时机的时间。','A lower fall speed against a wall gives you time to choose when to jump.'],
 ['从塔顶滑下，等身下的移动平台靠近再松手。','Slide down a tower and wait for a moving platform to approach before letting go.'],
 ['以 160 px/s 下落，朝墙按住方向键时把速度限制在 $。沿墙标出高度刻度，离墙或触地解除限制。','Fall at 160 px/s. Cap the speed at $ while pressing into a wall. Add height marks and remove the cap on separation or landing.'],
 ['下滑限速','Slide speed'],[30,160,5,40,'px/s',160],(t,v)=>{
  ground()
  box(202,0,34,106,ink)
  for(let i=5;i<106;i+=10)box(202,i,10,2,gold)
  const y=Math.min(106,24+v*Math.max(0,t-.35))
  hero(194,y)
  tag(y<106?v+' px/s':'0 px/s',130,y-18)
})

entry('wall-jump',['蹬墙跳','Wall Jump'],advanced,
 ['贴墙时起跳，角色获得向上和远离墙面的速度。','Jump against a wall to launch upward and away from it.'],
 ['从右墙借力反跳，落到左边的小平台上。','Kick off the right wall to land on the left platform.'],
 ['在距地 18 px 的墙面起跳，向左移动 $，一秒内沿抛物线回到起跳高度。零距离时禁用蹬墙，未踩到平台则继续下落。','Kick off a wall 18 px above ground. Travel $ left on an arc that returns to launch height in one second. Disable at zero and fall through missed landings.'],
 ['蹬墙距离','Kick distance'],[0,200,10,150,'px',0],(t,v)=>{
  ground();ground(88,80,88);box(288,0,36,106,ink)
  const u=t-.7,x=280-v*clamp(u),land=v>=112&&v<=192
  const y=u<0?88+u*65:!v?88+65*u:u<=1?88-arc(u,48):land?88:88+(u-1)*192*u
  hero(x,Math.min(106,y))
  if(v)spark(286,87,u,19)
})

entry('glide',['滑翔','Gliding'],advanced,
 ['在空中展开滑翔翼，降低下降速度，水平速度不变就能飞得更远。','Deploy a glider to sink more slowly and travel farther at the same forward speed.'],
 ['从高处跃下，在空中打开滑翔翼，越过谷底落到远岸。','Leap from a high ledge and open the glider to reach the far bank.'],
 ['以 110 px/s 水平飞行。展开滑翔翼后把 120 px/s 的下降速度降低 $。检测落点，触地收翼。','Move horizontally at 110 px/s. Reduce the 120 px/s descent speed by $ when the glider opens. Check the landing point and retract on contact.'],
 ['减速比例','Sink reduction'],[0,80,5,75,'%',0],(t,v)=>{
  ground();ground(0,60,42);box(0,92,60,14,ink);ground(245,139,96)
  const speed=120*(1-v/100),far=60+110*54/speed>=245
  const u=Math.min(Math.max(0,t-.2),(far?54:64)/speed),x=60+110*u,y=42+speed*u
  if(v&&t>.2&&y<(far?96:106)){
   box(x-1,y-27,2,12,ink)
   for(let i=-20;i<=20;i++)box(x+i,y-30+Math.abs(i)/3,1,4,red)
  }
  hero(x,y)
})

entry('bounce',['弹性反弹','Restitution'],advanced,
 ['恢复系数表示碰撞后弹起速度与撞地速度的比值。反弹高度与这个比值的平方成正比。','Restitution is the ratio of rebound speed to impact speed. Bounce height scales with the square of this ratio.'],
 ['小猫掉到弹床上。速度保留一半，第一次反弹只能回到原高度的四分之一。','The cat falls onto a trampoline. Keeping half the speed returns it to one quarter of the drop height.'],
 ['从 80 px 高处自由落下，耗时 600 毫秒。每次触地反转垂直速度并乘以 $，反弹高度不足 1 px 时停止。','Drop 80 px in 600 ms. Reverse vertical velocity on each impact and multiply it by $. Stop when the next bounce is below 1 px.'],
 ['恢复系数','Restitution'],[0,1,.05,.85,'×',0],(t,v)=>{
  ground()
  box(104,105,180,5,red)
  let u=t-.6,s=v,h=80*(1-(t/.6)**2)
  if(u>=0){
   while(80*s*s>=1&&u>=1.2*s){u-=1.2*s;s*=v}
   h=80*s*s<1?0:arc(u/(1.2*s),80*s*s)
  }
  hero(192,106-h)
})

entry('platform-momentum',['平台速度继承','Platform Momentum'],advanced,
 ['离开移动平台时，保留一部分平台速度，改变跳跃的落点。','Carry part of a moving platform’s velocity into a jump to shift the landing point.'],
 ['站在向右移动的木板上原地跳，完全继承速度就能落回木板。','Jump straight up on a moving plank. Full momentum transfer brings you back onto it.'],
 ['让平台以 100 px/s 向右移动。起跳时继承平台水平速度的 $，空中不再绑定平台。1.2 秒后检测能否落回平台。','Move the platform right at 100 px/s. Inherit $ of its horizontal speed on takeoff, then detach. Test for a landing after 1.2 seconds.'],
 ['继承比例','Inheritance'],[0,100,5,100,'%',0],(t,v)=>{
  ground()
  const u=t-.7,p=42+t*100,land=120*(1-v/100)<=36
  box(p-36,84,72,8,ink);box(p-36,84,72,3,gold)
  const x=u<=0?p:u>=1.2&&land?p-1.2*(100-v):112+Math.min(u,1.326)*v
  const y=u<=1.2||land?84-arc(u/1.2,52):Math.min(106,84+175*(u-1.2))
  hero(x,y)
})

entry('ledge-grab',['抓边','Ledge Grab'],advanced,
 ['跳跃差一点够到平台时，角色能抓住边缘并翻上去。','A character who falls short of a jump can catch the ledge and pull up.'],
 ['小猫的爪子离平台还差 12 像素。把抓取距离调到 12 像素或更大，它就能爬上去。','The cat’s paws fall 12 pixels short. Set the reach to at least 12 pixels to catch the ledge.'],
 ['在跳跃顶点检查前方平台，爪子与边缘的水平间距不超过 $ 且高度齐平时允许抓边。悬挂 0.4 秒，再用 0.5 秒翻上平台。未抓住时继续下落。','At the jump apex, check for a ledge level with the paws within $ horizontally. Hang for 0.4 seconds, then climb over 0.5 seconds. Continue falling if the grab fails.'],
 ['抓取距离','Reach'],[0,30,1,18,'px',0],(t,v)=>{
  ground(0,108);ground(208,176,48)
  const u=t-1.2
  const caught=u>=0&&v>=12
  const climb=clamp((u-.4)/.5)
  const x=caught?201+22*clamp((climb-.55)/.45):68+120*clamp((t-.4)/.8)
  const y=caught?60-12*clamp(climb/.55):106-46*(1-(u/.8)**2)
  if(t<.4)hero(20+120*t,106)
  else hero(x,y)
  if(u>=0)tag(caught?tr('抓住','Caught'):tr('落空','Missed'),146,12)
  if(Math.abs(u)<.3)box(196,48,v,2,red)
})
}
