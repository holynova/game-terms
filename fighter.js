const fighter=(()=>{
 const dark='#17172d', navy='#303352', blue='#56739a', steel='#97bbd0', frost='#e4f7fa'
 const amber='#bc632d', gilt='#ffbe46', sun='#fff4a8', wine='#751936', red='#cf2738', scarlet='#ff5638'
 const rad=Math.PI/180
 // Phase, pelvis x/y, torso pitch, rear grip x/y, shaft angle, near elbow x/y, cape lift.
 const guard=[0,-32,10,10,-35,-51,-3,-34,0]
 const thrust=[6,-26,32,18,-29,0,6,-28,8]
 const low=[0,-32,10,6,-35,-8,-5,-35,0]
 const tracks={
  hammer:[
   [0,...guard],[.16,-1,-30,16,12,-31,-37,-2,-30,1],
   [.44,-4,-32,6,14,-41,-66,1,-33,-2],
   [.68,-6,-33,-3,11,-54,-93,4,-43,-3],
   [.86,-7,-33,-6,5,-63,-130,5,-51,-2],
   [1,-7,-32,-7,0,-67,-159,3,-56,0],
   [1.17,-5,-32,-2,2,-67,-158,6,-55,2],
   [1.39,-1,-32,10,13,-61,-122,11,-48,6],
   [1.56,2,-31,19,20,-53,-87,14,-41,11],
   [1.78,5,-29,27,21,-44,-47,13,-34,16],
   [2,6,-26,34,23,-37,-21.5,10,-29,19],
   [2.09,6,-25,37,23,-34,2,11,-27,15],
   [2.25,5,-24,39,22,-30,16,10,-25,6],
   [2.46,3,-25,34,18,-28,17,5,-24,-3],
   [2.69,0,-28,23,12,-30,1,-2,-27,1],
   [2.9,-1,-32,9,10,-35,-41,-4,-33,3],[3,...guard]
  ],
  spear:[[0,...low],[1,-6,-29,1,-8,-34,3,-17,-39,-1],[2,...thrust],[2.18,...thrust],[3,...low]],
  cast:[[0,...low],[1,-4,-30,4,3,-38,0,-10,-34,-1],[2,4,-29,22,25,-32,0,11,-32,7],[3,...low]]
 }
 function pose(keys,p){
  const i=keys.findIndex(k=>k[0]>=p)
  if(i<=0)return keys[i===0?0:keys.length-1].slice(1)
  const a=keys[i-1],b=keys[i],l=keys[i-2]||a,r=keys[i+1]||b
  const d=b[0]-a[0],u=(p-a[0])/d
  return a.map((n,j)=>{
   const left=(n-l[j])*(b[j]-n)>0?(b[j]-l[j])/(b[0]-l[0]):0
   const right=(r[j]-b[j])*(b[j]-n)>0?(r[j]-n)/(r[0]-a[0]):0
   return n+(b[j]-n)*u*u*(3-2*u)+d*u*(1-u)*((1-u)*left-u*right)
  }).slice(1)
 }
 const paths=new Map()
 function paint(color,d,w=0){
  if(!paths.has(d))paths.set(d,new Path2D(d))
  const path=paths.get(d)
  ctx.fillStyle=color;ctx.fill(path)
  if(w){ctx.strokeStyle=dark;ctx.lineWidth=w;ctx.stroke(path)}
 }
 function at([x,y],angle,draw){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);draw();ctx.restore()
 }
 function plate(a,b,width,near){
  const dx=b[0]-a[0],dy=b[1]-a[1]
  at(a,Math.atan2(-dx,dy),()=>{
   ctx.scale(width,Math.hypot(dx,dy)/12)
   paint(near?blue:navy,'M-3 -1L2 -1 3.6 2 2 12 0 13 -2.4 12 -3.6 4Z',1.25)
   paint(near?steel:blue,'M-1 0L2 0 3 2 1.7 10 0 11 -1 4Z')
   paint(near?frost:steel,'M2 0L3 2 2 7 1.3 3Z')
   paint(dark,'M-3 9L2 10 2 11 -3 10Z')
  })
 }
 function leg(hip,knee,foot,near){
  plate(hip,knee,1.23,near)
  plate(knee,[foot,-3],1,near)
  at(knee,0,()=>{
   paint(near?steel:blue,'M-4 -2L1 -4 4 -2 3 2 0 4 -4 2Z',1.25)
   paint(near?frost:steel,'M0 -3L3 -2 2 1 0 2Z')
  })
  at([foot,0],0,()=>{
   paint(navy,'M-3 -6L2 -5 5 -3 8 -2 8 -.6 -4 -.6Z',1.25)
   paint(near?steel:blue,'M-2 -5L2 -5 6 -2 -1 -2Z')
   paint(gilt,'M-3 -6L2 -6 3 -4 -3 -5Z')
  })
 }
 function armor(){
  paint(navy,'M-7 -19Q0 -24 8 -19L9 -12 5 -5 7 2 -9 4 -6 -7Z',1.6)
  paint(steel,'M-5 -18L6 -19 9 -15 8 -11 1 -8 -6 -11Z',1)
  paint(frost,'M1 -17L6 -18 8 -15 7 -12 4 -11Z')
  paint(blue,'M-6 -14L1 -10 7 -11 2 -8 -5 -10Z')
  paint(steel,'M-5 -8L1 -6 6 -8 5 -5 1 -4 -5 -6Z')
  paint(wine,'M-6 -1L6 -2 10 9 5 7 1 11 -6 8 -11 9Z',1.3)
  paint(red,'M1 1L6 0 8 7 5 5 2 9Z')
  paint(blue,'M-6 -2L1 0 -2 7 -10 5Z',1.1)
  paint(steel,'M-6 0L0 1 -1 3 -7 2Z')
  paint(amber,'M-7 -5L6 -4 6 -1 -7 -2Z',1)
  paint(gilt,'M2 -5H6V-1H2Z',.7)
  paint(red,'M-8 -21L3 -23 8 -21 6 -17 -2 -16 -9 -18Z',1.2)
  paint(scarlet,'M-7 -21L6 -22 4 -20 -3 -19Z')
 }
 function helm(){
  paint(wine,'M0 -4Q-3 -13 -13 -9Q-18 -6 -20 -8Q-16 -1 -9 -5Q-6 -7 -3 -3Z',1.1)
  paint(scarlet,'M-2 -6Q-6 -13 -16 -6Q-7 -9 -2 -6')
  paint(blue,'M-6 1Q-7 -7 0 -7Q5 -7 6 -2L5 4 1 7 -5 4Z',1.5)
  paint(steel,'M-4 -1Q-4 -6 0 -6Q5 -6 5 -2L-1 0Z')
  paint(frost,'M0 -6Q4 -6 5 -3L2 -3Z')
  paint(gilt,'M-2 -6L0 -8 2 -7 3 -2 1 -1Z',.8)
  paint(dark,'M-3 -2L7 -3 6 2 -2 3Z')
  paint('#58ffff','M0 -.7L6 -1.7 4 .1 1 .7Z')
  paint(steel,'M-2 0L3 2 7 0 6 5 3 7 -2 4Z',1)
  paint(frost,'M3 2L6 1 5 5 3 6Z')
  paint(navy,'M0 2L1 2 1 4 0 4ZM2 3H2.7V5H2Z')
  paint(gilt,'M-5 -2L-3 -3 -1 -1 -3 2 -5 1Z',.9)
 }
 function arm(root,elbow,hand,near){
  plate(root,elbow,.96,near)
  plate(elbow,hand,.88,near)
  at(root,0,()=>{
   paint(near?blue:navy,'M-7 1Q-6 -7 1 -6Q6 -5 6 2L1 5 -7 3Z',1.4)
   paint(near?steel:blue,'M-6 0Q-3 -7 2 -5L5 0 0 -1Z')
   paint(near?frost:steel,'M-3 -3L1 -5 4 -2Z')
   paint(gilt,'M-7 1L0 3 6 1 5 3 1 5 -7 3Z',.8)
  })
 }
 function glove(p,a){
  at(p,a,()=>{
   paint(blue,'M-4 1L-3 -3 2 -3 3 -1 3 2 0 3 -3 3Z',1.2)
   paint(steel,'M-3 0L-2 -3 2 -3 2 0Z')
   paint(navy,'M-1 -3H-.3V0H-1ZM1 -3H1.6V0H1Z')
   paint(gilt,'M-3 1L1 0 2 1 -2 2Z')
  })
 }
 function weaponHead(spear){
  paint(amber,'M-9 -1.5H35V1.5H-9Z',1.2)
  paint(gilt,'M-8 -1H34V0H-8Z')
  paint(gilt,'M-10 -2H-7V2H-10Z',1)
  if(spear){
   paint(steel,'M25 0L29 -4 39 0 29 4Z',1.3)
   paint(frost,'M26 0L29 -3 38 0Z')
  }else{
   paint(navy,'M24 -3L29 -5 28 -10 39 -10 39 10 28 10 29 5 24 3Z',1.6)
   paint(blue,'M27 -3L31 -6 37 -6 37 6 31 6 27 3Z')
   paint(gilt,'M28 0L33 -5 38 0 33 5Z',1)
   paint(wine,'M30 0L33 -3 36 0 33 3Z')
   paint(sun,'M32 0L33 -2 34 0 33 1Z')
   for(const sign of [1,-1]){
    ctx.save();ctx.scale(1,sign)
    paint(steel,'M26 6H41L42 10 40 12H27L25 10Z',1.3)
    paint(frost,'M27 7H40L41 9H26Z')
    paint(blue,'M26 10H41L40 11H27Z')
    ctx.restore()
   }
  }
 }
 return function fighter(x,y,scale,phase,weapon='hammer'){
  const [hx,hy,pitch,gx,gy,angle,ex,ey,lift]=pose(tracks[weapon],phase)
  const a=angle*rad,b=pitch*rad
  const shoulder=[hx+17*Math.sin(b),hy-17*Math.cos(b)]
  const [sx,sy]=shoulder
  const grip=[gx,gy],far=weapon==='cast'?[sx+12,sy+6]:[gx+12*Math.cos(a),gy+12*Math.sin(a)]
  const dx=far[0]-sx-3,dy=far[1]-sy
  const bend=Math.sqrt(Math.max(0,14**2/Math.max(1,dx*dx+dy*dy)-.25))
  const elbow=[sx+3+dx*.5-dy*bend,sy+dy*.5+dx*bend]
  ctx.save()
  ctx.translate(x,y);ctx.scale(scale,scale);ctx.lineJoin='round'
  ctx.fillStyle='#15142c66';ctx.beginPath();ctx.ellipse(1,0,24,2,0,0,Math.PI*2);ctx.fill()
  at([sx-4,sy-2],0,()=>{
   ctx.rotate(lift*.022)
   paint(wine,'M4 0Q-4 -5 -11 4C-20 15 -24 25 -39 26L-30 30 -33 33Q-13 33 -5 21L0 22Z',1.5)
   paint(red,'M1 0Q-6 -2 -12 8Q-24 27 -35 26Q-18 32 -7 13L-10 22Z')
   paint(scarlet,'M-2 0Q-9 0 -14 10L-26 23Q-19 21 -11 11Z')
  })
  leg([hx+3,hy],[20+hx*.68,hy*.5-3+hx*.48],16,false)
  leg([hx-4,hy],[hx*.65-5+(32+hy)*.28,hy*.5-1],-15,true)
  arm([sx+3,sy],elbow,far,false)
  at([hx,hy],b,armor)
  at([sx+2+5*Math.sin(b),sy-9],b*.28,helm)
  if(weapon!=='cast')at(grip,a,()=>weaponHead(weapon==='spear'))
  glove(far,a)
  arm([sx-3,sy], [ex,ey],grip,true)
  glove(grip,a)
  ctx.restore()
 }
})()
