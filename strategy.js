{
 const strategy=['策略与塔防','Strategy & tower defense']
 const navy='#18293e', ice='#7af4ff', fire='#ff663f'
 const pathCache=new Map()
 function shape(d,color,stroke=navy,w=1.4){
  if(!pathCache.has(d))pathCache.set(d,new Path2D(d))
  const p=pathCache.get(d)
  ctx.fillStyle=color;ctx.fill(p)
  if(stroke){ctx.lineWidth=w;ctx.strokeStyle=stroke;ctx.stroke(p)}
 }
 function circle(x,y,r,fill,edge,width=1.4){
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2)
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(edge){ctx.lineWidth=width;ctx.strokeStyle=edge;ctx.stroke()}
 }
 function line(x,y,u,v,color,width){
  ctx.strokeStyle=color;ctx.lineWidth=width
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
 }
 function terrain(){
  ctx.lineJoin='round';ctx.lineCap='round'
  fieldPlate('table',stage.id==='fog-of-war'?0:1,.54)
  box(0,-10,384,160,'#18223547')
 }
 function unit(x,y,ally=false,hit=false,bow=false){
  Frames.shadow(ctx,x,y+8,14,4)
  if(bow){
   ctx.save();ctx.translate(x,y);ctx.scale(-1,1)
   Frames.sprite(ctx,'guild',0,0,9,31);ctx.restore()
  }else Frames.sprite(ctx,'units',ally?0:1,x,y+8,24)
  if(hit)shine(x,y-2,17,'#fff4a3')
 }
 function tower(x,y){
  Frames.shadow(ctx,x,y+11,22,6)
  Frames.sprite(ctx,'units',2,x,y+13,44)
 }
 function field(x,y,r){
  circle(x,y,r,'#226f9455',navy,2)
  ctx.setLineDash([5,3]);circle(x,y,r,null,ice,1.5);ctx.setLineDash([])
 }
 function beam(x,y,u,v){
  line(x,y,u,v,navy,5);line(x,y,u,v,ice,3);line(x,y,u,v,'white',1)
  circle(u,v,4,'white',fire)
 }
 const sentries=[[72,80],[135,65],[198,93],[255,73],[318,85]]
 entry('fog-of-war',['战争迷雾','Fog of War'],strategy,
 ['深蓝色表示未探明，灰暗处保留上次看到的地形。侦察兵离开后，敌人会立刻从地图上消失。','Uncharted land is dark. Dim terrain shows what the scout remembers. Enemies disappear as soon as they leave sight.'],
 ['侦察兵穿过林间小路。拉长地图记忆时间，回头还能认出岸边的树，却无法确认守卫是否还在。','Send a scout down the forest road. A longer memory keeps the riverside trees on the map but tells you nothing about the guards left behind.'],
 ['让侦察兵以每秒 100 px 向右移动，视野半径 48 px。离开视野的地形调暗并保留 $，随后重新遮蔽。敌人只在当前视野内可见。','Move the scout east at 100 px/s with a sight radius of 48 px. Dim explored terrain for $ after it leaves sight, then conceal it. Only reveal enemies inside current sight.'],
 ['地图记忆','Map memory'],[0,3000,100,2200,'ms',0],(t,v)=>{
  terrain()
  const x=42+100*t,old=Math.max(42,x-v/10)
  const trail=new Path2D()
  trail.rect(0,-10,384,160);trail.roundRect(old-48,32,x-old+96,96,48)
  ctx.fillStyle='#10192cde';ctx.fill(trail,'evenodd')
  const fog=new Path2D()
  fog.rect(0,-10,384,160);fog.arc(x,80,48,0,Math.PI*2)
  ctx.fillStyle='#192c4a93';ctx.fill(fog,'evenodd')
  circle(x,80,48,null,ice)
  for(const [u,y] of sentries)if(Math.hypot(u-x,y-80)<=48)unit(u,y)
  unit(x,80,true)
  tag(tr('侦察','Scouting'),67,8)
 })
 entry('vision',['视野半径','Vision Radius'],strategy,
 ['视野决定此刻能看见哪些单位。观察敌兵的中心越过蓝圈时，瞭望塔能否发现它。','Sight determines which units you can see right now. Watch soldiers appear as their centers cross the blue ring.'],
 ['桥头的瞭望塔越早发现来兵，后方就有越多时间调集援军。','A lookout that spots attackers farther up the road gives reinforcements more time to arrive.'],
 ['在开阔地设置半径为 $ 的圆形视野。让五名敌兵从左向右移动，只绘制中心落在圆内的敌兵并显示数量。','Give a lookout $ of radial vision on open ground. Move five enemies east. Draw and count only soldiers whose centers are within the circle.'],
 ['视野半径','Sight radius'],[28,135,1,105,'px',42],(t,v)=>{
  terrain()
  const shadow=new Path2D()
  shadow.rect(0,-10,384,160);shadow.arc(192,58,v,0,Math.PI*2)
  ctx.fillStyle='#12284090';ctx.fill(shadow,'evenodd')
  field(192,58,v);tower(192,58)
  let count=0
  for(let i=0;i<5;i++){
   const x=143*t-i*39,y=80+7*(i%2)
   if(Math.hypot(x-192,y-58)<=v){unit(x,y);count++}
  }
  tag(tr('可见敌兵 ','In sight ')+count,321,9)
 })
 entry('aggro',['仇恨值','Aggro'],strategy,
 ['怪物用仇恨值选择攻击目标。这里数值高的一方会被追击，红线标出怪物锁定的人。','Threat determines who draws enemy attention. The monster chases the higher score, marked with a red line.'],
 ['远程输出打出一次重击，仇恨超过持盾队友的 60 点，怪物便会转头追来。','A heavy shot pushes the ranged fighter past the shield bearer’s 60 threat. The monster turns to chase the shooter.'],
 ['持盾者初始仇恨为 60，射手为 0。第 1 秒给射手增加 $ 仇恨。怪物追击最高者，同分时保留原目标。','Give the defender 60 threat and the shooter zero. At one second add $ threat to the shooter. Chase the largest score and keep the current target on a tie.'],
 ['射手仇恨','Shot threat'],[0,120,5,90,'',35],(t,v)=>{
  terrain()
  const swap=t>=1&&v>60
  const x=swap?175+Math.min(102,(t-1)*68):Math.max(100,235-60*t)
  const aim=swap?300:78
  line(x,80,aim,80,'#8e2337',4);line(x,80,aim,80,fire,2)
  circle(aim,79,17,null,'#b62637',3)
  unit(78,80,true);unit(x,80,false,t>=1&&t<1.12)
  unit(300,80,true,false,true)
  shape('M284 73Q273 81 284 89L280 81Z',gold)
  if(t>=1&&t<1.12)beam(282,81,x,80)
  tag(tr('持盾 ','Tank ')+'60',78,34,swap?navy:'#aa2538')
  tag(tr('射手 ','Ranged ')+(t>=1?v:0),300,34,swap?'#aa2538':navy)
 })
 entry('wave',['敌人波次','Enemy Waves'],strategy,
 ['一波是按计划出场的一组敌人。看第二组何时进入小路，组内间隔始终不变。','A wave is a scheduled group of enemies. Watch when the second group enters the lane while spacing within each group stays fixed.'],
 ['第一波还没走出塔的火力区，第二波已经赶到。缩短两波之间的间隔会压缩修整时间。','The next group arrives while the first is still passing the tower. Shorter intervals leave less time to regroup.'],
 ['生成两波各四名敌兵，组内每 160 ms 出现一名，两波首兵相隔 $。所有单位每秒移动 112 px，给每波领头兵标号。','Spawn two waves of four enemies at 160 ms intervals within each wave. Separate the wave leaders by $. Move all units at 112 px/s and label each leader.'],
 ['波次间隔','Wave interval'],[700,2200,50,950,'ms',1900],(t,v)=>{
  terrain();tower(252,32)
  for(let i=0;i<2;i++){
   const lead=112*(t-i*v/1000)
   for(let n=0;n<4;n++){
    const x=lead-112*.16*n
    if(x>=0)unit(x,81+3*(n%2))
   }
   if(lead>=0)tag(tr('第 '+(i+1)+' 波','Wave '+(i+1)),lead,41,i?'#8a3240':navy)
  }
 })
 entry('tower-range',['防御塔射程','Tower Range'],strategy,
 ['防御塔只能攻击射程内的目标。敌兵中心进入圆圈时开始受击，离开时光束随即切断。','A tower can attack only within its range. The beam switches on when the soldier’s center enters the circle and cuts out on exit.'],
 ['把塔放在路旁时，射程决定它能覆盖多长的路段。把半径调到 30 px，看看光束还能否碰到敌人。','A roadside tower covers a longer stretch of road with more range. Try a radius of 30 px and see whether the beam ever fires.'],
 ['将光束塔放在距直路中心线 35 px 处，射程设为 $。敌兵每秒前进 120 px。中心距离小于或等于射程时持续照射，出界立即停止。','Place a beam tower 35 px from a straight lane with a range of $. Move the enemy at 120 px/s. Fire continuously while its center is within or on the boundary, stopping immediately on exit.'],
 ['攻击半径','Attack radius'],[20,140,5,110,'px',50],(t,v)=>{
  terrain()
  const x=12+120*t,inside=Math.hypot(x-192,35)<=v
  field(192,49,v)
  const span=Math.sqrt(Math.max(0,v*v-35*35))
  if(span)line(192-span,96,192+span,96,ice,3)
  tower(192,49);unit(x,84,false,inside)
  if(inside)beam(192,27,x,84)
  tag(inside?tr('攻击中','Firing'):tr('射程外','Out of range'),320,9,inside?'#a33231':navy)
 })
 entry('splash',['溅射伤害','Splash Damage'],strategy,
 ['炮弹直接击中一名敌人，附近的单位也会受伤。金圈表示爆心周围能被波及的范围。','A direct hit can hurt nearby units too. The gold ring marks how far the blast reaches from the impact point.'],
 ['一枚炮弹落在队伍中间。正中目标损失 60 点生命，圈内其他士兵各损失 30 点。','One shell lands in the middle of a squad. The direct hit deals 60 damage and each nearby soldier takes 30.'],
 ['炮弹在第 1.2 秒命中中央士兵，造成 60 点伤害。对半径 $ 内其余士兵各造成 30 点伤害。所有人初始生命为 100，命中者只结算一次。','Hit the central soldier at 1.2 seconds for 60 damage. Deal 30 damage to every other soldier within $. Start everyone at 100 health and count the primary target only once.'],
 ['溅射半径','Blast radius'],[0,100,5,65,'px',20],(t,v)=>{
  terrain();tower(51,81)
  const p=clamp(t/1.2),age=t-1.2
  const targets=[[0,0],[-34,-7],[36,9],[15,44],[-61,18],[77,-14]]
  circle(227,80,v,'#ffad2755',gold,2)
  let count=0
  for(const [dx,dy] of targets){
   const x=227+dx,y=80+dy
   const damage=age<0?0:dx===0?60:Math.hypot(dx,dy)<=v?30:0
   if(damage)count++
   unit(x,y,false,damage&&age<.18)
   box(x-10,y-19,20,5,navy);box(x-9,y-18,18*(1-damage/100),3,damage?fire:ice)
   if(damage&&age>.2)tag('−'+damage,dy===44?x+31:x,dy===44?y-12:y-39,'#ab3036')
  }
  if(age<0)circle(51+176*p,59+21*p-140*p*(1-p),5,fire,navy)
  else if(age<.3)circle(227,80,v*age/.3,'#fff19977',gold,3)
  tag(tr('命中 ','Hits ')+count,54,10)
 })
}
