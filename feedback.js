{
 const visual=['视觉反馈','Visual feedback']
 function track(x,camera){
   landscape(camera)
   scrollingGround(camera)
   for(let i=Math.floor(camera/80)-3;i<=Math.floor(camera/80)+3;i++){
     const pole=192+80*i-camera
     pennant(pole,106,i%2?gold:red)
   }
   hero(192+x-camera,106)
 }
 entry('lookahead',['镜头前瞻','Camera Lookahead'],visual,
 ["角色往哪边跑，镜头就提前往那侧偏出一段，把前方的路多留进画面。看对比时可以盯着小猫身前留白的宽度变化。","The camera shifts ahead of the character's movement direction so more of the upcoming path stays visible. Pay attention to how much room opens up in front of the cat."],
 ["做横版跑酷或平台跳关时，玩家需要提前看到障碍。这里看右侧怪物进框的时机，前瞻越远，小猫能提早做好反应。","In side-scrolling runners or platformers, players need early warning before hazards arrive. Notice when the monster enters from the right, since a farther lead gives the cat more time to react."],
 ["让小猫保持匀速向右奔跑，在 0.5 秒内把镜头中心移到角色前方 $ 处，并在同一段路里对比同一敌人刚进画面的时间点。","Have the cat run right at a steady speed and shift the camera center $ ahead of the runner over 0.5 seconds, then compare when the same enemy first enters the frame on the same stretch."],
 ['前瞻距离','Lead'],[0,120,5,80,'px',0],(t,v)=>{
   const x=t*100,c=x+v*clamp(t*2)
   track(x,c)
   foe(542-c)
 })
 entry('deadzone',['镜头死区','Camera Dead Zone'],visual,
 ["画面中间划出一块缓冲范围，角色在里面小步挪动时镜头不动，碰出边界才会跟着移。留意角色走到哪里背景才开始动。","A central buffer lets the character make small moves without shifting the view, and the camera only tracks once they cross its border. Watch how far the cat walks before the background starts sliding."],
 ["平台游戏里玩家常在起跳点反复微调站位，死区能避免画面跟着晃晕。小猫在旗子边来回踱步时，死区越宽背景越稳。","Players often nudge their footing back and forth before a jump, and a dead zone stops the screen from jiggling on every step. Watch the flags as the cat paces, since a wider zone keeps the backdrop steadier."],
 ["把水平死区半宽设为 $，让角色先向右移动 72 像素再向左移动 144 像素，镜头每次只补足刚好把角色留在边界内的距离。","Set the horizontal dead zone half-width to $. Move the character 72 pixels to the right and then 144 pixels to the left, shifting the camera just enough to keep the character inside the zone edge."],
 ['死区半宽','Half-width'],[0,90,5,60,'px',0],(t,v)=>{
   const x=72*Math.sin(t*Math.PI/2)
   track(x,t<1?Math.max(0,x-v):Math.min(Math.max(0,72-v),x+v))
   for(const edge of [192-v,192+v])for(let y=8;y<85;y+=7)box(edge,y,1,4,'white')
 })
 entry('damping',['跟随阻尼','Camera Damping'],visual,
 ["镜头不跟角色死死锁在一起，而是留一点延迟慢慢追上来，让起步和停步更顺滑。重点看小猫停脚后镜头多滑出的那一截。","Instead of locking tightly onto the character, the camera eases in with a gentle lag so starts and stops feel smoother. Look closely at how far the view drifts after the cat halts."],
 ["动作游戏里角色经常急停转向，完全刚性跟随会让背景一顿一顿的。小猫刹住后旗子还会再滑一小段，直到人物回到画面正中。","Action characters stop and turn abruptly, which makes a rigid camera feel jerky. Once the cat brakes here, the flags keep gliding for a moment until the runner settles back in the middle."],
 ["使用时间常数为 $ 的指数阻尼让镜头跟随角色，角色匀速跑满 1.5 秒后立刻停步，按每帧时间间隔计算衰减，阻尼为 0 时直接瞬时跟随。","Smoothly follow the character with exponential camera damping using a time constant of $. Run at constant speed for 1.5 seconds and then stop, deriving decay from frame delta time and snapping to follow instantly when damping is zero."],
 ['时间常数','Time constant'],[0,800,20,500,'ms',0],(t,v)=>{
   const tau=v/1000,u=Math.min(t,1.5)
   const lag=tau?150*tau*(1-Math.exp(-u/tau))*Math.exp((u-t)/tau):0
   track(150*u,150*u-lag)
 })
 entry('afterimage',['残影','Afterimages'],visual,
 ["角色移动时把刚经过的身影留下来再慢慢淡掉，像在空中画出运动轨迹。留意小猫身后排成一串的半透明轮廓。","Translucent snapshots stay behind a moving character and fade out to trace their path through space. Watch the string of ghostly silhouettes trailing behind the cat."],
 ["在动作游戏冲刺或大跳时，残影能让玩家一眼读出速度方向和起落弧度。小猫跨过山谷时，这串影子把跳起的最高点标得很清楚。","During dashes or big leaps in action games, afterimages make direction and arc height easy to read at a glance. As the cat clears the ravine, the fading trail pinpoints the top of the jump."],
 ["在角色跳跃期间每隔 80 毫秒采集一次动作姿态与世界坐标，只保留最近 $，越早的快照越透明，落地后让残影逐个消失。","Capture the character's pose and world position every 80 ms throughout the jump. Retain only the most recent $, fading older snapshots progressively, and let the trail disappear one by one after landing."],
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
 ["在角色正下方的地面投出一块椭圆影子，专门用来提示脚下的准确落点。注意看起跳变高时，地面上的影子会跟着缩小。","A simple oval shadow sits on the ground straight underneath the character to show where they will land. Notice how the shadow shrinks on the floor as the jump climbs higher."],
 ["玩跳跃关卡或做斜视角场景时，角色悬空后很容易看错前后位置。小猫跃过怪物时，对照影子和怪物就能看准什么时候落地安全。","In platformers or angled views, it is easy to misjudge where an airborne character really is. As the cat leaps over the monster, lining up the shadow against the enemy shows when it is safe to touch down."],
 ["从角色位置向下做射线检测找到地面并绘制椭圆阴影，最高不透明度设为 $，随离地高度增加按比例缩小，始终紧贴地面。","Cast a downward ray from the character to locate the ground and draw an oval shadow with opacity capped at $. Scale it smaller as jump height increases and keep it flush on the floor."],
 ['不透明度','Opacity'],[0,100,5,85,'%',0],(t,v)=>{
   const x=57+90*t,h=arc((t-.5)/2,72)
   ground();foe(192)
   ctx.save();ctx.globalAlpha=v/100;ctx.fillStyle=ink
   ctx.beginPath();ctx.ellipse(x,106,22-h/6,5-h/30,0,0,Math.PI*2);ctx.fill();ctx.restore()
   hero(x,106-h)
 })
 entry('speed-lines',['速度线','Speed Lines'],visual,
 ["在画面边缘加上朝反方向急掠的线条，不改移速也能把冲刺感拉起来。对照左右两边会发现，小猫其实跑得一样快。","Fast streaks shooting opposite the direction of motion create a stronger rush without actually moving any faster. Compare both sides and notice the cat is running at the exact same pace."],
 ["动画和赛车游戏常用这招烘托高速冲刺，又不会把操作节奏搞得难以掌控。小猫穿过树林时，上下边缘飞过的白线让画面显得更急。","Anime and racing games rely on this trick to sell high speed without making controls harder to handle. As the cat dashes through the woods, the white streaks flashing along the edges make the sprint feel brisker."],
 ["在角色奔跑过程中沿屏幕顶部和底部绘制向左掠过的速度线，单条最长设为 $，避开角色所在区域，保持原有移动速度不变。","While the character runs, draw leftward streaks along the top and bottom edges of the screen up to $ long. Leave the runner's area unobstructed and keep the actual movement speed unchanged."],
 ['线长','Length'],[0,140,5,95,'px',0],(t,v)=>{
   const scroll=(t+cycle*3)*145
   track(scroll,scroll)
   for(let i=0;i<24;i++){
     const x=384-(t*(310+17*i)+i*137)%530
     splinter(x,i%2?3+(i*13)%62:112+i%26,0,v*(.4+.2*(i%4)),1+i%2,'#fffbdac9')
   }
 })
 entry('vignette',['低血量暗角','Low Health Vignette'],visual,
 ["血量告急时让屏幕四周泛起一圈红晕，既能及时告警又不挡住中间的战局。留意四个角落悄悄浮出来的红色渐变。","When health runs dangerously low, a red glow tints the screen border to warn the player without blocking the action in the middle. Notice the crimson gradient creeping into the four corners."],
 ["激烈对战时玩家常顾不上抬头盯血条，四周变红能靠余光立刻传达危急状态。战士掉到 15 点血后，眼睛不离角色也能感到吃紧。","During intense fights, players rarely have time to glance at a corner health bar, so a tinted border delivers the warning through peripheral vision. Once the fighter drops to 15 HP, you sense the danger without taking your eyes off them."],
 ["当生命值低于 20% 时，在界面图层下方绘制红色径向暗角，用 300 毫秒淡入，边角最大不透明度设为 $，中心保持完全透明。","When health drops below 20%, fade in a red radial vignette beneath the HUD over 300 ms. Cap corner opacity at $ while keeping the center fully transparent."],
 ['暗角强度','Opacity'],[0,100,5,85,'%',0],(t,v)=>{
   ground();fighter(192,106,.78,0,"cast");foe(220,106)
   if(t>=1)spark(201,86,t-1,18)
   const tint=ctx.createRadialGradient(192,70,54,192,70,199)
   tint.addColorStop(0,'#b4000000');tint.addColorStop(1,'#b40000')
   ctx.save();ctx.globalAlpha=v/100*clamp((t-1)/.3);box(0,0,384,140,tint);ctx.restore()
   tag(t<1?'HP 100':'HP 15',60,14)
 })
 entry('damage-numbers',['伤害飘字','Damage Numbers'],visual,
 ["攻击打中后在目标头顶弹出扣血数值，顺着上方飘一段再渐渐淡掉。留意数字停留多久以及最后怎么消失。","A hit pops up the damage value above the target, floating upward before fading away. Watch how long the readout stays legible and how it fades out."],
 ["角色扮演和动作游戏里，玩家可以通过飘字判断这一击的威力。同样是 42 点伤害，停留时间一旦太短，还没看清数字就没了。","In RPGs and action games, floating numbers let players instantly tell how hard an attack landed. Even for the same 42-point hit, hiding the number too soon makes the value vanish before you can read it."],
 ["攻击命中后在目标头顶弹出一次 −42，持续时间为 $，期间向上漂移 44 像素并在后半段时间逐渐淡出，时长为 0 时隐藏数字。","On hit, spawn −42 once above the target for a total duration of $. Drift it upward by 44 pixels and fade it out across the second half of its lifetime, hiding the number entirely when duration is zero."],
 ['显示时长','Duration'],[0,1800,50,1200,'ms',0],(t,v)=>{
   strike(t)
   if(t>=1&&t<1+v/1000){
     const p=(t-1)*1000/v
     ctx.save();ctx.globalAlpha=clamp(2-2*p);tag('−42',251,57-44*p,'#b83112');ctx.restore()
   }
 })
 entry('chip-bar',['血条残量','Chip Health Bar'],visual,
 ["受击时主血条瞬间截短，底下的浅色残条隔一阵才慢慢缩回去，把刚掉的那截血留给眼睛看清。盯着红条后面拖出的金色区块。","When a hit lands, the main bar snaps down immediately while a lighter trailing bar shrinks afterward so you can see how much health just dropped. Watch the gold band left behind the red bar."],
 ["格斗或打首领时，玩家想一眼看出重击削了多少血。这里怪物从 100 掉到 38，金条长度正好标清这一击的伤害。","In fighting games or boss fights, players want to see at a glance how big a chunk a heavy hit took out. Here the monster falls from 100 HP to 38, and the gold strip clearly marks that single hit."],
 ["扣除 62 点生命时马上缩短红色主血条，再让底部的金色残量条在 $ 内线性追齐到当前血量，时长为 0 时两条同步更新。","Subtract 62 HP from the red health bar right away, then linearly slide the gold trailing bar to the new value over $. Update both bars together when duration is zero."],
 ['追赶时长','Catch-up'],[0,1800,50,1300,'ms',0],(t,v)=>{
   strike(t)
   const hp=t<1?100:38
   const tail=t<1?100:v?100-62*clamp((t-1)*1000/v):38
   box(218,24,104,16,ink);box(220,27,tail,10,gold);box(220,27,hp,10,red)
   tag('HP '+hp,270,6)
 })
 entry('offscreen',['屏外指示器','Offscreen Indicator'],visual,
 ["目标还在镜头外面没露脸时，在屏幕边上放一个小标记指明它的来向。留意右侧边缘的箭头在什么瞬间收起来。","While a target is still out of view, a small marker hugs the screen edge to show which way it is coming from. Watch the exact moment the arrow on the right disappears."],
 ["俯视角射击或横版清怪时，视野外突然冲出敌人常让人措手不及。怪物从右边靠近前先亮箭头，它刚踏进画框标记就立刻隐去。","In top-down shooters or side-scrolling brawlers, enemies rushing in from offscreen can catch players off guard. Here the arrow warns of the monster approaching from the right and vanishes the instant it steps into frame."],
 ["当怪物完全处在屏幕右侧视野之外时，在贴近怪物高度的位置显示长度为 $ 的向右箭头，怪物一进入画面就立刻隐藏。","While the enemy remains completely offscreen to the right, display a rightward arrow of length $ aligned with the enemy's height, and hide it the moment the enemy enters the frame."],
 ['箭头长度','Arrow length'],[0,48,2,32,'px',0],(t,v)=>{
   const x=554-110*t,y=78+16*Math.sin(5*t)
   ground();hero(132,106);foe(x,y)
   if(x>=394&&v){
     const tip=372+4*Math.sin(8*t)
     ctx.save();ctx.translate(tip,y-9);ctx.scale(v/32,v/32)
     const arrow=new Path2D('M0 0L-22 -14L-18 -4H-32V4H-18L-22 14Z')
     ctx.lineJoin='round';ctx.lineWidth=2;ctx.strokeStyle='#671c28';ctx.stroke(arrow)
     ctx.fillStyle='#ff6239';ctx.fill(arrow)
     ctx.fillStyle='#ffc476';ctx.fill(new Path2D('M0 0L-22 -14L-17 -4Z'))
     ctx.restore()
   }
 })
 entry('occlusion',['遮挡淡化','Occlusion Fading'],visual,
 ["角色穿到树干或墙体等前景后面时，把挡路的物件变半透明，免得玩家跟丢人物。留意小猫走过桥墩时石柱透出的身影。","When a character passes behind foreground scenery, the blocking object turns translucent so you never lose sight of them. Watch how the cat stays visible through the stone pier."],
 ["多层场景里有柱子和屋檐做前景会更有立体感，但挡死角色就不好操作。小猫钻到桥墩后面，变透的石头让你一直看清脚步。","Layered maps feel deeper with pillars and roofs in front, yet losing sight of your character makes movement clumsy. As the cat slips behind the stone pier, fading the stone lets you track every step."],
 ["检测角色与前景桥墩在画面空间里的重叠，重叠期间把桥墩透明度设为 $，离开后恢复原状，碰撞逻辑保持不变。","Check for screen-space overlap between the character and the foreground pier. Set the pier's transparency to $ while they overlap, restore it once the character exits, and leave collision behavior unchanged."],
 ['透明度','Transparency'],[0,100,5,75,'%',0],(t,v)=>{
   const x=42+100*t
   ground();hero(x,106)
   ctx.save();ctx.globalAlpha=x>120&&x<264?1-v/100:1
   masonry(132,23,120,84)
   ctx.restore();Frames.sprite(ctx,'platform',1,110,10,17,0,0,164)
 })
 entry('pickup-fly',['拾取飞入','Pickup Fly-to-HUD'],visual,
 ["捡到道具后让图标一路飞进角落的计数栏，把场景里的拾取和界面加分连成一体。顺着小猫碰到的金币看向左上角。","Collected items fly straight toward their corner counter, visually tying the pickup in the world to the rising total in the HUD. Follow the coin from the cat all the way to the top left."],
 ["收集类游戏里，光靠角落数字跳一下常让人没留意。小猫碰到金币立刻入账，图标再划弧飞往左上角，视线一下就接上了。","In collection games, a quiet number tick in the corner is easy to miss. Here the cat gets credit the instant it touches the coin, and the flying arc draws your eye straight to the upper-left counter."],
 ["第 1 秒触发金币拾取并立刻让计数加 1，让金币图标在 $ 内沿弧线飞向界面计数器，抵达后回收，时长为 0 时直接移除。","Trigger coin collection at 1 second and increment the counter immediately. Fly the coin icon along an arc to the HUD counter over $ and recycle it on arrival, or remove it immediately when duration is zero."],
 ['飞行时长','Flight time'],[0,1800,50,900,'ms',0],(t,v)=>{
   ground();hero(65+95*t,106)
   tag(tr('金币 ','Coins ')+(t<1?8:9),61,15)
   if(t<1||t<1+v/1000){
     const p=t<1?0:(t-1)*1000/v,x=174-113*p,y=95-72*p-arc(p,24)
     shine(x,y,17,'#ffc94289');Frames.sprite(ctx,'guild',6,x,y,16,.5,.5)
   }
 })
}
