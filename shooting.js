{
const shooting=['射击与枪械','Shooter mechanics']
const mint='#69fbd3',orange='#ff7954',dark='#101c2c',paper='#fff6d9'
function labelAt(text,x,y,color=paper,size=11,align='left'){
 ctx.fillStyle=color
 ctx.font='bold '+size+'px system-ui, sans-serif'
 ctx.textAlign=align
 ctx.fillText(text,x,y)
}
function shape(color,path){
 ctx.fillStyle=color
 ctx.fill(new Path2D(path))
}
function circle(x,y,r,color){
 ctx.fillStyle=color
 ctx.beginPath()
 ctx.arc(x,y,r,0,2*Math.PI)
 ctx.fill()
}
function range(){
 box(0,0,384,140,dark)
 shape('#415970','M0 12L145 35H239L384 12V95L239 91H145L0 95Z')
 shape('#263849','M0 12L145 35V91L0 95ZM384 12L239 35V91L384 95Z')
 shape('#304457','M0 95L145 91H239L384 95V140H0Z')
 for(const flip of [1,-1]){
  ctx.save()
  ctx.translate(192,0);ctx.scale(flip,1)
  shape('#587487','M26 30L65 0H79L31 31Z')
  shape(mint,'M32 29L73 0H78L34 29Z')
  shape('#172637','M28 91L99 140H113L32 91Z')
  shape('#d5a354','M33 91L125 140H131L35 91Z')
  for(const x of [52,72,104,149,185]){
   const y=35-(x-47)*.16
   box(x,y,4,y<20?77:92-y,'#142334')
   box(x,y+3,2,6,mint)
  }
  ctx.restore()
 }
 for(let x=147;x<239;x+=15)box(x,36,1,55,'#354b60')
 for(const y of [95,102,113])box(0,y,384,1,'#213346')
 box(139,87,106,5,dark)
 for(let i=143;i<243;i+=9)box(i,88,5,3,'#ecb964')
 box(0,118,384,22,dark)
}
function dummy(x,y,scale,head=false,down=false){
 ctx.save()
 ctx.translate(x,y);ctx.scale(scale,scale)
 box(-4,6,8,28,dark)
 box(-16,30,32,5,dark)
 box(-11,30,22,2,'#9fb3bb')
 ctx.translate(0,down?9:0)
 if(down)ctx.rotate(.25)
 shape(dark,'M-11 -27L-6 -32H6L11 -27V-13L21 -9V11L13 23H-13L-21 11V-9L-11 -13Z')
 shape(down?'#879397':paper,'M-9 -26L-5 -30H5L9 -26V-12L19 -8V10L12 21H-12L-19 10V-8L-9 -12Z')
 box(-9,-25,18,9,head?orange:dark)
 box(-6,-22,12,2,down?'#8c9bab':head?dark:mint)
 for(const [r,c] of [[13,dark],[12,'#b9c9c7'],[10,dark],[8,paper],[6,orange],[3,dark]])circle(0,5,r,c)
 ctx.restore()
}
function rifle(kick,drop=0){
 ctx.save()
 ctx.translate(-kick*6,4*kick)
 shape('#101624','M30 118L56 83L82 79L93 70L123 70L132 78L154 78V87L128 89L112 96L95 118Z')
 shape('#718a98','M34 118L60 86L84 83L89 86L111 81L130 81L127 85L98 96L82 118Z')
 shape('#da633e','M42 118L60 94L90 89L81 101L62 107L55 118Z')
 shape('#ffae55','M61 94L90 89L87 93L58 98Z')
 shape('#1c2939','M66 80L72 69H93L101 76L94 88L70 92Z')
 shape('#607985','M68 80L73 70H91L96 76L91 84H72Z')
 shape(dark,'M71 79L75 72H89L93 77L89 82H74Z')
 box(77,74,10,2,mint)
 for(let i=0;i<4;i++)box(99+i*5,73,3,5,'#587182')
 box(145,76,6,13,'#101624')
 box(146,77,4,2,'#8096ab')
 ctx.translate(0,drop*31)
 shape(dark,'M99 94L113 90L127 118H107Z')
 shape('#4d606f','M102 96L112 93L122 116H109Z')
 for(let i=0;i<3;i++)box(107+i*2,99+i*5,6,2,gold)
 ctx.restore()
}
function shot(age,x,y,drop=0){
 const flash=age>=0?clamp(1-age/.105):0
 if(flash){
  ctx.save()
  ctx.globalAlpha=flash
  ctx.strokeStyle=gold;ctx.lineWidth=1.5
  ctx.beginPath();ctx.moveTo(150,82);ctx.lineTo(x,y);ctx.stroke()
  shape('#ffc34f','M145 84L158 69L157 78L175 72L163 83L167 90Z')
  circle(x,y,5*flash,paper)
  ctx.restore()
 }
 ctx.save()
 ctx.beginPath();ctx.rect(0,0,384,118);ctx.clip()
 rifle(flash,drop)
 ctx.restore()
 for(const d of [-1,1]){
  box(x+d*8-3,y,6,1,mint)
  box(x,y+d*8-3,1,6,mint)
 }
 circle(x,y,1.5,mint)
}
function meter(name,value,note){
 box(10,10,115,52,dark)
 box(10,10,3,52,mint)
 labelAt(name,20,24,mint)
 labelAt(value,20,49,paper,19)
 box(250,10,124,23,dark)
 labelAt(note,312,26,paper,11,'center')
}
function health(hp){
 box(146,7,92,23,dark)
 labelAt(hp+' HP',192,20,paper,11,'center')
 box(154,23,76,4,'#48576a')
 box(154,23,76*hp/100,4,hp>25?mint:orange)
}
function timeline(times,t,duration){
 box(19,128,346,2,'#425774')
 const px=s=>19+346*clamp(s/duration)
 box(19,128,px(t)-19,2,mint)
 times.forEach(s=>box(px(s)-2,124,4,10,t>=s?gold:'#697f92'))
 box(px(t)-1,120,2,18,paper)
}
function burst(t,rpm,count,damage,head=false){
 const gap=60/rpm
 const elapsed=Math.max(0,t-.5)
 const hits=t<.5?0:Math.min(count,1+Math.floor((elapsed+1e-8)/gap))
 const hp=Math.max(0,100-hits*damage)
 range()
 health(hp)
 dummy(192,65,1,head,hp===0)
 shot(hits?elapsed-(hits-1)*gap:-1,192,head?44:70)
 timeline(Array.from({length:count},(_,i)=>i*gap),Math.min(t-.5,(count-1)*gap),1.5)
 labelAt(tr('命中 ','Hits  ')+hits,312,65,mint,15,'center')
 return Math.round(Math.min(elapsed,(count-1)*gap)*1000)
}
entry('ttk',['击杀时间 TTK','Time to Kill (TTK)'],shooting,
 ['从第一发命中到目标倒下，经过的时间叫 TTK。首发记作零时刻，四发击倒只需等待三个射击间隔。','TTK measures the time from the first hit to a takedown. The first hit starts the clock, so four hits take three firing intervals.'],
 ['靶子有 100 点生命，每发打掉 25 点。全中时，射速从每分钟 300 发提高到 600 发，TTK 从 600 毫秒缩短到 300 毫秒。','Each hit takes 25 HP off a 100 HP target. With no misses, raising the rate from 300 to 600 rounds per minute cuts TTK from 600 to 300 ms.'],
 ['设置全自动射速为 $，每发即时扣除 25 HP，目标初始 100 HP。首发命中时开始计时，按 60 除以每分钟发数计算间隔秒数。第四发命中时停表，显示毫秒数和每发刻度。','Fire at $ with instant hits dealing 25 damage to a 100 HP target. Start the timer on the first hit. Space shots by 60 divided by RPM in seconds. Stop on the fourth hit and show milliseconds and hit markers.'],
 ['射速','Fire rate'],[120,900,30,600,'RPM',300],(t,v)=>{
 const ms=burst(t,v,4,25)
 meter('TTK',ms+' ms',v+' RPM')
})
entry('rpm',['射速 RPM','Rate of Fire (RPM)'],shooting,
 ['RPM 表示持续开火一分钟能打出多少发。看底部刻度，射速越高，相邻两发之间的空隙越小。','RPM counts rounds per minute of continuous fire. On the timeline, faster fire puts the shot markers closer together.'],
 ['固定扣住扳机两秒。每分钟 300 发能打出 10 发，600 发能打出 20 发，弹匣也消耗得更快。','Hold the trigger for two seconds. A weapon at 300 RPM fires 10 rounds, while one at 600 RPM uses 20 rounds from the magazine.'],
 ['以 $ 连射两秒，首发在零时刻，满两秒时停止且不再补发。按射击时刻显示累计发数和发射间隔。','Hold fire at $ for two seconds. Fire immediately and exclude the shot at the two-second boundary. Display a running shot count and the interval between shots.'],
 ['射速','Fire rate'],[120,900,30,600,'RPM',300],(t,v)=>{
 const n=v/30,d=t-.3,gap=60/v
 const hits=Math.min(n,Math.max(0,1+Math.floor((d+1e-8)/gap)))
 range();dummy(192,65,1)
 shot(hits?d-(hits-1)*gap:-1,192,70)
 meter(tr('累计发数','Shots fired'),hits+' / '+n,Math.round(gap*1000)+' ms')
 timeline(Array.from({length:n},(_,i)=>i*gap),d,2)
})
entry('reload',['换弹时间','Reload Time'],shooting,
 ['从开始换弹到可以再次开火，需要等多久？看弹匣离开枪身后，下一道火光何时出现。','Reload time runs from the start of a magazine change until the next shot is possible. Watch the magazine drop and wait for the next flash.'],
 ['三发短点射打空弹匣。换弹期间即使一直按住开火键，也得等新弹匣装好才能继续射击。','A three-round burst empties the magazine. Keep holding the trigger and watch how long it takes for the next burst to start.'],
 ['前三发各间隔 150 毫秒。第三发打空后锁定射击 $，显示换弹进度。倒计时结束时自动装满三发并立即打出第二轮。','Fire three shots 150 ms apart. After the last shot, lock firing for $ and display reload progress. Refill three rounds and start the next burst immediately when the timer ends.'],
 ['换弹时间','Reload time'],[300,1900,100,1200,'ms',500],(t,v)=>{
 const start=.5,end=start+v/1000
 const times=[.2,.35,start,end,end+.15,end+.3]
 const fired=times.filter(s=>s<=t)
 const p=clamp((t-start)/(end-start))
 range();dummy(192,65,1)
 shot(fired.length?t-fired.at(-1):-1,192,70,Math.min(1,p*3,(1-p)*3))
 meter(tr('弹匣','Magazine'),(fired.length<=3?3-fired.length:6-fired.length)+' / 3',t>=start&&t<end?tr('换弹中','Reloading'):tr('点射','Burst'))
 box(268,50,88,6,dark);box(268,50,88*p,6,mint)
 timeline(times,t,3)
})
entry('falloff',['伤害衰减','Damage Falloff'],shooting,
 ['超过有效射程后，同一发子弹打得越远，伤害越低。看靶子后移时，单发伤害从几米开始下降。','Beyond the effective range, a hit loses damage as distance grows. Watch the moving target and spot where the first drop occurs.'],
 ['训练靶从 10 米退到 60 米。把衰减起点往远处调，同一把武器在中距离就能多保留一些伤害。','The target retreats from 10 to 60 meters. Moving the falloff threshold farther out preserves more damage at midrange.'],
 ['靶子从 10 米退至 60 米，每隔 5 米射击一次。距离不超过 $ 时每发 40 点，之后每米减 1 点，最低 10 点。显示最近一发的距离和伤害。','Move a target from 10 to 60 meters and fire every five meters. Deal 40 damage up to $, then lose one point per extra meter down to a floor of 10. Show the last shot distance and damage.'],
 ['衰减起点','Falloff start'],[10,50,5,40,'m',15],(t,v)=>{
 const p=clamp((t-.2)/2.5),i=Math.floor(p*10+1e-8),distance=10+5*i
 const damage=Math.max(10,40-Math.max(0,distance-v))
 range();dummy(192,66,1.24-.76*p)
 shot(t-.2-.25*i,192,68)
 meter(tr('单发伤害','Damage per hit'),t<.2?'—':damage+' HP',distance+' m')
 timeline(Array.from({length:11},(_,j)=>j/10),p,1)
})
entry('recoil',['后坐力','Recoil'],shooting,
 ['连续开火时，枪口受到反冲，准星会往上跳。沿着靶纸上的弹孔，观察每发把下一发抬高了多少。','Recoil kicks your aim upward after a shot. Follow the holes in the paper to see how each shot displaces the next.'],
 ['准星从靶纸下方起步。连打六发不压枪，后坐力越大，最后一发离起点就越远。','Start low on the paper and fire six rounds without compensating. Stronger recoil pushes the last impact farther from the first.'],
 ['从同一位置打出六发，间隔 250 毫秒。每次先记录弹孔，再让准星上移 $，连射结束后平滑回到原点。','Fire six rounds at 250 ms intervals. Mark each hit before kicking the reticle up by $. Ease back to the starting point once the burst ends.'],
 ['单发上跳','Kick per shot'],[0,12,1,10,'px',3],(t,v)=>{
 const d=t-.4,n=Math.min(6,Math.max(0,Math.floor(d*4+1e-8)+1))
 range()
 box(151,10,82,101,dark);box(154,13,76,94,paper)
 for(const r of [30,20,10])circle(192,60,r,r===20?paper:orange)
 const age=n?d-(n-1)*.25:-1
 const kick=n?Math.min(n,n-1+clamp(age/.075)):0
 const back=clamp((d-1.55)/.75)
 shot(age,192,94-v*kick*(1-back*back*(3-2*back)))
 for(let i=0;i<n;i++)circle(192,94-v*i,2.5,dark)
 meter(tr('弹孔纵距','Vertical spread'),Math.max(0,n-1)*v+' px',n+' / 6')
 timeline([0,.25,.5,.75,1,1.25],d,1.5)
})
entry('headshot',['爆头倍率','Headshot Multiplier'],shooting,
 ['子弹打中头部时，基础伤害乘以爆头倍率。对照相同射速下，两边各要几发才能清空血条。','A head hit scales base damage by the headshot multiplier. At the same firing rate, compare how many hits it takes to empty each health bar.'],
 ['基础伤害 25 点，目标有 100 点生命。倍率调到两倍，两发就够。再提高到三倍，仍然需要两发。','At 25 base damage against 100 HP, a double-damage headshot takes two hits to finish the target. Even at triple damage you still need two.'],
 ['只命中头部，每发伤害为 25 乘以 $，保留小数。目标初始 100 HP，每 300 毫秒射击一次，血量归零时停止并显示总命中数。','Aim at the head only and multiply 25 damage by $ without rounding. Start at 100 HP, shoot at 300 ms intervals and stop at zero HP. Show total hits.'],
 ['爆头倍率','Head multiplier'],[1,4,.5,2,'×',1],(t,v)=>{
 burst(t,200,Math.ceil(4/v),25*v,true)
 meter(tr('头部伤害','Head damage'),25*v+' HP',v+'×')
})
}
