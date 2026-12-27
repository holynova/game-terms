{
 const race=['赛车与竞速','Racing'],stealth=['潜行与侦察','Stealth']
 const navy='#161932',cream='#fff6d9',orange='#ff6039',cyan='#44e6ef',lime='#cbec73'
 function shape(d,fill,edge){
  const p=new Path2D(d)
  ctx.fillStyle=fill;ctx.fill(p)
  if(edge){ctx.strokeStyle=edge;ctx.lineWidth=1;ctx.stroke(p)}
 }
 function disk(x,y,r,c){
  ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
 }
 function car(x,y,hue,angle=0,boost=false){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle)
  if(boost){
   shape('M-12 -4L-41 0 -12 4Z',cyan)
   shape('M-12 -3L-32 0 -12 3Z',cream)
  }
  box(-16,-6,33,17,'#00000066')
  for(const i of [-12,7])for(const j of [-10,6])box(i,j,7,4,navy)
  shape('M-16 -8H9L17 -5V5L9 8H-16Z',hue,navy)
  box(-15,-2,31,4,cream)
  shape('M-10 -5H5L9 0 5 5H-10L-7 0Z',navy)
  shape('M3 -4H5L8 0 5 4H3Z','#81bed6')
  box(-5,-4,7,8,hue);box(-17,-9,3,18,navy)
  for(const j of [-6,3])box(13,j,3,3,cream)
  ctx.restore()
 }
 function road(offset=0){
  box(0,0,384,140,'#317859')
  box(0,24,384,92,'#363b50')
  for(let i=-1;i<=20;i++){
   const x=i*24-offset%24
   for(const y of [19,116]){
    box(x,y,24,5,cream);box(x,y,12,5,orange)
    box(x+5,y===19?9:127,11,3,'#62ad65')
   }
   box(x,69,13,2,'#aaaaae')
  }
  box(0,28,384,1,cream);box(0,111,384,1,cream)
 }
 function finish(x){
  for(let i=0;i<16;i++)for(let j=0;j<2;j++)box(x+j*5,30+i*5,5,5,(i+j)%2?cream:navy)
 }
 entry('boost',['氮气加速','Nitro Boost'],race,
 ['消耗氮气可以短时提速。看蓝色尾焰持续多久，再看它熄灭后两辆车的距离。','Nitro adds speed for a short burst. Watch the blue flame and the gap that remains when it goes out.'],
 ['把加速留到出弯后的直道，和匀速行驶的橙车并排起步，看能多跑多远。','Save the boost for the straight after a bend. Start level with the orange car and see how much ground you gain.'],
 ['两车以每秒 80 px 前进。第 0.5 秒给蓝车增加每秒 50 px 的速度，持续 $。结束后恢复原速并保留领先距离。','Move both cars at 80 px/s. At 0.5 s add 50 px/s to blue for $. Resume normal speed afterward and retain the lead.'],
 ['加速时长','Boost time'],[0,1600,100,1200,'ms',300],(t,v)=>{
  road();finish(333)
  const x=32+80*t,d=Math.min(v/1000,Math.max(0,t-.5))
  car(x,49,orange);car(x+50*d,91,cyan,0,t>=.5&&t<.5+v/1000)
  tag('+'+Math.round(d*50)+' px',319,2)
 })
 entry('slipstream',['尾流跟车','Slipstream'],race,
 ['跟在前车后面可以减小风阻。这个竞速模型把收益简化为提速，观察蓝车贴近后何时变道。','Following a car reduces drag. Here a speed bonus models the effect. Watch blue pull out of the wake to pass.'],
 ['最后一圈先跟车，再切到旁边超车。尾流加速越强，追到前车所需的时间越短。','On the last lap, draft behind the leader before changing lanes. A stronger tow shortens the chase.'],
 ['镜头跟随橙车。蓝车落后 130 px，尾流内额外获得 $ 速度。差距缩至 48 px 时开始变道，用半秒完成并保留所得速度至直道末端。','Track the orange leader. Start blue 130 px back with $ extra speed in the wake. At a 48 px gap change lanes over half a second and carry that speed to the end of the straight.'],
 ['尾流提速','Draft speed'],[10,80,5,65,'px/s',20],(t,v)=>{
  road(t*100)
  shape('M211 42L45 33V65L211 56Z','#70edff3d')
  for(let i=0;i<9;i++)box(52+(i*18+145-(t*100)%145)%145,40+i%3*8,10,1,cyan)
  car(225,49,orange)
  const u=clamp((t-82/v)*2)
  car(95+t*v,49+42*u,cyan,arc(u,.35))
  tag(t*v>130?tr('已超车','Passed'):u?tr('变道','Pulling out'):tr('跟车','Drafting'),310,2)
 })
 entry('braking-distance',['制动距离','Braking Distance'],race,
 ['从开始刹车到完全停下，车辆还会滑行一段距离。比较蓝车停下的位置和黑白线。','Braking distance runs from brake application to a full stop. Compare the final position of the car with the checkered line.'],
 ['雨天轮胎抓地力下降，同样的入弯速度下需要更早踩刹车。','Rain reduces tire grip. At the same approach speed you need to brake earlier for the corner.'],
 ['初速每秒 180 px，从车头到达 90 px 处开始以 $ 匀减速。速度到零时锁定位置，在地面标出制动距离。','Begin braking at 180 px/s when the nose reaches x=90. Apply constant deceleration of $. Stop at zero speed and mark the braking distance.'],
 ['减速度','Deceleration'],[80,240,10,180,'px/s²',90],(t,v)=>{
  road();finish(220)
  const u=Math.min(180/v,Math.max(0,t-.3)),d=u*180-v*u*u/2
  for(const y of [84,98])box(74,y,d,3,navy)
  box(90,28,2,84,orange);box(90,49,d,3,lime)
  car(73+d+Math.min(0,t-.3)*180,91,cyan)
  tag(Math.round(d)+' px',125+d*.45,27)
 })
 entry('rubber-band',['追赶机制','Rubber Banding'],race,
 ['落后越多，系统给的速度补偿越大。蓝车逐渐追近时，观察差距缩小的速度。','A trailing racer gets more assistance when farther behind. Watch the rate of catch-up fall as the gap closes.'],
 ['派对赛车里，新手一次失误就落后半圈。适量补偿能让他们重新加入比赛。','In a party racer, a missed turn can leave a beginner far behind. A catch-up assist gives them a chance to rejoin the pack.'],
 ['两车基础速度相同，初始间距 230 px。蓝车每秒额外前进当前间距乘以 $，连续更新，用跟随镜头显示间距。','Give both cars equal base speed and a 230 px gap. Continuously add $ of the current gap per second to blue’s speed. Follow the leader and display separation.'],
 ['追赶系数','Assist'],[0,100,5,85,'%',0],(t,v)=>{
  road(t*110)
  const gap=230*Math.exp(-v*t/100)
  car(300,49,orange);car(300-gap,92,cyan)
  box(300-gap,69,gap,3,lime);tag(Math.round(gap)+' px',300-gap/2,5)
 })
 entry('apex',['弯心','Corner Apex'],race,
 ['赛车过弯时最靠近弯道内沿的位置叫弯心。移动黄色标记，比较早切弯和晚切弯的出弯路线。','The apex is where a car comes closest to the inside edge. Move the yellow marker and compare early and late lines.'],
 ['弯后紧接长直道时，车手可试用较晚的弯心，让车头在出弯时更早对准直道。','A late apex can help point the nose down a long straight sooner on corner exit.'],
 ['俯视绘制向上拱起的弯道。进出弯走外侧，在全程 $ 处贴近内沿。绘制平滑路线和弯心标记，车头沿切线转向。','Draw a top-down bend that arcs upward. Start and end wide, brushing the inner edge at $ along the horizontal span. Mark the apex and orient the car to the path tangent.'],
 ['切弯位置','Apex position'],[30,70,5,65,'%',35],(t,v)=>{
  box(0,0,384,140,'#367e57')
  const a=v/100
  function height(p){
   const q=p<a?(a-p)/a:(p-a)/(1-a)
   return 88-54*Math.sin(Math.PI*p)+24*Math.cos(Math.PI*q)
  }
  function line(y,color,width){
   ctx.beginPath()
   for(let i=0;i<=100;i++)ctx.lineTo(384*i/100,y(i/100))
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
  }
  const middle=p=>88-54*Math.sin(Math.PI*p)
  line(middle,cream,75);line(middle,'#383c50',69)
  line(height,cyan,2)
  disk(a*384,height(a),6,gold)
  const u=.05+.9*t/3
  car(u*384,height(u),orange,Math.atan2(height(u+.001)-height(u-.001),.768))
 })
 function depot(){
  box(0,0,384,140,'#1b2a40')
  for(let i=0;i<16;i++)for(let j=0;j<6;j++)box(24*i,24*j,23,23,(i+j)%3?'#2a3c51':'#2c4056')
  for(const x of [4,335])for(const y of [4,106]){
   box(x+4,y+4,43,30,navy);box(x,y,43,30,'#516372')
   for(let i=0;i<5;i++)box(x+4+8*i,y+3,4,23,'#37475d')
   box(x+4,y+2,11,2,gold)
  }
  for(let x=62;x<333;x+=26)for(const y of [8,131])box(x,y,12,2,'#738597')
 }
 function agent(x,y,angle,guard=false){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle)
  disk(0,2,11,navy);disk(0,0,10,guard?orange:cyan)
  shape('M-7 -4L1 -8 7 -4V4L1 8 -7 4Z',navy)
  box(3,-4,2,8,cream)
  shape('M12 -3L17 0 12 3Z',cream)
  ctx.restore()
 }
 function cone(x,y,angle,width,r,seen=false){
  ctx.beginPath();ctx.moveTo(x,y);ctx.arc(x,y,r,angle-width/2,angle+width/2);ctx.closePath()
  ctx.fillStyle=seen?'#ff4f374d':'#ffdc693d';ctx.fill()
  ctx.strokeStyle=seen?orange:gold;ctx.lineWidth=1.3;ctx.stroke()
  agent(x,y,angle,true)
 }
 function status(seen){
  tag(seen?tr('发现','Spotted'):tr('隐蔽','Hidden'),304,17,seen?'#ad3025':'#116457')
 }
 entry('vision-cone',['视野锥','Vision Cone'],stealth,
 ['守卫只能看见面朝方向的一片扇形区域。蓝色角色横穿扇区时，观察警报何时亮起。','A guard watches a fan-shaped area ahead. Follow the blue intruder across the cone and note when the alarm trips.'],
 ['从岗哨侧面经过时，较宽的视角会让你更早暴露。','A guard with wider peripheral vision spots you sooner as you cross the checkpoint.'],
 ['守卫朝右，视野长 145 px，完整张角为 $。角色在右侧 80 px 处纵向穿行。中心同时满足距离与夹角限制时报警。','Give an east-facing guard a 145 px sight cone with a total angle of $. Move the player vertically 80 px to the east. Check both distance and angle at the player center.'],
 ['视野角度','View angle'],[10,90,5,60,'°',20],(t,v)=>{
  depot()
  const y=12+t*39,a=v*Math.PI/180,seen=Math.abs(Math.atan2(y-70,80))<=a/2
  cone(93,70,0,a,145,seen);agent(173,y,Math.PI/2);status(seen)
 })
 entry('noise-radius',['噪声半径','Noise Radius'],stealth,
 ['脚步声能传多远，决定背对你的守卫能否察觉。观察蓝色声波扫过几人。','Footstep noise can alert guards facing away. Count how many guards the blue pulse reaches.'],
 ['蹲行能绕过最近的岗哨，奔跑却可能惊动走廊另一端的守卫。','Crouching can keep you quiet enough to pass the nearest post. Sprinting may alert the far end of the hall.'],
 ['第 0.3 秒发出脚步声，声波以每秒 120 px 扩散到 $。按中心距离依次点亮听到脚步的守卫，显示人数。','Emit a footstep at 0.3 s. Expand a sound ring at 120 px/s up to $. Highlight guards by center distance as the ring reaches them and show the count.'],
 ['传播半径','Audible radius'],[30,250,10,200,'px',70],(t,v)=>{
  depot()
  const r=Math.min(v,Math.max(0,t-.3)*120)
  disk(70,70,r,'#42eeff24')
  ctx.strokeStyle=cyan;ctx.lineWidth=2;ctx.stroke()
  agent(70,70,0)
  let n=0
  for(const [x,y] of [[130,46],[194,100],[255,63],[312,91]]){
   if(Math.hypot(x-70,y-70)<=r){n++;disk(x,y,15,gold)}
   agent(x,y,0,true)
  }
  tag(tr('听见 ','Heard  ')+n+'/4',280,13)
 })
 entry('detection',['警觉累积','Detection Meter'],stealth,
 ['被看见后，警觉条会逐渐填满。离开视野前没填满，就能躲过这次警报。','Suspicion builds while you are visible. Slip out of sight before the meter fills to avoid an alarm.'],
 ['穿过灯光只要一秒。守卫确认目标需要两秒时，你有机会从他眼前溜走。','Crossing the light takes one second. A guard who needs two seconds to confirm a target may let you slip through.'],
 ['角色在第 1 到第 2 秒暴露，连续暴露 $ 填满警觉条。满条后锁定警报，提前离开则立即清零。','Expose the player from 1 to 2 seconds. Require $ of uninterrupted visibility to fill suspicion. Latch the alarm at full charge and reset on early exit.'],
 ['确认耗时','Detection time'],[200,2000,100,700,'ms',1400],(t,v)=>{
  depot()
  const full=v<=1000&&t>=1+v/1000,p=full?1:t>2?0:clamp((t-1)*1000/v)
  cone(90,70,0,2*Math.atan(20/90),150,full)
  agent(180,10+40*t,Math.PI/2)
  box(250,61,110,15,navy);box(252,63,106*p,11,full?orange:gold)
  tag(Math.round(p*100)+'%',305,39);status(full)
 })
 entry('patrol',['巡逻周期','Patrol Cycle'],stealth,
 ['巡逻者走完一圈回到起点所需的时间称为巡逻周期。看守卫多久会再次经过门口。','The patrol cycle is the time needed to return to the starting point. Watch how often the guard passes the doorway.'],
 ['潜入仓库前先观察一整圈，趁守卫转身离开时通过门口。','Watch a full lap outside a warehouse and enter when the guard turns away.'],
 ['守卫沿矩形四边匀速顺时针巡逻，每圈 $。从左上角出发，视线随行进方向转动，显示完成圈数。','Patrol a rectangle clockwise at constant speed with a lap time of $. Start at the upper left, face the travel direction and count completed laps.'],
 ['单圈用时','Lap time'],[1000,3000,100,1600,'ms',2800],(t,v)=>{
  depot()
  const laps=t*1000/v,s=laps%1*560
  ctx.strokeStyle=cream;ctx.setLineDash([5,4]);ctx.strokeRect(92,30,200,80);ctx.setLineDash([])
  box(162,48,60,44,navy);box(180,48,24,4,cyan)
  const x=s<200?92+s:s<280?292:s<480?572-s:92
  const y=s<200?30:s<280?s-170:s<480?110:590-s
  cone(x,y,s<200?0:s<280?Math.PI/2:s<480?Math.PI:-Math.PI/2,.74,63)
  tag(tr('圈数 ','Laps ')+Math.floor(laps),192,62)
 })
 entry('last-known',['最后已知位置','Last Known Position'],stealth,
 ['目标消失后，守卫会记住最后一次看见它的地点。黄色标记停在原处，蓝色角色仍能移动。','After losing sight, a guard remembers where the target was last seen. The gold marker stays put as blue moves on.'],
 ['拐进走廊后，守卫赶到拐角搜查。记忆时间太短，他会在抵达前放弃。','After you turn a corner, the guard checks that corner. A short memory makes the guard give up before arrival.'],
 ['第 1 秒角色转入遮挡区。冻结最后可见坐标并保留 $。守卫每秒追近 96 px，到点停下，记忆失效后停止追踪。','Break sight at one second. Store the last visible position for $. Move the guard toward it at 96 px/s until arrival or expiry.'],
 ['记忆时间','Memory time'],[200,2000,100,1700,'ms',600],(t,v)=>{
  depot()
  box(111,60,82,80,navy);box(111,60,82,4,'#8197a7')
  const age=Math.max(0,t-1),valid=age<v/1000
  const x=t<1?135+70*t:205,y=54+age*36
  const g=Math.min(187,58+96*Math.min(age,v/1000))
  if(valid){
   box(g,53,x-g,2,gold)
   disk(x,54,7,gold);disk(x,54,4,navy)
  }
  agent(g,54,0,true);agent(x,y,t<1?0:Math.PI/2)
  tag(t<1?tr('可见','In sight'):valid?tr('搜查','Search'):tr('放弃','Lost'),290,76)
 })
}
