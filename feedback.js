{
 const visual=['视觉反馈','Visual feedback']
 function track(x,camera){
   landscape(camera)
   scrollingGround(camera)
   for(let i=Math.floor(camera/80)-3;i<=Math.floor(camera/80)+3;i++){
     const pole=192+80*i-camera
     box(pole,72,3,34,ink)
     box(pole+3,72,16,9,i%2?gold:red)
   }
   hero(192+x-camera,106)
 }
 entry('lookahead',['镜头前瞻','Camera Lookahead'],visual,
 ['镜头向行进方向偏移，角色身前的可见区域随之扩大。','The camera shifts in the direction of travel to reveal more of the path ahead.'],
 ['留意右侧怪物出现的时刻。前瞻距离越大，小猫越早看见它。','Watch when the monster enters from the right. A longer lead reveals it sooner.'],
 ['让小猫向右匀速跑。用半秒把镜头中心移至角色前方 $，在同一路段对比敌人首次进入画面的时刻。','Run right at constant speed. Over half a second, shift the camera center $ ahead of the runner. Compare when the same enemy enters the frame.'],
 ['前瞻距离','Lead'],[0,120,5,80,'px',0],(t,v)=>{
   const x=t*100,c=x+v*clamp(t*2)
   track(x,c)
   foe(542-c)
 })
 entry('deadzone',['镜头死区','Camera Dead Zone'],visual,
 ['角色在中央区域内移动时镜头保持静止，越过边缘才跟随。','The camera stays still while the player moves inside a central zone. It follows only beyond the edge.'],
 ['在旗子旁来回试探时，观察背景能否保持稳定。','Watch the flags as the cat paces. A wide zone keeps the background steady.'],
 ['设置水平死区半宽 $。角色先右移 72 像素，再向左走 144 像素。镜头只移动足以让角色回到边缘的距离。','Set the horizontal dead zone half-width to $. Walk 72 pixels right and 144 left. Move the camera only enough to keep the player inside the zone.'],
 ['死区半宽','Half-width'],[0,90,5,60,'px',0],(t,v)=>{
   const x=72*Math.sin(t*Math.PI/2)
   track(x,t<1?Math.max(0,x-v):Math.min(Math.max(0,72-v),x+v))
   for(const edge of [192-v,192+v])for(let y=8;y<85;y+=7)box(edge,y,1,4,'white')
 })
 entry('damping',['跟随阻尼','Camera Damping'],visual,
 ['镜头逐渐追上角色，减轻突然起步和急停带来的构图跳动。','The camera gradually catches up to soften abrupt starts and stops.'],
 ['小猫急停后，旗子还会滑动一小段。观察角色何时回到中央。','After the cat stops, the flags keep sliding. Watch the cat return to center.'],
 ['以 $ 为时间常数做指数跟随。角色匀速跑 1.5 秒后停下。按帧间隔计算衰减，零阻尼时立刻跟随。','Use exponential camera smoothing with a time constant of $. Run for 1.5 seconds then stop. Compute decay from frame time and follow instantly at zero.'],
 ['时间常数','Time constant'],[0,800,20,500,'ms',0],(t,v)=>{
   const tau=v/1000,u=Math.min(t,1.5)
   const lag=tau?150*tau*(1-Math.exp(-u/tau))*Math.exp((u-t)/tau):0
   track(150*u,150*u-lag)
 })
 entry('afterimage',['残影','Afterimages'],visual,
 ['沿途保留逐渐消失的角色快照，显示刚刚走过的轨迹。','Fading copies of the sprite trace the path the player just took.'],
 ['小猫跃过山谷，沿弧线留下的残影让人看清最高点。','As the cat crosses a ravine, the trail makes the peak of the leap easy to spot.'],
 ['跳跃时每 80 毫秒记录一次姿态和世界位置。保留最近 $，越旧越透明。落地后让残影逐个消失。','Sample pose and world position every 80 ms during a jump. Keep the latest $ and fade older samples. Let the trail expire after landing.'],
 ['残影时长','Lifetime'],[0,960,80,640,'ms',0],(t,v)=>{
   ground(0,110);ground(274,110)
   const pose=(s,a)=>hero(92+200*clamp(s/1.6),106-arc(s/1.6,71),a)
   const d=t-.4
   for(let i=0;i<20;i++){
     const age=d-i*.08
     if(age>0&&age<v/1000)pose(i*.08,.74*(1-age*1000/v))
   }
   pose(d,1)
 })
 entry('blob-shadow',['落点投影','Blob Shadow'],visual,
 ['脚下的椭圆阴影标出角色正下方的位置。离地越高，影子越小。','An oval shadow marks the ground directly below the character. It shrinks as the character rises.'],
 ['越过怪物时，比较影子和怪物的位置，判断何时安全落地。','Use the shadow to tell when the jumper has cleared the enemy.'],
 ['向下检测地面并绘制椭圆阴影，最大不透明度 $。随跳跃高度缩小，始终贴合地面。','Raycast down to place an oval shadow at up to $ opacity. Shrink it with jump height and keep it on the floor.'],
 ['不透明度','Opacity'],[0,100,5,85,'%',0],(t,v)=>{
   const x=57+90*t,h=arc((t-.5)/2,72)
   ground();foe(192)
   ctx.save();ctx.globalAlpha=v/100;ctx.fillStyle=ink
   ctx.beginPath();ctx.ellipse(x,106,22-h/6,5-h/30,0,0,Math.PI*2);ctx.fill();ctx.restore()
   hero(x,106-h)
 })
 entry('speed-lines',['速度线','Speed Lines'],visual,
 ['向运动反方向掠过的线条能强化速度感。两边角色的实际速度相同。','Streaks moving against the runner suggest speed. The actual speed is identical on both sides.'],
 ['小猫加速穿过树林时，注意画面边缘掠过的白线。','Watch the white streaks at the edges as the cat sprints through the forest.'],
 ['奔跑时在屏幕上方和下方绘制向左移动的速度线，最长 $。留出角色所在的区域，保持移动速度不变。','Draw leftward speed lines along the top and bottom of the screen with a maximum length of $. Leave the runner clear and preserve movement speed.'],
 ['线长','Length'],[0,140,5,95,'px',0],(t,v)=>{
   const scroll=(t+cycle*3)*145
   track(scroll,scroll)
   for(let i=0;i<24;i++){
     const x=384-(t*(310+17*i)+i*137)%530
     box(x,i%2?3+(i*13)%62:112+i%26,v*(.4+.2*(i%4)),1+i%2,'#fffbdac9')
   }
 })
 entry('vignette',['低血量暗角','Low Health Vignette'],visual,
 ['低血量时用红色暗角提醒玩家，保留中央视野。','A red tint at the edges signals low health while keeping the center clear.'],
 ['战士受伤后只剩 15 点生命。看着角色时，余光也能察觉危险。','The fighter drops to 15 HP. The corners signal danger even while you watch the fighter.'],
 ['生命值低于 20% 时，在界面下层绘制红色径向暗角。用 300 毫秒淡入，边角最大不透明度 $，中心透明。','Below 20% health, fade in a red radial vignette behind the HUD over 300 ms. Cap corner opacity at $ and leave the center clear.'],
 ['暗角强度','Opacity'],[0,100,5,85,'%',0],(t,v)=>{
   ground();fighter(192,106,.78,0,"cast");foe(220,106)
   if(t>=1)spark(201,86,t-1,18)
   const tint=ctx.createRadialGradient(192,70,54,192,70,199)
   tint.addColorStop(0,'#b4000000');tint.addColorStop(1,'#b40000')
   ctx.save();ctx.globalAlpha=v/100*clamp((t-1)/.3);box(0,0,384,140,tint);ctx.restore()
   tag(t<1?'HP 100':'HP 15',60,14)
 })
 entry('damage-numbers',['伤害飘字','Damage Numbers'],visual,
 ['在受击目标上方显示本次伤害，数字上浮后淡出。','A number above the target shows damage dealt, then rises and fades.'],
 ['同一击造成 42 点伤害。文字停留太短时，很容易错过数值。','The same strike deals 42 damage. A short display makes the amount easy to miss.'],
 ['命中后在目标头顶显示一次 −42，持续 $，上移 44 像素并在后半段淡出。零时长隐藏数字。','Show −42 once above the target for $. Rise 44 pixels and fade over the second half. Hide the number at zero duration.'],
 ['显示时长','Duration'],[0,1800,50,1200,'ms',0],(t,v)=>{
   strike(t)
   if(t>=1&&t<1+v/1000){
     const p=(t-1)*1000/v
     ctx.save();ctx.globalAlpha=clamp(2-2*p);tag('−42',251,57-44*p,'#b83112');ctx.restore()
   }
 })
 entry('chip-bar',['血条残量','Chip Health Bar'],visual,
 ['血条立即扣减，后方的浅色条稍后追上，显示刚损失的生命值。','The main bar drops instantly. A lighter bar catches up later to show health just lost.'],
 ['怪物的血量从 100 降到 38。金色部分标出这一击的损失。','The monster drops from 100 HP to 38. The gold segment marks the damage.'],
 ['扣除 62 点生命时立刻更新红条。让金色残量条在 $ 内线性追到当前值。零时长同步更新。','Subtract 62 HP immediately from the red bar. Slide the gold bar to the new value linearly over $. Update both together at zero.'],
 ['追赶时长','Catch-up'],[0,1800,50,1300,'ms',0],(t,v)=>{
   strike(t)
   const hp=t<1?100:38
   const tail=t<1?100:v?100-62*clamp((t-1)*1000/v):38
   box(218,24,104,16,ink);box(220,27,tail,10,gold);box(220,27,hp,10,red)
   tag('HP '+hp,270,6)
 })
 entry('offscreen',['屏外指示器','Offscreen Indicator'],visual,
 ['当目标在视野之外时，在屏幕边缘标出它所在的方向。','An edge marker points toward a target outside the view.'],
 ['右侧怪物即将入场。观察箭头何时消失。','An enemy approaches from the right. Watch when the arrow disappears.'],
 ['当怪物完全位于屏幕右侧时，显示长度为 $ 的右箭头，贴近怪物的高度。怪物进入画面立刻隐藏。','While the enemy is entirely offscreen to the right, show a right arrow of length $ at its height. Hide it as soon as the enemy enters.'],
 ['箭头长度','Arrow length'],[0,48,2,32,'px',0],(t,v)=>{
   const x=554-110*t,y=78+16*Math.sin(5*t)
   ground();hero(132,106);foe(x,y)
   if(x>=394&&v){
     const tip=372+4*Math.sin(8*t)
     for(let i=0;i<v;i++){
       const h=i<v*.6?Math.round(i*.75):Math.round(v*.14)
       box(tip-i,y-9-h,1,2*h+1,red)
     }
   }
 })
 entry('occlusion',['遮挡淡化','Occlusion Fading'],visual,
 ['当角色走到前景后方，遮挡物变透明，方便追踪角色。','Foreground objects fade when they cover the player so you can keep tracking movement.'],
 ['小猫钻过石桥桥墩后面，试着一直看清它的脚步。','Follow the cat as it runs behind the stone pier.'],
 ['检测角色与前景桥墩的画面重叠。重叠时将桥墩透明度提高到 $，离开后恢复，不改变碰撞。','Detect overlap between the player and a foreground pier in screen space. Set pier transparency to $ during overlap and restore it on exit. Leave collisions unchanged.'],
 ['透明度','Transparency'],[0,100,5,75,'%',0],(t,v)=>{
   const x=42+100*t
   ground();hero(x,106)
   ctx.save();ctx.globalAlpha=x>120&&x<264?1-v/100:1
   for(let j=0;j<7;j++)for(let i=0;i<4;i++){
     box(132+i*30,23+j*12,29,11,(i+j)%2?'#384156':'#485065')
     box(132+i*30,23+j*12,29,2,'#62677a')
   }
   ctx.restore();box(110,12,164,11,ink);box(110,12,164,3,'#bed650')
 })
 entry('pickup-fly',['拾取飞入','Pickup Fly-to-HUD'],visual,
 ['让拾取物飞向界面中的计数器，连接场景里的动作和数字变化。','A pickup flies to its counter to connect the action in the scene with the change in the HUD.'],
 ['小猫碰到金币时立即获得奖励。观察金币如何飞向左上角。','The cat earns a coin on contact. Follow its flight to the upper left.'],
 ['第 1 秒拾取金币，立即加一。让金币图标用 $ 沿弧线飞向屏幕计数器，抵达后回收。零时长直接移除。','Collect a coin at one second and increment immediately. Fly its icon along an arc to the HUD counter over $, then recycle it. Remove instantly at zero.'],
 ['飞行时长','Flight time'],[0,1800,50,900,'ms',0],(t,v)=>{
   ground();hero(65+95*t,106)
   tag(tr('金币 ','Coins ')+(t<1?8:9),61,15)
   if(t<1||t<1+v/1000){
     const p=t<1?0:(t-1)*1000/v,x=174-113*p,y=95-72*p-arc(p,24)
     disc(x,y,8,ink);disc(x,y,6,gold);box(x-1,y-4,2,8,'#cd821a')
   }
 })
}
