{
 const cards=['回合制与卡牌','Turn-based & cards']
 const cream='#fff2cf', night='#171730', bronze='#cc9652', mint='#83f0ca', coral='#ff8569'
 function panel(x,y,w,h,r,fill,edge,line=1){
  ctx.beginPath()
  ctx.roundRect(x,y,w,h,r)
  ctx.fillStyle=fill
  ctx.fill()
  if(edge){ctx.strokeStyle=edge;ctx.lineWidth=line;ctx.stroke()}
 }
 function textAt(s,x,y,color=cream,size=11){
  ctx.fillStyle=color
  ctx.textAlign='center'
  ctx.font='bold '+size+'px system-ui,sans-serif'
  ctx.fillText(s,x,y)
 }
 function shape(d,c,outline){
  const p=new Path2D(d)
  ctx.fillStyle=c;ctx.fill(p)
  if(outline){ctx.strokeStyle=outline;ctx.lineWidth=1.3;ctx.stroke(p)}
 }
 function table(){
  ctx.lineJoin='round'
  const cloth=ctx.createRadialGradient(192,50,15,192,70,211)
  cloth.addColorStop(0,'#365166')
  cloth.addColorStop(1,'#19192f')
  panel(0,0,384,140,0,cloth)
  for(let i=0;i<384;i+=24)for(let j=0;j<140;j+=24){
   panel(i+11,j+11,2,2,1,'#f2daaa26')
  }
  panel(5,5,374,130,8,'transparent','#af915a80')
  for(const x of [12,372])for(const y of [12,128]){
   panel(x-2,y-2,4,4,2,bronze)
  }
 }
 function sword(){
  shape('M-13 9L7 -15 15 -17 14 -9 -9 12Z','#afdee7',night)
  shape('M-10 9L7 -14 14 -16Z',cream)
  shape('M-14 15L-7 6 -5 8 -11 17Z','#e59757',night)
  shape('M-15 4L-11 3 -1 11 -2 16Z','#ffd262',night)
 }
 function shield(){
  shape('M-14 -12L0 -17 14 -12 12 5Q9 12 0 17Q-11 11 -12 5Z','#ffc974',night)
  shape('M-10 -9L0 -13 10 -9 8 4 0 12 -8 4Z','#27628c',night)
  shape('M0 -12L9 -9 7 4 0 10Z','#64c8dc')
  shape('M0 -7L2 -3 6 -2 2 0 0 6 -2 0 -6 -2 -2 -3Z',cream)
 }
 function bolt(){
  shape('M5 -17L-14 3 -3 2 -7 18 15 -5 3 -4 11 -17Z','#ffcb58',night)
  shape('M5 -15L-11 2 -4 0Z',cream)
 }
 const faces=[['#a73c42',sword],['#235486',shield],['#704899',bolt]]
 function card(x,y,face,scale=1,tilt=0,cost){
  ctx.save()
  ctx.translate(x,y);ctx.rotate(tilt);ctx.scale(scale,scale)
  panel(-22,-30,46,65,5,'#09081c70')
  panel(-23,-32,46,64,5,cream,night,1.6)
  panel(-20,-29,40,58,3,face<0?'#343660':faces[face][0],bronze)
  shape('M0 -26L18 0 0 26 -18 0Z','#20172b57','#fff1b780')
  if(face<0){
   shape('M0 -19L4 -4 13 0 4 4 0 19 -4 4 -13 0 -4 -4Z',bronze)
   shape('M0 -7L4 0 0 7 -4 0Z',cream)
  }else faces[face][1]()
  if(cost!==undefined){
   panel(-26,-35,18,18,9,'#176678',cream,1.5)
   textAt(cost,-17,-22,cream,12)
  }
  ctx.restore()
 }
 const ease=p=>1-(1-clamp(p))**3
 function deal(t,n,capacity){
  table()
  const kept=Math.min(capacity,n)
  let arrived=0
  for(let i=0;i<n;i++)if(t>=.64+i*.34)arrived++
  const overflow=Math.max(0,arrived-capacity)
  textAt(tr('牌库','Deck')+'  '+(10-Math.min(n,Math.max(0,Math.ceil((t-.2)/.34)))),43,24)
  textAt(tr('手牌','Hand')+'  '+Math.min(arrived,kept)+(capacity<5?' / '+capacity:''),192,24,mint)
  textAt(tr('弃牌','Discard')+'  '+overflow,340,24,overflow?coral:cream)
  for(let i=0;i<4;i++)card(46-i*1.5,76-i*1.5,-1,.92)
  panel(319,43,42,58,5,'#070b201f','#908675')
  for(let i=0;i<n;i++){
   const p=clamp((t-.2-i*.34)/.44)
   if(!p)continue
   const excess=i>=capacity
   const x=excess?340:192+44*(i-(kept-1)/2)
   card(42+(x-42)*ease(p),72-arc(p,18)+p*(excess?0:6),p<.28?-1:i%3,.9,excess?-.09:p*.04*(i-(kept-1)/2))
  }
  textAt(tr('本轮抽牌','Draw')+'  × '+n,192,125,cream,10)
 }
 entry('draw',['抽牌','Card Draw'],cards,
 ['从牌库把牌移到手里，能选的行动随之增加。看每抽一张，左边的牌库和中间的手牌怎样变化。','Drawing moves a card from your deck to your hand. Watch the two counts change as your options grow.'],
 ['对手准备重击。只抽一张时你拿到剑，抽到第二张才有盾可用。','An enemy is about to strike. The first card gives you a sword. Drawing a second gives you a shield.'],
 ['从十张牌的牌库连续抽取 $ 张，牌序固定为剑、盾、闪电循环。逐张翻开并更新牌库和手牌计数。','Draw $ cards from a ten-card deck that cycles through sword, shield and lightning. Reveal them in order and update both counts.'],
 ['抽牌数','Cards drawn'],[1,5,1,4,'',1],(t,v)=>deal(t,v,5))
 entry('hand-limit',['手牌上限','Hand Limit'],cards,
 ['手里能同时保留的牌有上限。这里连续抽五张，超过上限的牌直接进入右侧弃牌堆。','Your hand can only hold so many cards. Draw five and watch excess cards go straight to the discard pile on the right.'],
 ['下回合想打出第五张盾牌，手里只有三个位置时，它刚抽出来就会被弃掉。','You want to save the fifth card, a shield, for next turn. With three slots it goes straight to the discard pile.'],
 ['手牌初始为空，最多保留 $ 张。依次抽五张，满手时将新抽的牌送往弃牌堆，分别显示两处张数。','Start with an empty hand capped at $ cards. Draw five in order. Send each excess draw to the discard pile and show both counts.'],
 ['手牌上限','Hand limit'],[1,5,1,3,'',5],(t,v)=>deal(t,5,v))
 entry('mana-cost',['法力消耗','Mana Cost'],cards,
 ['每打出一张牌都要支付法力。观察上方的蓝色槽，剩余法力不够时，下一张牌会留在手中。','Each card costs mana to play. Follow the blue meter. When you cannot pay, the next card stays in hand.'],
 ['手上有三张闪电，法力只有六点。单张费用从三点降到两点，就能在一回合内全部打出。','With six mana and three lightning cards, reducing the cost from three to two lets you play all three in one turn.'],
 ['初始法力为六点，依次尝试打出三张各消耗 $ 点法力的闪电牌。出牌成功立即扣费，不足时保留卡牌，法力不可为负。','Start with six mana. Try to play three lightning cards costing $ mana each. Pay on play and keep unaffordable cards in hand. Never let mana go negative.'],
 ['单张费用','Mana per card'],[1,6,1,2,'',3],(t,v)=>{
  table()
  const steps=Math.floor(t/.65),played=Math.min(steps,3,Math.floor(6/v)),left=6-played*v
  textAt(tr('法力','Mana')+'  '+left+'/6',56,27,mint)
  for(let i=0;i<6;i++)panel(100+i*26,16,23,12,3,i<left?'#46cce8':night,'#83abc9')
  textAt(tr('打出','Played')+'  × '+played,318,27)
  for(let i=0;i<3;i++){
   const p=i<played?ease((t-.65*(i+1))/.4):0
   const blocked=i===played&&steps>played
   const x=112+i*80
   panel(x-24,48,48,64,6,'#17173055',blocked?coral:'#527281')
   if(p<1)card(x+(319-x)*p,81-10*p-arc(p,16),2,1-p*.6,p*.35,v)
   if(blocked)textAt(tr('法力不足','Low mana'),x,127,coral,10)
  }
  if(played)boltAt(319,78)
 })
 function boltAt(x,y){
  ctx.save();ctx.translate(x,y);bolt();ctx.restore()
 }
 entry('block',['格挡值','Block'],cards,
 ['格挡值会先替你承受伤害。看盾牌接住 12 点攻击后，还有多少伤害会扣到生命值上。','Block absorbs damage before health is lost. Watch how much of a 12-point strike gets through the shield.'],
 ['生命只剩 10 点时，格挡两点仍会倒下。多挡一点，就能留下一点生命反击。','At 10 HP, blocking two damage still leaves a lethal hit. Block one more and you survive with one HP.'],
 ['角色有十点生命和 $ 点格挡。结算一次十二点攻击，先扣格挡，再把剩余伤害扣到生命上，两项最低为零。','Give the defender ten health and $ block. Resolve a single twelve-damage hit against block first, then health. Clamp both at zero.'],
 ['初始格挡','Starting block'],[0,16,1,10,'',2],(t,v)=>{
  table()
  const loss=t<1?0:Math.max(0,12-v),hp=Math.max(0,10-loss)
  const p=clamp((t-.32)/.68)
  textAt(tr('攻击','Attack')+'  12',67,28,coral)
  textAt(tr('格挡','Block')+'  '+(t<1?v:Math.max(0,v-12)),189,28,mint)
  textAt('HP  '+hp+'/10',302,55,cream,13)
  for(let i=0;i<10;i++)panel(248+11*i,64,9,14,2,i<hp?coral:night)
  if(t<1)card(67+80*p*p,78-arc(p,16),0,1,p*.38)
  card(189+arc((t-1)/.3,8),78,1)
  spark(164,69,t-1,18)
  if(t>=1)textAt(hp?'−'+loss+' HP':tr('倒下','KO'),302,105,hp?cream:coral,15)
 })
 entry('combo',['连击加成','Combo Bonus'],cards,
 ['同一回合连续打出攻击牌，后续攻击会获得额外伤害。观察第二、三张牌分别比第一张多打了多少。','Chaining attack cards in one turn boosts later hits. Compare the second and third hits with the opening strike.'],
 ['三张剑牌基础伤害都是五点。每次连击加两点时，依次打出 5、7、9 点，合计 21 点。','Three sword cards deal five base damage each. With a bonus of two per step, they hit for 5, 7 and 9 for a total of 21.'],
 ['本回合依次打出三张基础伤害五点的剑牌。每有一张先前打出的剑牌，本次伤害增加 $ 点。显示每击和累计伤害，回合结束清空连击。','Play three five-damage swords in one turn. Add $ damage per earlier sword this turn. Show each hit and total damage, resetting the chain at turn end.'],
 ['每击加成','Bonus per step'],[0,5,1,2,'',0],(t,v)=>{
  table()
  let total=0
  for(let i=0;i<3;i++){
   const age=t-.55-i*.65,hit=5+i*v,x=61+76*i
   if(age>=0){
    total+=hit
    textAt('+'+hit,x,30,mint,15)
   }
   card(x,86-12*ease(age/.22),age<0?-1:0,1,age<0?0:arc(age/.36,.16))
   spark(x,49,age,16)
  }
  textAt(tr('累计伤害','Total DMG'),308,54)
  textAt(total,308,91,'#ffcd70',32)
 })
}
