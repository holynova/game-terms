const {landscape,scrollingGround}=(()=>{
 const period=768
 let seed=7411
 const rand=n=>Math.floor((seed=seed*16807%2147483647)/2147483647*n)
 function layer(speed,paint){
  const tile=document.createElement('canvas')
  tile.width=period+384
  tile.height=140
  const c=tile.getContext('2d')
  function rect(x,y,w,h,color){
   x=(Math.round(x)%period+period)%period
   c.fillStyle=color
   c.fillRect(x,Math.round(y),w,h)
   if(x+w>period)c.fillRect(x-period,Math.round(y),w,h)
  }
  function circle(x,y,r,color){
   for(let dy=-r;dy<=r;dy++){
    const dx=Math.floor(Math.sqrt(r*r-dy*dy))
    rect(x-dx,y+dy,2*dx+1,1,color)
   }
  }
  paint(rect,circle)
  c.drawImage(tile,0,0,384,140,period,0,384,140)
  return {speed,tile}
 }
 const sky=layer(0,(rect,circle)=>{
  for(let y=0;y<140;y++){
   const a=Math.min(1,y/71)
   rect(0,y,period,1,'rgb('+(76+179*a)+','+(174+61*a)+','+(205-23*a)+')')
  }
  for(const x of [271,655]){
   circle(x,33,32,'#fff9ce23')
   circle(x,33,25,'#fff9ce55')
   circle(x,33,19,'#fffbd6')
  }
 })
 const clouds=layer(.07,rect=>{
  for(let i=0;i<12;i++){
   const x=i*64+rand(26), y=7+rand(39)
   rect(x,y,27+rand(58),1,'#ffefc8')
   for(let j=0;j<8;j++){
    const h=rand(6)+1
    rect(x+rand(39),y-h,rand(15)+7,h,'#fff9d9')
   }
   rect(x-10,y+3,20,1,'#fff9d9')
  }
 })
 const peaks=layer(.15,rect=>{
  rect(0,76,period,64,'#92bdbf')
  for(const [center,top,slope] of [[30,49,.55],[107,31,.65],[151,43,.7],[334,41,.58],[437,24,.7],[582,44,.55],[704,34,.74]]){
   for(let i=-94;i<=94;i++){
    const y=Math.floor(top+Math.abs(i)*slope+2*Math.sin(i*.25)+rand(3))
    if(y>=76)continue
    const sunny=i>Math.sin(y*.5)*3
    rect(center+i,y,1,76-y,sunny?'#a3c8c6':'#86b2bf')
    const snow=Math.round(top+10+4*Math.sin(i*.64)-y+rand(4))
    if(snow>0)rect(center+i,y,1,Math.min(76-y,snow),sunny?'#fff5d6':'#d1e4da')
    if(!sunny&&i%4===0)rect(center+i,y+Math.max(0,snow),1,rand(6),'#a3c8c6')
   }
  }
 })
 function pine(rect,x,base,h,shade,light){
  const tip=base-h
  rect(x,tip,h>48?3:1,h,shade)
  for(let j=1;j<h*.88;j++){
   const width=Math.floor((.11+.09*((j%8)/8))*j)+rand(3)
   rect(x-width,tip+j,width*2+1,1,shade)
   if(j%8<6)rect(x-width,tip+j,Math.ceil(width*.65),1,light)
  }
 }
 function ridge(speed,level,trees,shade,light){
  return layer(speed,rect=>{
   for(let x=0;x<period;x++){
    const a=x*Math.PI*2/period
    const y=level+Math.round(9*Math.sin(a*3+level)+4*Math.sin(a*7)+3*Math.cos(a*11))
    rect(x,y,1,140-y,shade)
    if(x%3===0)pine(rect,x,y+4,6+rand(trees),shade,light)
   }
  })
 }
 const woods=layer(.85,rect=>{
  for(const [x,h] of [[6,108],[28,73],[43,89],[67,49],[330,48],[350,78],[378,110],[444,48],[519,75],[534,97],[567,62],[702,72],[739,54]]){
   pine(rect,x,112,h,'#245361','#367770')
  }
 })
 const stone=layer(1,rect=>{
  rect(0,106,period,34,'#22243b')
  rect(0,106,period,10,'#51784b')
  rect(0,106,period,4,'#c3da59')
  for(let x=0;x<period;x+=3){
   const h=rand(5)
   rect(x,106-h,1,h+2,'#d8e969')
   rect(x,112+rand(4),3,rand(6),'#355a49')
   rect(x,122+rand(17),4+rand(5),2,'#3a3854')
   if(!rand(8))rect(x,105-h,2,2,'#ffdb74')
  }
 })
 const brush=layer(1.25,(rect,circle)=>{
  for(let x=0;x<period;x+=64){
   const center=x+rand(38)
   for(let i=0;i<10;i++){
    const r=4+rand(10), y=137+rand(9), left=center+rand(36)
    circle(left,y,r,'#102a36')
    rect(left-2,y-r,5,2,'#27706a')
    rect(left-4,y-r+2,3,2,'#1d534e')
   }
  }
 })
 const valley=[sky,clouds,peaks,ridge(.35,78,14,'#619ca3','#72aaa9'),ridge(.65,98,22,'#38797c','#478c85'),woods]
 const trail=[stone,brush]
 function draw(layers,scroll,depth){
  ctx.save()
  ctx.imageSmoothingEnabled=false
  for(const {speed,tile} of layers){
   const position=scroll*(1+(speed-1)*depth)
   const offset=(position%period+period)%period
   ctx.drawImage(tile,-offset,0)
  }
  ctx.restore()
 }
 return {
  landscape:(scroll=0,depth=1)=>draw(valley,scroll,depth),
  scrollingGround:(scroll=0,depth=1)=>draw(trail,scroll,depth)
 }
})()
