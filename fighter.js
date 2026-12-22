const fighter=(()=>{
 const outline='#18192e', shadow='#393454', steel='#7ea4b7', silver='#d2f1e5'
 const skin='#f7b67b', skinShade='#b85843', cloth='#27618a', light='#47a8bc'
 const scarf='#cb282b', flame='#ff6031', brass='#eba449', gleam='#fff3ad'
 const rad=Math.PI/180
 const point=(p,angle,length)=>[p[0]+Math.cos(angle)*length,p[1]+Math.sin(angle)*length]
 const reach=Math.hypot(34,15)
 const contactAngle=Math.atan2(15,34)/rad
 const ready=[0,-29,9,12,-36,-49]
 const poses={
  hammer:[
   [0,...ready],
   [.18,-1,-26,14,14,-32,-40],
   [.46,-4,-30,5,13,-41,-70],
   [.74,-6,-32,-5,6,-54,-106],
   [1,-8,-31,-12,-9,-61,-149],
   [1.19,-6,-32,-9,-6,-62,-147],
   [1.43,-2,-31,6,8,-56,-116],
   [1.64,2,-28,18,18,-50,-76],
   [1.83,4,-24,25,23,-40,-26],
   [2,5,-22,35,23,-27,contactAngle],
   [2.07,6,-21,39,22.5,-27,contactAngle],
   [2.16,5,-22,38,22,-26,18],
   [2.29,4,-22,36,22,-27,23],
   [2.47,1,-23,28,17,-29,24],
   [2.67,-3,-25,24,12,-31,13],
   [2.88,-2,-30,6,10,-35,-33],
   [3,...ready]
  ],
  spear:[
   [0,0,-29,10,6,-32,-11],
   [.63,-5,-27,7,-5,-30,-6],
   [1,-8,-24,-7,-11,-31,2],
   [1.4,-5,-25,3,-7,-30,7],
   [1.78,4,-22,30,11,-27,16],
   [2,5,-23,31,23,-27,contactAngle],
   [2.16,5,-23,31,23,-27,contactAngle],
   [2.6,-2,-25,6,2,-30,0],
   [3,0,-29,10,6,-32,-11]
  ],
  cast:[
   [0,0,-29,10,10,-37,0],
   [.7,-4,-26,7,-2,-33,0],
   [1,-6,-24,0,-7,-33,0],
   [1.55,-2,-25,14,1,-35,0],
   [2,5,-22,31,25,-32,0],
   [2.24,4,-22,27,24,-32,0],
   [2.72,0,-27,7,10,-34,0],
   [3,0,-29,10,10,-37,0]
  ]
 }
 function pose(track,t){
  const i=track.findIndex((k,i)=>i&&k[0]>=t)
  const a=track[i-1],b=track[i]
  const u=(t-a[0])/(b[0]-a[0])
  return a.map((v,j)=>{
   const prev=track[Math.max(i-2,0)],next=track[Math.min(i+1,track.length-1)]
   const m=(v-prev[j])*(b[j]-v)>0?(b[j]-prev[j])/(b[0]-prev[0]):0
   const n=(next[j]-b[j])*(b[j]-v)>0?(next[j]-v)/(next[0]-a[0]):0
   return v+(b[j]-v)*u*u*(3-2*u)+(b[0]-a[0])*u*(1-u)*(m*(1-u)-n*u)
  })
 }
 function poly(color,points,line=.8){
  ctx.beginPath()
  for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1])
  ctx.closePath()
  ctx.fillStyle=color;ctx.fill()
  if(line){ctx.strokeStyle=outline;ctx.lineWidth=line;ctx.stroke()}
 }
 function oval(color,p,rx,ry){
  ctx.beginPath();ctx.ellipse(...p,rx,ry,0,0,Math.PI*2)
  ctx.fillStyle=color;ctx.fill()
 }
 function segment(color,a,b,width){
  ctx.strokeStyle=color;ctx.lineWidth=width
  ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()
 }
 function at(p,angle,fn){
  ctx.save();ctx.translate(...p);ctx.rotate(angle);fn();ctx.restore()
 }
 function joint(a,b,length,side){
  const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)
  const k=side*Math.sqrt(Math.max(0,length*length-d*d/4))/Math.max(.01,d)
  return [(a[0]+b[0])/2-dy*k,(a[1]+b[1])/2+dx*k]
 }
 function leg(hip,front){
  const foot=[front?17:-17,-4]
  const knee=joint(hip,foot,17.5,-1)
  if(!front){
   knee[0]=.52*hip[0]+.48*foot[0]+2
   knee[1]=(hip[1]+foot[1])*.5
  }
  segment(outline,hip,knee,10)
  segment(outline,knee,foot,8)
  segment(front?cloth:shadow,hip,knee,7.5)
  segment(front?light:cloth,hip,knee,2.1)
  segment('#603a36',knee,foot,5.6)
  const dir=Math.atan2(foot[1]-knee[1],foot[0]-knee[0])
  at(knee,dir,()=>{
   ctx.scale(Math.hypot(foot[0]-knee[0],foot[1]-knee[1])/17.5,1)
   poly(front?steel:shadow,[-3,0,0,-4,13,-2.7,14,1,3,3])
   poly(front?silver:steel,[0,-3.2,11,-2.3,4,-.8,0,1],0)
   poly(brass,[4,-3.5,6,-3.3,6,2.8,4,3])
  })
  at(foot,0,()=>{
   poly('#673937',[-4,-2,2,-2,4,0,8,1,8,3.6,-4,3.6])
   segment(outline,[-4,3],[8,3],1.6)
   segment(brass,[1,-1],[3,.6],1)
  })
 }
 function arm(shoulder,hand,near){
  const elbow=joint(shoulder,hand,12,1)
  const reach=Math.max(0,Math.min(1,(hand[1]-shoulder[1]+18)/18))
  if(!near){
   elbow[0]=elbow[0]*(1-reach)+reach*(hand[0]*.65+shoulder[0]*.35)
   elbow[1]=elbow[1]*(1-reach)+reach*((hand[1]+shoulder[1])*.5+6)
  }
  segment(outline,shoulder,elbow,7.3)
  segment(near?skin:skinShade,shoulder,elbow,5.3)
  segment(outline,elbow,hand,6.7)
  segment(near?cloth:shadow,elbow,hand,4.8)
  at(elbow,Math.atan2(hand[1]-elbow[1],hand[0]-elbow[0]),()=>{
   const d=Math.hypot(hand[0]-elbow[0],hand[1]-elbow[1])
   poly(near?steel:shadow,[1,-3,d-2,-2,d-2,1.8,2,3])
   segment(near?silver:steel,[2,-2],[d-2,-1],1.3)
   segment(brass,[d-3,-2.2],[d-3,2.2],1.3)
  })
  at(shoulder,0,()=>{
   poly(near?cloth:shadow,[-5,3,-4,-2,-1,-4,3,-3,5,1,4,4,-2,5])
   poly(near?light:steel,[-4,0,-1,-3,3,-2,4,0,0,-1],0)
   segment(brass,[-4,3],[3,2],1.1)
  })
 }
 function fist(p,a){
  at(p,a,()=>{
   poly(skinShade,[-2.9,-1.2,-1.6,-2.5,2,-2.3,2.8,.5,1.8,2.7,-2,2.7])
   for(let j=-1;j<=1;j++)segment(skin,[j*1.5,-1.4],[j*1.5,1],1.1)
   segment(skin,[-2,1.5],[.2,.5],1.5)
  })
 }
 function head(p,angle){
  at(p,angle,()=>{
   poly(skin,[-4,-4,4,-5,5,-2,5,.2,6.2,1.3,5,1.6,4.6,4.3,1,5,-3,3])
   poly(skinShade,[-3,-1,0,1,1,4,4,3.8,0,6,-4,3],0)
   poly(outline,[-5,3,-8,-1,-6,-1,-9,-4,-5,-4,-7,-7,-2,-6,1,-8,6,-6,7,-3,4,-4,1,-1,1,-4,-2,.6,-3,-1])
   poly('#464061',[-6,-5,-2,-4,1,-6,4,-6,0,-5,-3,-2],0)
   oval(skin,[-2.4,.6],1.3,1.7)
   segment(outline,[2,-1.9],[4.6,-1.1],.9)
   oval(outline,[3.7,-.1],.58,.84)
   segment(outline,[3,2.5],[4.6,2.4],.55)
  })
 }
 function weaponShape(hand,a,spear){
  at(hand,a,()=>{
   segment(outline,[spear?-27:-6,0],[reach,0],3.8)
   segment('#af5934',[spear?-27:-6,0],[reach,0],2)
   segment(brass,[16,-.6],[31,-.6],.7)
   if(spear){
    poly(steel,[22,0,27,-3,reach,0,27,3])
    poly(silver,[23,0,27,-2.4,reach-1,0],0)
    return
   }
   at([reach,0],0,()=>{
    poly(shadow,[-6,-9,6,-9,8,-5,6,6,7,10,-7,10,-6,5,-8,-5],1.5)
    poly(steel,[-7,-10,7,-10,8,-6,-8,-6])
    poly(silver,[-6,-9,6,-9,7,-8,-7,-8],0)
    poly(steel,[-7,5,7,5,8,10,-8,10])
    poly(silver,[-7,8,7,8,7,9,-7,9],0)
    poly(brass,[-3,-5,3,-5,3,5,-3,5])
    poly(gleam,[-2,0,0,-3,2,0,0,3])
   })
  })
 }
 return function fighter(x,y,scale,phase,weapon='hammer'){
  const [,hx,hy,tilt,gx,gy,degrees]=pose(poses[weapon],Math.max(0,Math.min(3,phase)))
  const angle=degrees*rad, bend=tilt*rad, grip=[gx,gy], hip=[hx,hy]
  const neck=point(hip,bend-Math.PI/2,19)
  const headPos=[neck[0]+1.5,neck[1]-6]
  const cast=weapon==='cast', off=cast?[hx+1,hy-4]:point(grip,angle,11)
  const tip=cast?grip:point(grip,angle,reach)
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale)
  ctx.lineCap='round';ctx.lineJoin='round'
  oval('#18192e66',[1,-1.5],28,1.4)
  leg([hx+2,hy],true)
  leg([hx-2,hy],false)
  const twist=3.8*Math.cos(bend*1.7)
  arm([neck[0]+twist,neck[1]+3],off,false)
  at(hip,bend,()=>{
   poly(cloth,[-7,-17,0,-21,7,-18,7,-11,5,-5,7,3,-8,4,-5,-5])
   poly(light,[1,-17,6,-15,5,-9,1,-6],0)
   poly(shadow,[-6,-16,-3,-11,-3,-6,-6,-4],0)
   poly('#63352e',[-6,-6,6,-5,6,-1,-6,-2])
   poly(brass,[1,-5,5,-5,5,-1,1,-1])
  })
  const tail=-4+Math.sin(phase*Math.PI*2)*4
  at(neck,0,()=>{
   poly(scarf,[-2,1,-13,tail,-25,tail+2,-36,tail-4,-29,tail+4,-19,tail+7,-12,tail+5,-5,6])
   poly(flame,[-5,1,-13,tail+1,-25,tail+3,-13,tail+3],0)
  })
  head(headPos,bend*.5)
  at(neck,0,()=>{
   poly(scarf,[-6,-3,6,-2,6,2,2,5,-5,2])
   segment(flame,[-4,-1],[5,.3],1.5)
  })
  if(!cast)weaponShape(grip,angle,weapon==='spear')
  fist(off,angle)
  arm([neck[0]-twist,neck[1]+3],grip,true)
  if(cast){
   for(let i=-2;i<=2;i++)segment(skin,[gx-1,gy],[gx+3-Math.abs(i),gy+i*1.8],1.25)
  }
  fist(grip,angle)
  ctx.restore()
  return {x:x+tip[0]*scale,y:y+tip[1]*scale}
 }
})()
