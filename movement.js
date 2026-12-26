{
const advanced=['移动进阶','Advanced movement']

entry('acceleration',['起步加速','Acceleration'],advanced,
 ["角色并不是一按键就全速冲出去，而是慢慢提到最高速度。留意起跑前几步，加速用时越长，提速就越慢。","A character rarely hits full speed the instant you press move. Watch the opening steps closely, as a longer ramp makes the startup build much more gradually."],
 ["赛道上小猫和对手同时出发，两人的极速完全相同。小猫提速更快，刚跑出几步就拉开身位，最后稳稳抢先过线。","The cat and a rival leave the starting line together with the same top speed. Because the cat ramps up sooner, it pulls ahead early and takes the finish first."],
 ["让角色从静止起跑，在 $ 内均匀提速到 110 px/s，随后保持这个速度匀速前进。若时长设为零就直接以极速出发，并实时显示当前速度。","Start from a standstill, ramp smoothly up to 110 px/s across $, and hold that pace afterward. Jump straight to top speed when the duration is zero, and render a live speed readout."],
 ['加速时间','Ramp time'],[0,1800,50,1200,'ms',0],(t,v)=>{
  ground()
  const d=v/1000, x=38+110*(t<d?t*t/(2*d):t-d/2)
  for(let i=0;i<6;i++)box(292,106+i*4,7,4,i%2?ink:'white')
  tag(Math.round(110*(d?clamp(t/d):1))+' px/s',x,55)
  hero(x,106)
})

entry('braking',['刹车惯性','Braking Inertia'],advanced,
 ["松开移动键时角色不会立刻定住，而是顺着惯性继续往前滑一小段。盯紧越过刹车线后的滑行轨迹，能直观感受地面有多滑。","Letting go of the move key doesn't freeze the character in place, since momentum carries it forward a bit further. Watch how far it slides past the stop line to judge surface grip."],
 ["同样在红线处松开按键，平地上小猫很快就能刹住。换到冰面关卡，滑行距离变长，玩家必须提前松手才不会冲过头。","Releasing right at the red line stops the cat cleanly on normal ground. On an icy floor, the extra slide forces you to let go earlier if you want to land on the exact same mark."],
 ["控制角色以 150 px/s 跑向红线，到达后松开输入，在 $ 内均匀减速到完全静止。减速结束时不得出现反向速度，并在画面上标出这段滑行距离。","Move the character toward the red line at 150 px/s, then release and slow evenly to a full stop over $. Clamp velocity so it never reverses, and annotate the coasting distance."],
 ['制动时间','Stop time'],[0,1600,50,1000,'ms',0],(t,v)=>{
  ground()
  const d=v/1000,u=Math.min(d,Math.max(0,t-1)),slide=d?150*u*(1-u/(2*d)):0
  box(200,76,2,40,red)
  box(200,113,slide,3,gold)
  tag(t<1?tr('按住 →','Hold →'):tr('松开','Release'),200,40)
  hero(50+150*clamp(t)+slide,106)
})

entry('turnaround',['折返制动','Turnaround'],advanced,
 ["奔跑中突然按反方向键，角色得先把原本的冲劲卸掉，再往回提速。注意它过标后多滑出的那一小段，就能看出转向有多沉。","When you flip direction mid-run, the character has to kill its current momentum before picking up speed the other way. Watch the extra overshoot past the marker to feel how weighty the turn is."],
 ["跑过路标时立刻按左键折返，体重偏重的角色刹不住惯性，还会往右多迈出几步，停稳后才真正开始往回跑。","Press left the instant you pass the signpost. A heavier character can't stop on a dime, so it drifts a few steps further right before finally turning back."],
 ["让角色以 100 px/s 向右奔跑，在第 1.4 秒触发左键输入。在 $ 内将水平速度从正 100 线性过渡到负 100 px/s，并在速度经过零点那一刻朝向左侧。","Have the character run right at 100 px/s, then trigger a left input at 1.4 seconds. Interpolate horizontal velocity linearly from +100 to −100 px/s across $, flipping the sprite to face left as velocity passes zero."],
 ['折返时间','Turn time'],[0,1400,50,1100,'ms',0],(t,v)=>{
  ground()
  const u=t-1.4,d=v/1000,x=210+100*(u<0?u:u<d?u*(1-u/d):d-u)
  box(210,103,3,15,red)
  tag(u<0?'→':'←',210,34)
  ctx.save();ctx.translate(x,106);ctx.scale(u<d/2?1:-1,1);hero(0,0);ctx.restore()
})

entry('double-jump',['二段跳','Double Jump'],advanced,
 ["角色还在半空时允许再按一次跳跃，凭空重新向上拔起。留意它在下落中途突然折返向上的拐点，这就是二段跳的发力瞬间。","Pressing jump a second time while still airborne gives the character a fresh boost upward. Watch for the sharp upward kink during the fall, which shows the exact moment the extra jump kicks in."],
 ["第一跳最高点还够不到空中的金币，小猫在快落地前补按一下跳跃，顺势再拔高一截，刚好把那枚金币收进囊中。","The first leap comes up short of a floating coin. Triggering a second jump just before touching down lifts the cat high enough to snag it cleanly."],
 ["执行一次高 40 px、耗时 1 秒的基础跳跃。起跳满 850 毫秒后开放一次空中补跳，从当时高度再向上跃升 $。若补跳高度为零则无视该输入，角色着地后重置可用次数。","Perform an initial 40 px jump that spans one second. After 850 ms, permit a single midair jump that adds $ of lift from the character's current height. Disregard the input if the height is zero, and restore the charge upon landing."],
 ['二跳高度','Extra height'],[0,55,5,45,'px',0],(t,v)=>{
  ground()
  const u=t-1.15,x=47+95*t,fall=Math.sqrt(v/160)
  const h=u<0||!v?arc(t-.3,40):Math.max(0,20.4+v-160*(u-fall)**2)
  if(v<35||u<.45){Frames.sprite(ctx,'guild',6,207,33,15,.5,.5)}
  if(u>=0&&v)spark(156,86,u,18)
  hero(x,106-h)
})

entry('air-control',['空中转向','Air Control'],advanced,
 ["离开地面后并不只能按原轨迹硬落，玩家依然可以用方向键在半空微调水平位移。观察滞空后半段的弧线偏移，就能看出可控幅度。","Leaving the ground doesn't have to lock in your landing spot, because directional input can still steer you midair. Follow how much the arc bends sideways after takeoff to see how responsive the air steering is."],
 ["小猫原本只是垂直原地跳起，在半空按住右键慢慢往侧边挪动，刚好把落点修进地面标好的金色区域里。","The cat jumps straight up from a standstill, then holds right in midair to drift sideways and guide its landing squarely into the marked gold zone."],
 ["让角色原地起跳并滞空 1.6 秒，起跳 400 毫秒后持续按住右键，以 $ 的加速度向右推动直到触地。在地面标明目标区域，角色落地即刻停下。","Launch a 1.6-second vertical jump, then hold right 400 ms after liftoff and accelerate rightward at $ until touchdown. Highlight the target zone on the ground and halt movement the moment the character lands."],
 ['水平加速度','Air acceleration'],[0,300,10,220,'px/s²',0],(t,v)=>{
  ground()
  const u=t-.4,s=Math.min(1.2,Math.max(0,u-.4))
  box(236,106,48,5,gold)
  if(s>0&&u<1.6)tag(tr('向右 →','Right →'),290,43)
  hero(100+v*s*s/2,106-arc(u/1.6,66))
})

entry('apex-hang',['顶点滞空','Apex Hang'],advanced,
 ["角色跃至最高点后不会马上坠落，而是在顶端短暂稳住高度，同时照常往前平移。盯着轨迹顶部变平的那一段，就是滞空生效的地方。","Instead of dropping immediately at the top of a jump, the character pauses its fall for a beat while keeping its forward speed. Look at the flattened stretch along the peak of the arc to spot the hang time."],
 ["地面铺着一整排尖刺，正常抛物线很容易擦到尾端。有了顶点多出来的那一瞬平飞，小猫就能安稳越过整片危险区。","A normal arc would clip the tail end of a long bed of spikes. That extra beat of level travel at the peak lets the cat clear the whole hazard safely."],
 ["角色用 600 毫秒上升到 58 px 高度，在顶点保持该高度悬停 $，再花 600 毫秒落回地面。整个过程中维持 100 px/s 的水平速度，并绘制出运动轨迹。","Climb to a 58 px peak in 600 ms, stay level at that height for $, and drop back down over another 600 ms. Maintain a steady 100 px/s horizontal pace throughout and trace the motion path."],
 ['滞空时间','Hang time'],[0,1000,50,700,'ms',0],(t,v)=>{
  ground()
  const y=s=>106-arc((s-.35-Math.min(v/1000,Math.max(0,s-.95)))/1.2,58)
  for(let i=.4;i<t;i+=.08){disc(40+i*100,y(i),1.8,'#161b40b0');disc(40+i*100,y(i),1.1,'white')}
  for(let x=125;x<224;x+=10)for(let j=0;j<5;j++)box(x-j,96+j*2,j*2+1,2,red)
  hero(40+t*100,y(t))
})

entry('fast-fall',['快速下落','Fast Fall'],advanced,
 ["跳到最高点开始往下掉时按住下键，重力会突然加大，把角色更快拽回地面。对比上升和下降两段弧线，右侧会明显变得更陡。","Pressing down once you pass the jump's peak boosts gravity and pulls the character back to the floor sooner. Compare the two halves of the arc and you'll see the downward side drop off much more steeply."],
 ["格斗或动作游戏里跳起来躲过对手的扫腿后，在半空顺手按一下下键抢先落地，就能赶在下一招打来前重新站稳。","In a fighter or action game, leaping over a low sweep leaves you exposed if you float too long. Tapping down snaps you back to the floor in time to steady yourself before the next strike arrives."],
 ["让角色起跳并在 800 毫秒时抵达 72 px 的最高点。此刻按下方向键，把重力倍率调整为原来的 $，且仅作用于下落阶段，落地后恢复原始重力。","Jump to a 72 px peak over 800 ms. When down is pressed at the apex, scale gravity by $ during the fall only, then restore normal gravity upon landing."],
 ['重力倍率','Gravity scale'],[1,6,.5,4,'×',1],(t,v)=>{
  ground()
  const u=t-1.2,h=Math.max(0,72-112.5*u*u*(u>0?v:1))
  if(u>=0)tag(h?tr('下压 ↓','Down ↓'):tr('落地','Landed'),275,38)
  hero(54+t*92,106-h)
})

entry('wall-slide',['滑墙','Wall Slide'],advanced,
 ["下落时把方向键抵向墙面，角色的下坠速度会被明显压低，不再直直往下掉。看它经过墙面刻度线的节奏，就能直观对比减速幅度。","Pressing into a wall while falling caps your downward speed instead of letting you plummet. Watch how slowly the character passes the height marks along the wall to see how much control you gain."],
 ["从高塔外侧往下落时，下方平台还在左右来回移动。先贴着墙慢速蹭下去，等平台刚好滑到脚底再松手，落点就稳多了。","When dropping down the side of a tower toward a moving platform, falling at full speed makes timing tough. Sliding slowly along the wall buys time to wait until the platform passes underneath before letting go."],
 ["角色初始以 160 px/s 竖直下落，当朝墙面按住方向键贴墙时，把下落速度上限锁定在 $。在墙体一侧绘制高度刻度，一旦离开墙面或落地就取消限速。","Drop vertically at 160 px/s, and cap the fall speed at $ whenever the player holds into the wall. Draw height ticks along the wall surface, and lift the speed cap as soon as the character leaves the wall or lands."],
 ['下滑限速','Slide speed'],[30,160,5,40,'px/s',160],(t,v)=>{
  ground()
  masonry(202,-10,34,116)
  for(let i=5;i<106;i+=10)box(202,i,10,2,gold)
  const y=Math.min(106,24+v*Math.max(0,t-.35))
  hero(193,y)
  tag(y<106?v+' px/s':'0 px/s',130,y-18)
})

entry('wall-jump',['蹬墙跳','Wall Jump'],advanced,
 ["贴在墙面上起跳时，角色会同时获得向上和背离墙面的推力。观察它蹬墙后甩出的横向跨度，就知道够不够落到对面。","Jumping while pressed against a wall pushes the character both upward and away from the surface. Watch the horizontal reach of that kickoff arc to see whether it can clear the gap to the opposite ledge."],
 ["平台在左边，小猫却先贴到了右侧墙面。顺势蹬墙反跳出去，借这股侧向力划过半空，正好稳稳踩上左边的小平台。","The target ledge sits to the left while the cat is pinned against the right wall. Kicking off the wall sends it arcing back across the gap to land squarely on the small platform."],
 ["让角色在离地 18 px 的墙面位置蹬墙起跳，向左飞出 $ 的水平距离，并在 1 秒内沿抛物线落回相同高度。若该距离为零则关闭蹬墙触发，没踩中平台就让角色继续下坠。","Launch off the wall from 18 px above the floor, covering $ to the left along a parabolic arc that returns to the starting height in one second. Disable the wall kick when the distance is zero, and keep falling if the character misses the platform."],
 ['蹬墙距离','Kick distance'],[0,200,10,150,'px',0],(t,v)=>{
  ground();ground(88,80,88);masonry(288,-10,36,116)
  const u=t-.7,x=280-v*clamp(u),land=v>=112&&v<=192
  const y=u<0?88+u*65:!v?88+65*u:u<=1?88-arc(u,48):land?88:88+(u-1)*192*u
  hero(x,Math.min(106,y))
  if(v)spark(286,87,u,19)
})

entry('glide',['滑翔','Gliding'],advanced,
 ["半空撑开滑翔翼能大幅放缓下落，只要前进速度不变，下滑路线就会被拉得很长。注意开翼后斜线变缓的角度，越平缓飞得越远。","Opening a glider in midair slows how fast you sink while keeping your forward speed intact, stretching out your reach. Watch how much shallower the descent slope becomes once the wing deploys."],
 ["站在悬崖边直接跳肯定会掉进深谷。等跃出崖口立刻展开滑翔翼，顺着缓坡一路飘过谷底，就能轻松降落在对岸。","A regular leap off a high cliff drops you straight into the canyon. Popping the glider open right after jumping turns that steep fall into a long drift that carries you across to the far bank."],
 ["角色保持 110 px/s 的水平速度向前飞行，原本下降速度为 120 px/s，展开滑翔翼后把下降速度削减 $。实时判断落点位置，接触地面时自动收起滑翔翼。","Keep moving forward at 110 px/s from a 120 px/s fall, cutting the downward speed by $ once the glider opens. Track where the character touches down and fold the glider away on ground contact."],
 ['减速比例','Sink reduction'],[0,80,5,75,'%',0],(t,v)=>{
  ground();ground(0,60,42);ground(245,139,96)
  const speed=120*(1-v/100),far=60+110*54/speed>=245
  const u=Math.min(Math.max(0,t-.2),(far?54:64)/speed),x=60+110*u,y=42+speed*u
  if(v&&t>.2&&y<(far?96:106)){
   ctx.save();ctx.translate(x,y-33)
   const g=ctx.createLinearGradient(0,-8,0,8)
   g.addColorStop(0,'#ffe7a4');g.addColorStop(.5,'#f04627');g.addColorStop(1,'#6b2029')
   ctx.strokeStyle='#502631';ctx.lineWidth=.9
   for(const a of [-15,0,15]){
    ctx.beginPath();ctx.moveTo(a,1);ctx.lineTo(0,16);ctx.stroke()
   }
   for(let i=-2;i<2;i++){
    const a=i*12
    ctx.beginPath();ctx.moveTo(a,3+Math.abs(a)*.16)
    ctx.quadraticCurveTo(a+5,-1,a+12,3+Math.abs(a+12)*.16)
    ctx.quadraticCurveTo(a+6,-12+Math.abs(a+6)*.44,a,3+Math.abs(a)*.16)
    ctx.fillStyle=g;ctx.fill();ctx.stroke()
   }
   ctx.restore()
  }
  hero(x,y)
})

entry('bounce',['弹性反弹','Restitution'],advanced,
 ["恢复系数决定了物体撞地后还能留住几成速度，而弹起的高度会按它的平方缩小。盯着连续几次弹跳的顶点，高度衰减比速度更快。","Restitution measures what fraction of impact speed survives a bounce, while bounce height shrinks with the square of that number. Watch the peak of each rebound and you'll notice the height drops off much faster than the speed."],
 ["小猫从高处落到弹床上，就算撞地后还留下一半的速度，第一次弹回去也只能达到原本高度的四分之一，很快就会越弹越低。","When the cat drops onto a trampoline and keeps half its impact speed, that first rebound only climbs to a quarter of the starting height, making each bounce shrink rapidly."],
 ["让角色从 80 px 高处自由下落，首次触地耗时 600 毫秒。每次撞击地面时将垂直速度取反并乘以 $，当预计下一次反弹高度低于 1 px 时停止弹跳。","Free-fall from 80 px so the first drop takes 600 ms. On every ground hit, invert the vertical velocity and scale it by $, stopping once the next rebound height would fall under 1 px."],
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
 ["从移动平台上起跳时，角色会把平台的一部分速度带进空中，落点也跟着前移。盯紧它腾空后和平台错开了多少距离。","Jumping off a moving platform carries some of the platform's velocity into the air, shifting where you land. Watch the gap between the character and the platform while airborne to see how much speed carries over."],
 ["站在向右匀速滑行的木板上垂直跳起，要是能把木板的速度全盘继承下来，小猫就会跟着木板一块儿前进，最后稳稳落回原处。","Jump straight up from a plank gliding to the right. If the cat inherits the plank's full speed, it travels forward alongside the plank and lands right back on top of it."],
 ["让移动平台以 100 px/s 的速度向右行驶。角色起跳瞬间继承平台水平速度的 $，离地后立刻与平台解绑，并在 1.2 秒后判定角色是否重新落回平台。","Slide the platform rightward at 100 px/s. At takeoff, transfer $ of the platform's horizontal velocity to the character and detach it from the platform, then check after 1.2 seconds whether it lands back on top."],
 ['继承比例','Inheritance'],[0,100,5,100,'%',0],(t,v)=>{
  ground()
  const u=t-.7,p=42+t*100,land=120*(1-v/100)<=36
  Frames.sprite(ctx,'platform',stage.zone%4,p,82,11,.5,0,72)
  const x=u<=0?p:u>=1.2&&land?p-1.2*(100-v):112+Math.min(u,1.326)*v
  const y=u<=1.2||land?84-arc(u/1.2,52):Math.min(106,84+175*(u-1.2))
  hero(x,y)
})

entry('ledge-grab',['抓边','Ledge Grab'],advanced,
 ["跳到最高点仍差一点踩不上去时，角色可以顺势扣住平台边沿再撑身爬上去。留意爪子接近台沿那一刻，差一点也能被稳稳救回来。","When a jump comes up just shy of clearing a ledge, the character can catch the edge and hoist itself up. Watch the moment the paws near the lip to see how forgiving that narrow save feels."],
 ["小猫跳到顶时爪子离台边还差 12 像素，原本会直接掉下去。只要把抓取距离设到至少 12 像素，它就能扣住边沿翻上去。","At the top of its jump, the cat's paws still sit 12 pixels shy of the edge. Raising the grab reach to 12 pixels or more lets it catch the lip and pull itself onto the platform instead of falling."],
 ["当角色到达跳跃顶点时检测前方平台，只要爪子与平台边缘水平相距不超过 $ 且高度齐平，就触发抓边。先悬挂 0.4 秒，随后用 0.5 秒翻上台面，若没抓到则继续下落。","At the peak of the jump, scan for a platform ahead and trigger a ledge grab if the paws align vertically with the edge and sit within $ horizontally. Hang for 0.4 seconds, pull up over 0.5 seconds, and let the character keep falling if the check misses."],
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
