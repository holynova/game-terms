// Hash routes: #learn-<term>, #studio-<chapter>, or an original glossary ID.
;(()=>{
 const get=id=>document.getElementById(id)
 const film=document.body.classList.contains('film')
 const rail=get('rail'), menu=get('menu'), query=get('search'), filter=get(film?'filter':'category')
 const book=new Map(terms.map(term=>[term.id,term]))
 const groups=new Map(terms.map(term=>term.category))
 const num=n=>String(n).padStart(2,'0')
 const normalize=s=>s.toLowerCase().replace(/[\s‐‑–—-]/g,'')
 const key=film?'cut-learning':'game-learning'
 let completed=new Set(), chapter=0, mode, selected, dispose, lastLesson, keepMenu=false
 try{completed=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{}
 const chapters=course.chapters.map(([title,question,ids,task,check,limit])=>({
  title,question,items:ids.split(' ').map(id=>book.get(id)),task,check,limit
 }))
 const lessonOf=t=>chapters.findIndex(c=>c.items.includes(t))
 const target=i=>'#learn-'+chapters[i].items[0].id
 const text=(id,s)=>get(id).textContent=s
 const link=(href,label)=>{
  const a=document.createElement('a')
  a.href=href
  a.textContent=label
  return a
 }
 function toggle(open){
  rail.classList.toggle('open',open)
  menu.setAttribute('aria-expanded',open)
  get('shade').hidden=!open
  if(open)list()
 }
 function library(){
  return terms.filter(t=>!filter.value||t.category[0]===filter.value)
 }
 function progress(){
  text('score',completed.size+' / '+chapters.length)
  get('meter').replaceChildren(...chapters.map((c,i)=>{
   const bar=document.createElement('i')
   bar.classList.toggle('done',completed.has(i))
   return bar
  }))
  text('done',completed.has(chapter)?tr('✓ 已学会','✓ Completed'):tr('标记学会','Mark complete'))
  get('done').setAttribute('aria-pressed',completed.has(chapter))
 }
 function list(){
  const q=normalize(query.value)
  const index=mode==='library'||!!q
  nav.replaceChildren()
  get('progress').hidden=index
  filter.hidden=!index||!!q
  get('pathTab').setAttribute('aria-pressed',!index)
  get('listTab').setAttribute('aria-pressed',index)
  if(index){
   const pinned=new Set()
   if(q)for(const [words,ids] of course.aliases){
    if(words.split(' ').some(w=>normalize(w).includes(q)||q.includes(normalize(w))))for(const id of ids.split(' '))pinned.add(id)
   }
   let last=''
   const options=q?[...new Set([...pinned].map(id=>book.get(id)).concat(terms))]:library()
   for(const term of options){
    const match=pinned.has(term.id)
    if(q&&!match&&![term.id,...term.name,...term.category,...term.definition,...term.example].some(s=>normalize(s).includes(q)))continue
    const group=match?tr('先看这些','Suggested'):tr(...term.category)
    if(last!==group)nav.appendChild(document.createElement('h3')).textContent=last=group
    const a=link('#'+term.id,tr(...term.name))
    const n=document.createElement('span')
    n.textContent=num(terms.indexOf(term)+1)
    a.prepend(n)
    if(term===selected)a.setAttribute('aria-current','true')
    nav.append(a)
   }
   if(!nav.children.length)nav.textContent=tr('没有找到。试试更短的关键词。','Try a shorter search.')
  }else{
   chapters.forEach((c,i)=>{
    const a=link(target(i),'')
    const n=document.createElement('span')
    n.textContent=completed.has(i)?'✓':num(i+1)
    const item=document.createElement('div')
    item.textContent=tr(...c.title)
    item.appendChild(document.createElement('small')).textContent=tr(...c.question)
    a.append(n,item)
    if(i===chapter)a.setAttribute('aria-current','true')
    nav.append(a)
   })
  }
  const current=nav.querySelector('[aria-current]')
  if(q)nav.scrollTop=0
  else if(current)nav.scrollTop=current.offsetTop-nav.clientHeight/2
 }
 function localize(){
  document.documentElement.lang=tr('zh-CN','en')
  document.querySelector('.brand strong').textContent=tr(...course.brand)
  text('projectName',tr(...course.project))
  text('pathTab',tr('学习路径','Lessons'))
  text('listTab',tr('词条库','Glossary'))
  text('status',tr('学习进度','Progress'))
  text('verifyTitle',tr('怎样算学会了？','Check your work'))
  text('ask',tr('给 AI 的修改意见','Ask AI'))
  text('shareBtn',tr('分享词条','Share'))
  text('sampleTitle',tr('用在作品里','In practice'))
  if(!film)text('lang',tr('EN','中文'))
  query.placeholder=tr(...course.placeholder)
  query.setAttribute('aria-label',query.placeholder)
  for(const [id,zh,en] of [['prev','上一项','Previous'],['next','下一项','Next'],['menu','目录','Menu']])get(id).setAttribute('aria-label',tr(zh,en))
  nav.setAttribute('aria-label',tr('目录','Contents'))
  filter.setAttribute('aria-label',tr('分类','Category'))
  const current=filter.value
  filter.replaceChildren(new Option(tr('全部分类','All categories'),''))
  for(const [zh,en] of groups)filter.add(new Option(tr(zh,en),zh))
  filter.value=current
 }
 function show(reset=true){
  const hash=location.hash.slice(1)
  const term=book.get(hash)
  const study=book.get(hash.replace(/^learn-/,''))
  const studio=/^studio-[1-7]$/.test(hash)
  mode=term?'library':studio?'studio':'learn'
  document.body.dataset.view=mode
  chapter=studio?Number(hash.at(-1))-1:Math.max(0,lessonOf(study))
  const c=chapters[chapter]
  selected=term||(c.items.includes(study)?study:c.items[0])
  const lib=mode==='library'
  if(!lib&&!studio)lastLesson='#learn-'+selected.id
  if(lib&&lessonOf(selected)>=0)lastLesson='#learn-'+selected.id
  if(!lib||!library().includes(selected))filter.value=''
  if(reset){
   query.value=''
   if(!keepMenu)toggle(false)
   keepMenu=false
   window.scrollTo(0,0)
  }
  window.fx.stop()
  if(dispose){dispose();dispose=null}
  get('studio').replaceChildren()
  localize()
  get('workshop').hidden=!studio
  get('lesson').hidden=studio
  get('challenge').hidden=lib
  text('step',lib?tr('词条库','INDEX'):tr('第 '+num(chapter+1)+' 课','LESSON '+num(chapter+1)))
  text('group',lib?tr(...selected.category):tr(...c.title))
  text('count',lib?num(terms.indexOf(selected)+1)+' / '+terms.length:num(chapter+1)+' / '+num(chapters.length))
  text('work',studio?tr('← 回到课程','← Lesson'):tr(...course.try))
  const previous=book.get(lastLesson?.slice(7))
  get('work').href=studio?(lessonOf(previous)===chapter?lastLesson:target(chapter)):'#studio-'+(chapter+1)
  const title=lib?tr(...selected.name):tr(...c.question)
  document.title=(studio?tr(...course.project):title)+' · '+tr(...course.brand)
  if(studio){
   text('mission',tr(...course.project))
   text('task',tr(...c.task))
   dispose=window.mountPractice(get('studio'),tr(false,true),chapter)
  }else{
   present(selected,reset)
   window.fx.update()
   document.querySelector('h1').textContent=title
   text('en',tr(selected.name[1],selected.name[0]))
   const related=get('related')
   related.replaceChildren()
   if(!lib)for(const item of c.items){
    const a=link('#learn-'+item.id,tr(...item.name))
    if(selected===item)a.setAttribute('aria-current','true')
    related.append(a)
   }
   if(lib&&lessonOf(selected)>=0)related.append(link('#learn-'+selected.id,tr('在课程中学习 ↗','View lesson ↗')))
  }
  text('exercise',tr(...c.task))
  get('exercise').hidden=studio
  text('check',tr(...c.check))
  text('limit',tr(...c.limit))
  const next=chapter===chapters.length-1?chapters.findIndex((_,i)=>!completed.has(i)&&i!==chapter):chapter+1
  get('advance').href=next<0?'#studio-1':target(next)
  text('advance',next<0?tr(...course.try):tr('第 '+num(next+1)+' 课 · ','Lesson '+num(next+1)+' · ')+tr(...chapters[next].title)+' →')
  progress()
  list()
 }
 function step(delta){
  if(mode==='library'){
   const options=library()
   location.hash=options[(options.indexOf(selected)+delta+options.length)%options.length].id
  }else{
   const next=(chapter+delta+chapters.length)%chapters.length
   location.hash=mode==='studio'?'#studio-'+(next+1):target(next)
  }
 }
 menu.onclick=()=>toggle(!rail.classList.contains('open'))
 get('shade').onclick=()=>toggle(false)
 get('done').onclick=()=>{
  if(completed.has(chapter))completed.delete(chapter)
  else completed.add(chapter)
  try{localStorage.setItem(key,JSON.stringify([...completed]))}catch{}
  progress();list()
  if(chapter===chapters.length-1){
   const remaining=chapters.findIndex((_,i)=>!completed.has(i)&&i!==chapter)
   if(remaining<0){get('advance').href='#studio-1';text('advance',tr(...course.try))}
  }
 }
 get('prev').onclick=()=>step(-1)
 get('next').onclick=()=>step(1)
 function switchTab(hash){
  query.value=''
  if(hash===location.hash){list();return}
  keepMenu=rail.classList.contains('open')
  location.hash=hash
 }
 get('pathTab').onclick=()=>switchTab(lastLesson||target(chapter))
 get('listTab').onclick=()=>switchTab('#'+selected.id)
 query.oninput=list
 filter.onchange=()=>{
  if(!library().includes(selected))location.hash=library()[0].id
  else list()
 }
 nav.onclick=e=>{
  const a=e.target.closest('a')
  if(a&&location.hash===a.hash){query.value='';list();toggle(false)}
 }
 document.addEventListener('keydown',e=>{
  if(get('shareDialog').open||e.metaKey||e.altKey||e.ctrlKey)return
  if(e.key==='Escape'){toggle(false);query.blur()}
  if(e.target.matches('input,select,textarea,button')||mode==='studio')return
  if(e.key==='/'){e.preventDefault();if(menu.offsetWidth)toggle(true);query.focus()}
  if(!film&&e.key==='ArrowLeft')step(-1)
  if(!film&&e.key==='ArrowRight')step(1)
 })
 const language=get(film?'language':'lang')
 language.addEventListener(film?'change':'click',()=>{switchLanguage();show(false)})
 window.addEventListener('hashchange',()=>show())
 show()
})()
