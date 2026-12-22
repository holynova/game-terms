const $ = s=>document.querySelector(s)
const ctx = $('#scene').cloneNode().getContext('2d')
const ink='#202336', red='#f3441d', gold='#ffe27d'
function box(x,y,w,h,color){
  ctx.fillStyle=color
  ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
}
function disc(x,y,r,c){
  for(let i=-r;i<=r;i++){
    const a=Math.round(Math.sqrt(r*r-i*i))
    box(x-a,y+i,2*a+1,1,c)
  }
}
function hero(x,y,alpha=1){
  ctx.save()
  ctx.globalAlpha=alpha
  ctx.translate(Math.round(x)-11,Math.round(y)-20)
  ;['     ##       ##','     #o#     #o#','     #oo#####oo#','     #oooooooooo#','    #oooowwwwwww#','    #oooww#www#w#','    #oooww#www#w#','    #ooowwwwwwww#','     #ooooooooo#','###  ##########',' rrrr#rrrrrrrrr#','    ##bbbbbwbb#','   #o#bbwbwwwb#','   #o#bbbbbwbb#','    #bbbbbbbbb#','     ###bbb###','     #bb###bb#','    ####   ####'].forEach((row,j)=>{
    for(let i=0;i<row.length;i++)if(row[i]!=' ')box(i,j+2,1,1,({'#':ink,o:'#ff7b25',w:'#fffbe0',r:red,b:'#39456c'})[row[i]])
  })
  ctx.restore()
}
hero(11,20)
$('#logo').getContext('2d').drawImage(ctx.canvas,0,0)
let seed
function random(n){seed=seed*16807%2147483647;return Math.floor(seed/2147483647*n)}
function landscape(scroll=0,depth=1){
  seed=987
  for(let y=0;y<140;y++){
    const k=Math.min(y/90,1)
    box(0,y,384,1,`rgb(${120+130*k},${199+25*k},${222-61*k})`)
  }
  disc(281,36,19,'#fffacc')
  for(let i=0;i<27;i++){
    const x=(random(450)-scroll*(1-.92*depth)+450)%450-48,y=random(56)
    for(let j=0;j<7;j++)box(x+random(44),y+random(5),7+random(19),1+random(3),'#fff5d4')
  }
  for(let j=0;j<3;j++){
    let noise=0
    for(let i=0;i<384;i++){
      const x=i+scroll*(1-depth*[.85,.65,.35][j])
      noise=noise*.79+random(3)-1
      let y=64+j*19+15*Math.sin(x*.032+j*3)+7*Math.sin(x*.087)+noise
      box(i,y,1,140,['#99b7bd','#61959c','#36777d'][j])
      if(j===2 && i%4===0)tree(i,y,random(18)+4,'#36777d','#478b87')
    }
  }
  for(let i=0;i<17;i++)tree(i%2?random(55):384-random(58),124,48+random(62),i>10?'#193944':'#22555d','#2d6466')
}
function tree(x,y,h,c,l){
  box(x,y-h,2,h,c)
  for(let i=1;i<h*.85;i+=2){
    const w=i*.17+random(3)
    box(x-w,y-h+i,w*2,2,c)
    box(x-w,y-h+i,w*.8,2,l)
  }
}
function ground(x=0,w=384,y=106){
  seed=5
  box(x,y,w,55,ink)
  box(x,y,w,9,'#58834d')
  box(x,y,w,4,'#bfd951')
  for(let i=0;i<w-4;i+=3){
    const h=random(5)
    box(x+i,y-h,1,h+2,'#d4e85a')
    box(x+i,y+6+random(4),3,random(7),'#385a4b')
    box(x+i,y+16+random(18),4,2,'#34344a')
    if(random(8)===0)box(x+i,y-h-1,2,2,gold)
  }
}
function tag(text,x,y,color=ink){
  const size=window.innerWidth<780&&viewport.width>=300?12:9
  ctx.font='bold '+size+'px sans-serif'
  const w=Math.ceil(ctx.measureText(text).width)+12
  x=Math.max(0,Math.min(384-w,Math.round(x-w/2)))
  box(x,y,w,16,color)
  ctx.fillStyle='white'
  ctx.fillText(text,x+6,Math.round(y+8+size*.33))
}
function foe(x,y=106){
  disc(x,y-9,10,ink);disc(x,y-10,8,'#a961b2')
  box(x-9,y-8,19,7,ink)
  box(x-5,y-9,2,4,gold);box(x+1,y-9,2,4,gold)
}
function spark(x,y,t,r){
  if(t<0||t>.5)return
  for(let i=0;i<16;i++){
    const d=Math.sqrt(t)*r*(1+i%2)
    box(x+Math.cos(i*2)*d,y+Math.sin(i*2)*d+50*t*t,5-9*t,5-9*t,i%2?gold:red)
  }
}
