{
 const feedback=['交互反馈','Interaction']
 const range=[0,500,10,220,'ms',0]
 function outline(x,y,w,h,color){
  ctx.fillStyle=color;ctx.globalAlpha=.28;ctx.fillRect(x,y,w,h)
  ctx.globalAlpha=1;ctx.strokeStyle=color;ctx.strokeRect(x,y,w,h)
 }
 entry('response',['输入响应','Input Response'],move,
 ['按下右键到角色开始移动之间隔了多久？红线代表按下的位置，两版的跑速相同。','Watch the gap between pressing right and starting to move. Both characters run at the same speed.'],
 ['感觉走路不跟手，先看角色有没有马上动起来，再调整提速过程。','Look for first movement before adjusting acceleration.'],
 ['把按下右键到开始移动的间隔设为 $，保持最高速度不变。标出按键和第一帧位移的时间。','Start moving $ after pressing right. Keep top speed fixed. Log the press and first displacement.'],['响应延迟','Latency'],range,(t,v)=>{
  ground();const d=t-.5-v/1000
  box(80,65,1,41,red);hero(80+Math.max(0,d)*92,106)
  tag(t<.5?tr('准备','Ready'):d<0?tr('已按下','Pressed'):tr('移动','Moving'),85,25)
 })
 for(const fall of [false,true]){
  entry(fall?'gravity':'jump-arc',fall?['下落重力','Fall Gravity']:['跳跃弧线','Jump Arc'],move,
   fall?['顶点之后才改变重力。上升相同，下落越快，向前飞的距离越短。','Only gravity after the apex changes. A quicker fall reduces range.']:['保持跳高和下落时间不变，只调整从起跳到最高点的时间。','Change the time to the apex while preserving height and fall duration.'],
   fall?['落地拖沓时，先试提高下落重力。别忘了重测最宽的缺口。','Increase fall gravity for a snappier landing. Retest your widest gap.']:['想要更干脆的起跳，可以缩短上升时间，观察头顶离平台还有多远。','Shorten the ascent for a snappy takeoff and check overhead clearance.'],
   fall?['跳到顶点后重力调整为上升重力的 $，不改变起跳速度。标出落地点。','At the apex set gravity to $ the ascent gravity. Preserve launch velocity. Mark the landing.']:['用 $ 到达 60 px 高度，再用 500 ms 落地。保持水平速度 90 px/s，绘制轨迹。','Reach a height of 60 px in $, return over 500 ms. Keep horizontal speed at 90 px/s. Draw the arc.'],
   fall?['重力倍率','Gravity']:['到顶用时','Rise time'],fall?[.5,4,.1,2.5,'×',1]:[200,950,10,380,'ms',760],(t,v)=>{
    const up=fall?.68:v/1000,down=fall?up/Math.sqrt(v):.5
    const y=s=>106-60*(1-((s-up)/(s<up?up:down))**2)
    ground()
    for(let s=0;s<=up+down;s+=.04)trailPoint(92+s*90,y(s))
    box(92+(up+down)*90,105,4,5,red)
    hero(65+t*90,y(Math.min(up+down,Math.max(0,t-.3))))
   })
 }
 entry('hurtbox',['受击判定框','Hurtbox'],combat,
 ['蓝框是目标能被打中的部分。保持枪的长度不变，试试缩窄蓝框。','The blue area is vulnerable. Narrow it while keeping the spear length fixed.'],
 ['披风擦过枪尖时不必受伤。让受击框只覆盖身体。','A grazing cape need not register damage. Protect the silhouette of the body.'],
 ['以目标中心为锚，将蓝色受击框宽度设为 $。仅当它与生效中的红色攻击框相交时结算一次伤害。','Center a $ hurtbox on the target. Deal damage once on overlap with the active attack box.'],
 ['受击宽度','Width'],[12,94,2,32,'px',80],(t,v)=>{
  ground();const d=t-1,hit=v>=52
  monster(202,106,1,d,hit?d:-1);fighter(145,106,1,attackPhase(d,.8,.7,.5),'spear')
  outline(234-v/2,58,v,48,'#41edff')
  if(d>=0&&d<.5)outline(145,67,63,20,'#ff5227')
  if(d>=0)tag(hit?tr('命中','Hit'):tr('擦过','Miss'),229,17)
 })
 entry('collider',['身体碰撞体','Body Collider'],move,
 ['身体碰撞体决定角色在哪里被墙挡住。观察脚下的蓝框与墙之间有没有空隙。','The body collider determines where a wall stops movement. Watch its right edge.'],
 ['贴墙时角色还隔了一个身位，可能是碰撞体太宽。','An oversized collider can leave a gap between a wall and the sprite.'],
 ['把角色身体碰撞宽度改为 $，从脚底中心向两侧展开。靠墙时阻止穿透，不修改受击范围。','Set a $ body width centered at the feet. Stop at walls without changing the hurtbox.'],['身体宽度','Body width'],[8,54,2,16,'px',42],(t,v)=>{
  ground();masonry(210,45,36,61)
  const x=Math.min(210-v/2,60+112*t);kitten(ctx,x,106,x>=210-v/2?-1:Math.floor(t*12)%4,20);outline(x-v/2,86,v,20,'#18dcff')
 })
 entry('telegraph',['攻击预警','Attack Telegraph'],combat,
 ['攻击前先亮出危险区域。两边都是 1.5 秒落下，区别是能提前多久看到危险。','Reveal the danger zone before impact. Both strikes land at 1.5 seconds.'],
 ['第一次见到敌人的玩家需要时间判断，应该跳开还是留在原地。','First-time players need time to choose whether to move.'],
 ['落雷前 $ 标出命中范围。预警阶段没有伤害，落雷时按相同位置结算一次。','Mark the strike zone $ before impact. Only deal damage at impact inside the marked area.'],['预警时长','Warning'],[0,1300,50,900,'ms',150],(t,v)=>{
  ground();hero(195,106)
  if(t>=1.5-v/1000&&t<1.5){box(160,102,70,5,red);tag('!',195,35,red)}
  if(t>=1.5&&t<1.7){
   const glow=ctx.createLinearGradient(160,0,230,0)
   for(const [p,c] of [[0,'#ff580077'],[.2,'#ffad2ddd'],[.5,'#fffab2'],[.8,'#ffad2ddd'],[1,'#ff580077']])glow.addColorStop(p,c)
   box(160,-10,70,116,glow)
  }
  spark(195,100,t-1.5,38)
 })
 entry('cancel',['动作取消窗口','Cancel Window'],fight,
 ['收招还没结束时按闪避。允许取消的最后一段时间越长，就能越早脱身。','Dodge during recovery. A longer cancel window lets you break out earlier.'],
 ['攻击后总像被锁住，试着给收招末段留一点闪避机会。','Allow late recovery to be interrupted when attacks feel too restrictive.'],
 ['攻击在 2 秒收招完成。允许最后 $ 用闪避中断。测试第 1.7 秒的输入，禁止重复伤害。','Recovery ends at 2 s. Let dodge interrupt the last $. Test input at 1.7 s and disallow duplicate damage.'],['取消窗口','Window'],range,(t,v)=>{
  const ok=v>=300
  ctx.save();if(ok)ctx.translate(-85*clamp((t-1.7)*4),0)
  ground();fighter(160,106,1,ok&&t>=1.7?3:attackPhase(t-1,.8,.92,.08));ctx.restore()
  box(92,118,200,5,ink);box(292-v/5,118,v/5,5,gold);box(231,115,2,11,red)
  tag(t<1.7?tr('准备闪避','Dodge at 1.7 s'):ok?tr('已闪避','Dodged'):tr('不能中断','Locked'),255,24)
 })
 entry('flash',['受击闪白','Hit Flash'],fight,
 ['命中时目标短暂变亮。对比持续时间，打开命中音效听听接触点。','The target lights up on impact. Compare durations and enable the impact sound.'],
 ['想让小怪被击中时更容易辨认，可以短暂闪白，同时保持动作可见。','A short flash can clarify a hit while preserving the animation.'],
 ['命中时让目标材质变白 $ 并播放一次短促撞击声，之后恢复原色。避免连续频闪。','Flash the target white for $ on hit with one brief impact sound. Restore the original material and avoid rapid flickering.'],['闪白时长','Duration'],[0,350,10,140,'ms',0],(t,v)=>{
  ground();fighter(138,106,1,attackPhase(t-1,.8,.7,.08))
  ctx.save();if(t>=1&&t<1+v/1000)ctx.filter='brightness(0) invert(1)'
  monster(202,106,1,t-1,t-1);ctx.restore()
 })
 for(const fail of [false,true])entry(fail?'rejection':'preview',fail?['失败反馈','Failure Feedback']:['操作预览','Action Preview'],feedback,
  fail?['法力不足时，原地告诉玩家还差多少。观察提示消失得是否太快。','Show the mana shortfall where the action failed. Check how long the message stays.']:['出牌前预览将扣除的生命。松手才真正扣血，移走可以反悔。','Preview damage before playing a card. Apply it only on release.'],
  fail?['玩家只有两点法力。试着打出三费牌，检查手牌和法力有没有误扣。','Try a three-cost card with two mana. Check that both card and mana remain.']:['用浅色标出将减少的血量，避免玩家把预计伤害当成已经结算。','Use a ghost segment to distinguish expected damage from actual damage.'],
  fail?['法力不足时在卡牌旁显示缺少的点数，持续 $。卡牌归位，资源不变。','Show missing mana beside the card for $. Return it without spending resources.']:['松手前 $ 显示目标预计损失的 30 点生命。取消时还原，松手时只扣一次。','Preview 30 damage for $ before release. Undo on cancel and apply once on release.'],
  fail?['提示时长','Notice']:['预览时长','Preview'],[0,1400,50,1100,'ms',0],(t,v)=>{
   Frames.sprite(ctx,'table',3,0,-10,160,0,0,384);const d=t-1.6
   const u=clamp(t-.5)*(fail?1-clamp(d*4):1)
   if(fail||d<0)window.dealCard(61+130*u,95-34*u,0,1,-.14*(1-u),3)
   tag(fail?'◆ 2':'◆ '+(d<0?3:0),61,13)
   monster(260,110,1,d,fail?-1:d);box(240,30,120,8,'#111')
   box(240,30,!fail&&d>=0?84:120,8,'#b9f372')
   if(!fail&&d>=-v/1000&&d<0){box(324,30,36,8,'#ffd47a');tag('−30',335,8)}
   if(fail&&d>=0&&d<v/1000)tag(tr('还差 1 点法力','Need 1 more mana'),152,37,red)
  })
 entry('retry',['重试和检查点','Checkpoints'],move,
 ['掉进坑后，从最近的安全位置恢复。调节等待时间，看看多久可以再练一次。','After a fall, resume from a safe spot. Adjust the time until the next attempt.'],
 ['反复练同一个跳跃时，缩短等待可以让人记住上次是哪里出了错。','A quick retry keeps the previous mistake fresh.'],
 ['掉坑后等待 $，将角色放回安全旗帜处。清空旧输入，避免复活时自动起跳。','After falling, wait $, respawn at the flag and clear stale jump inputs.'],['重试等待','Retry delay'],[0,1500,50,250,'ms',1250],(t,v)=>{
  ground(0,160);ground(240,144);pennant(77,106,red)
  if(t<1.2)hero(80+100*t,106+350*Math.max(0,t-.8)**2)
  else if(t>=1.2+v/1000)hero(80,106)
  else tag(tr('等待重试','Retrying'),192,56)
 })
}
