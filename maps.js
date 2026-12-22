{
const maps=['地图与关卡','Map design']
const aqua='#42f1ec',coral='#ff704b',sand='#dec795',pine='#275854',dark='#172b38'
const circle=(x,y,r,color,stroke=0,start=0,end=Math.PI*2)=>{
 ctx.beginPath();ctx.arc(x,y,r,start,end)
 if(stroke){ctx.strokeStyle=color;ctx.lineWidth=stroke;ctx.stroke()}
 else {ctx.fillStyle=color;ctx.fill()}
}
const line=(points,color,width,dash=[])=>{
 ctx.beginPath()
 for(const [x,y] of points)ctx.lineTo(x,y)
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])
}
const road=(points,w=32)=>{
 line(points,'#977d5b',w+4);line(points,sand,w)
 line(points,'#f5e4b9',w-6)
}
const block=(x,y,w,h)=>{
 box(x+4,y+5,w,h,'#152c3966')
 box(x-1,y-1,w+2,h+2,dark)
 box(x,y,w,h,'#535969')
 box(x,y,w,h-4,'#9aa3a2')
 box(x,y,w,2,'#dce0c8')
 box(x+2,y+3,w-4,h-9,'#737d82')
 for(let i=x+6;i<x+w-3;i+=12)box(i,y+4,2,h-11,'#8d9999')
 for(const a of [x,x+w-5])box(a,y+h-6,5,2,'#ffc653')
}
const field=()=>{
 box(0,0,384,140,'#7ba06c')
 for(let i=0;i<220;i++){
  const x=i*137%384,y=(i*i*17+i)%143
  box(x,y,2+i%7,2,i%3?'#6d9464':'#9ebb76')
 }
 for(const [x,y] of [[-9,13],[62,129],[43,8],[279,2],[345,131],[376,17],[116,8],[228,134]]){
  for(let i=0;i<6;i++){
   const a=x+(i*17)%42,b=y+(i*11)%21-9,r=7+i%4
   circle(a+3,b+4,r+1,'#26473c77');circle(a,b,r,pine)
   circle(a,b-2,r-2,'#40825f');circle(a-2,b-4,r*.5,'#6eb25b')
   box(a-4,b-6,4,2,'#b5ce65')
  }
 }
}
const unit=(x,y,color=aqua,angle=0)=>{
 ctx.save();ctx.translate(x,y);ctx.rotate(angle)
 circle(0,2,9,'#1f334844');circle(0,0,8,dark);circle(0,0,6,color)
 box(3,-2,10,4,dark);box(5,-1,7,1,'#dce8df')
 circle(-1,0,4,dark);circle(-2,-1,2.6,'#f8f0d7')
 ctx.restore()
}
const route=points=>{
 line(points,dark,4)
 line(points,aqua,2,[6,3])
}
const flag=(x,y,color)=>{
 circle(x,y,10,dark);circle(x,y,8,color,2)
 box(x-2,y-6,1,12,'white');box(x-1,y-6,6,5,color)
}
const status=(message,ok)=>tag(message,316,8,ok?'#116c64':'#983c2e')

entry('chokepoint',['瓶颈点','Choke Point'],maps,
 ['多条行进路线挤进同一个窄口，就形成了瓶颈。数数同一排能穿过几名队员。','A choke point funnels several paths through one narrow opening. Count how many units can pass side by side.'],
 ['守桥时，只容一人通过的桥头让增援排起长队。拓宽桥面，后排就能更快过河。','A single-file bridge leaves reinforcements waiting on the bank. A wider crossing lets them arrive together.'],
 ['在河上架桥，桥宽容纳 $ 名队员并行。让六人依次分排，每排间隔 0.4 秒出发，以相同速度过桥，统计过桥人数。','Build a bridge with $ lanes. Queue six units in rows, release a row every 0.4 seconds at equal speed and count arrivals on the far bank.'],
 ['并行人数','Lanes'],[1,4,1,3,'',1],(t,v)=>{
 field()
 road([[0,70],[384,70]],94)
 box(146,0,92,140,'#407677');box(150,0,84,140,'#489bad')
 for(let i=0;i<40;i++)box(153+i*43%70,(i*31+t*24)%140,7,1,'#89dad6')
 const top=70-10*v
 box(138,top-4,108,20*v+8,dark)
 for(let i=0;i<13;i++)box(140+i*8,top,7,20*v,i%2?'#bd8050':'#d49a61')
 for(const y of [top-4,140-top])box(140,y,104,4,'#f4c667')
 let passed=0
 for(let i=0;i<6;i++){
  const row=Math.floor(i/v),dt=t-.4*row
  const x=dt<0?Math.max(10,110+dt*50):Math.min(364-row*22,110+dt*180)
  if(x>=246)passed++
  unit(x,top+10+20*(i%v))
 }
 tag(tr('已过桥 ','Across ')+passed+'/6',314,6)
})

entry('sightline',['视线','Sightline'],maps,
 ['两点之间连一条直线，途中有高墙遮挡就看不到对方。观察敌人沿街移动时，连线何时变亮。','A sightline connects two positions without hitting an obstruction. Watch the line light up when the patrol clears the wall.'],
 ['对街的守卫在巡逻。墙体伸得越远，你能看清守卫的时间就越短。','A guard patrols the far street. Extending the wall shortens the time the guard is visible.'],
 ['观察者站在左侧，目标沿右侧街道往返。用高度为 $ 的俯视矩形表示从北向南延伸的墙，射线碰墙时截断并标记遮挡。','Place an observer on the left and a patrol on the right. Extend a wall $ south from the north edge of the plan. Clip the sightline at the wall and mark blocked states.'],
 ['墙体长度','Wall length'],[32,104,4,80,'px',44],(t,v)=>{
 field();road([[0,70],[384,70]],35);road([[302,0],[302,140]],44)
 block(90,8,48,28);block(88,103,52,29);block(230,106,30,35)
 const y=72-56*Math.cos(t*Math.PI*2/3),slope=(y-70)/244
 const x=slope>0?176:208,blocked=70+(x-58)*slope<=v
 const end=blocked?(70+slope*118<=v?176:58+(v-70)/slope):302
 line([[58,70],[end,70+slope*(end-58)]],dark,4)
 line([[58,70],[end,70+slope*(end-58)]],blocked?coral:aqua,2)
 block(176,0,32,v)
 unit(58,70,aqua,Math.atan(slope));unit(302,y,coral,Math.PI)
 tag(blocked?tr('被挡住','Blocked'):tr('可见','Visible'),55,10,blocked?'#983c2e':'#116c64')
})

entry('flank',['绕侧','Flanking'],maps,
 ['避开正面防线，从侧翼或背后接近对手。看蓝队沿上路绕到守卫背后要走多远。','Flanking approaches from a side or behind the defense. Follow the upper route to the back of the guard.'],
 ['守卫盯着中路，队友想从后方夹击。绕路越深，正面队员就要多等一会儿。','A guard watches the middle lane. The deeper the detour, the longer teammates must wait before attacking together.'],
 ['守卫朝左警戒。蓝队从中路向北绕行 $，再向东走 220 px 后折返到守卫背后。按 140 px/s 匀速移动，标出路线和抵达时间。','Face the guard west. Move the flanker north by $, east by 220 px, then south behind the guard. Keep speed at 140 px/s and show the path and arrival time.'],
 ['绕行深度','Detour depth'],[42,84,6,78,'px',42],(t,v)=>{
 field()
 const path=[[68,102],[68,102-v],[288,102-v],[288,102]]
 road(path,24);road([[0,102],[384,102]],34)
 block(94,72,166,11);block(307,43,39,34)
 ctx.fillStyle='#d9402670';ctx.beginPath();ctx.moveTo(230,102);ctx.lineTo(0,82);ctx.lineTo(0,122);ctx.fill()
 route(path)
 const d=t*140,total=220+2*v
 unit(230,102,coral,Math.PI);unit(31,102)
 unit(68+220*clamp((d-v)/220),102-Math.max(0,Math.min(d,v,total-d)),aqua,d<v?-Math.PI/2:d<v+220?0:d<total?Math.PI/2:Math.PI)
 tag(tr('抵达 ','Arrival ')+(total/140).toFixed(2)+' s',321,115)
})

entry('cover',['掩体','Cover'],maps,
 ['掩体能拦截来袭的弹道。观察蓝队移动到沙袋后，红队的射击是否还能打中。','Cover stops incoming fire. Watch which shots reach the blue unit as it moves behind the barrier.'],
 ['抢救队友时，一排短沙袋只能护住中间的位置。延长沙袋，两侧也能得到保护。','During a revive, a short barricade protects only the middle of the lane. Extend it to shield both edges.'],
 ['目标在横向掩体后左右移动，掩体宽 $。每 0.3 秒从下方固定位置向目标发射即时射线，显示首次碰撞点和被拦次数。','Move the target behind a horizontal barrier $ wide. Fire an instant ray from a fixed point below every 0.3 seconds. Show the first collision and count blocked shots.'],
 ['掩体宽度','Cover width'],[24,156,12,108,'px',36],(t,v)=>{
 field();road([[0,31],[384,31]],36);road([[192,60],[192,140]],46)
 block(28,78,62,24);block(289,84,46,38);block(192-v/2,64,v,12)
 const patrol=s=>192-128*Math.cos(s*Math.PI*2/3)
 let stops=0
 const n=Math.floor(t/.3)
 for(let i=0;i<=n;i++){
  const dx=patrol(.3*i)-192,edge=dx*(119-76)/(119-31)
  const stopped=Math.abs(edge)<=v/2
  if(stopped)stops++
  if(i===n&&t-.3*i<.17){
   const x=192+(stopped?edge:dx),y=stopped?76:31
   line([[192,119],[x,y]],coral,3);circle(x,y,5,'#fff7a2')
  }
 }
 unit(192,119,coral,-Math.PI/2);unit(patrol(t),31,aqua,Math.PI/2)
 tag(tr('拦下 ','Blocked ')+stops+'/'+(n+1),320,62)
})

entry('high-ground',['高地','High Ground'],maps,
 ['高地能改变单位的视野或攻击范围。这里给高处的守卫额外射程，看巡逻队什么时候进入射程圈。','Elevation can affect vision or attack range. Here the hilltop guard gets extra reach. Watch when the patrol enters the ring.'],
 ['塔防关卡里，同一座箭塔放上山坡，可能在敌人走到弯道前就能锁定。','A tower on a ridge can pick up an enemy before it reaches the bend.'],
 ['在高地放置基础射程 70 px 的守卫，增加 $ 的射程。绘制实际范围，敌人进入圆内时用连线表示锁定。','Give a hilltop guard a base range of 70 px and a $ range bonus. Draw its radius and lock onto the patrol while it is inside.'],
 ['射程加成','Range bonus'],[0,100,5,65,'%',0],(t,v)=>{
 field();road([[0,108],[354,108],[354,0]],22)
 for(let i=0;i<3;i++){
  circle(189,54,53-i*10,'#886e49');circle(189,49,53-i*10,'#bca374');circle(189,46,50-i*10,'#b8c577')
 }
 const x=34+106*t,r=70*(1+v/100),lock=Math.hypot(x-189,62)<=r
 circle(189,46,r,'#2cdddc40');circle(189,46,r,pine,2)
 if(lock)line([[189,46],[x,108]],dark,2,[5,3])
 unit(x,108,coral);unit(189,46,aqua,Math.atan2(62,x-189))
 status(lock?tr('锁定','Locked'):tr('射程外','Out of range'),lock)
})

entry('spawn-distance',['出生点距离','Spawn Distance'],maps,
 ['出生点到目标的路程影响双方首次接触的时间。两队移速一样，谁能先到旗帜旁？','Distance from spawn to the objective shapes first contact. At equal speed, which team reaches the flag first?'],
 ['对称竞技地图中，把一方出生点往前移，可能让它每次开局都抢到中场。','Moving just one spawn forward on a mirrored arena can give that team the opening position every round.'],
 ['目标位于中线，蓝队出生点距目标 $，红队距目标 130 px。双方同时以 70 px/s 跑向目标，显示谁先到达。','Set blue spawn $ from midfield and red spawn 130 px away. Start both teams at 70 px/s and report who reaches the objective first.'],
 ['蓝队路程','Blue distance'],[60,170,10,90,'px',130],(t,v)=>{
 field();road([[0,72],[384,72]],42)
 for(const x of [90,232])for(const y of [9,104])block(x,y,62,24)
 line([[192,0],[192,140]],'#fff5d5',2,[6,4])
 for(const [x,color] of [[192-v,aqua],[322,coral]]){
  circle(x,72,14,dark);circle(x,72,12,color,2)
 }
 flag(192,45,gold)
 unit(192-v+Math.min(v,70*t),63);unit(322-Math.min(130,70*t),81,coral,Math.PI)
 tag(t*70<Math.min(v,130)?tr('行进中','Moving'):v===130?tr('同时到达','Tie'):v<130?tr('蓝队先到','Blue first'):tr('红队先到','Red first'),192,112)
})

entry('capture',['占点','Point Capture'],maps,
 ['在目标区内停留才能积累占领进度。观察守军进入圆圈时，进度条为什么停了。','Holding an objective builds capture progress. Watch what happens when a defender enters the circle.'],
 ['蓝队快占下据点时，红队只要冲进去拖住几秒，就可能等来援军。','A defender can buy time for reinforcements by stepping onto a point just before it falls.'],
 ['蓝队独占圆区 $ 即可占领。红队在第 1 秒入圈，第 1.7 秒离开。争夺期间暂停计时，保留已有进度，完成后锁定归属。','Award blue the point after $ of uncontested control. Red enters at 1 s and exits at 1.7 s. Pause progress during the contest, retain it afterward and lock ownership at completion.'],
 ['占领耗时','Capture time'],[600,2600,100,1600,'ms',900],(t,v)=>{
 field();road([[0,71],[384,71]],52)
 for(const x of [86,263])for(const y of [0,109])block(x,y,35,31)
 const p=clamp((t-Math.min(.7,Math.max(0,t-1)))*1000/v)
 const contested=t>=1&&t<1.7&&p<1
 circle(192,71,48,p===1?'#08898c':'#685e4d');circle(192,71,43,'#f6da95')
 circle(192,71,46,contested?coral:aqua,5,-Math.PI/2,Math.PI*(2*p-.5))
 flag(192,52,p===1?aqua:gold);unit(172,74)
 unit(240+110*Math.max(-.22,1-t,t-1.7),74,coral,t<1.35?Math.PI:0)
 tag(Math.round(p*100)+'%',192,89)
 tag(p===1?tr('已占领','Captured'):contested?tr('争夺中','Contested'):tr('占领中','Capturing'),192,5)
})

entry('safe-zone',['安全区','Safe Zone'],maps,
 ['大逃杀地图的安全区会逐渐缩小。蓝队沿公路跑向圈内，看边界会不会追上它。','The safe zone shrinks over time in a battle royale. Watch the boundary catch up with the runner on the road.'],
 ['远离中心搜装备时，缩圈越快，能用来搜索的时间就越少。','Looting near the edge gets riskier when a faster closing circle leaves less time to move.'],
 ['安全区初始半径 180 px，按 $ 匀速收缩，最小半径 40 px。玩家从中心以西 150 px 处向东跑，速度 38 px/s，实时判断是否出圈。','Shrink a 180 px safe zone at $ down to 40 px. Start the player 150 px west of center and run east at 38 px/s. Indicate when the player falls outside.'],
 ['缩圈速度','Shrink rate'],[20,100,5,80,'px/s',35],(t,v)=>{
 field();road([[0,70],[384,70]],20);road([[290,0],[290,140]],20)
 for(const x of [70,157,241,320]){block(x,15,24,27);block(x-13,96,34,24)}
 const r=Math.max(40,180-t*v),x=42+t*38,inside=192-x<=r
 ctx.beginPath();ctx.rect(0,0,384,140);ctx.arc(192,70,r,0,Math.PI*2)
 ctx.fillStyle='#46217da8';ctx.fill('evenodd')
 circle(192,70,r,'#eafcff',3)
 ctx.setLineDash([5,4]);circle(192,70,40,dark,1.5);ctx.setLineDash([])
 flag(192,70,gold);unit(x,70,inside?aqua:coral)
 status(inside?tr('圈内','Safe'):tr('圈外','Outside'),inside)
})
}
