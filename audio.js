// Short synthesized effects. The audio context starts only on a user gesture.
window.fx=(()=>{
 let audio,noise,source,kind,enabled=false
 const film=document.body.classList.contains('film')
 const button=document.createElement('button')
 const available=film?['j-cut','l-cut','foley','ambience','sync-sound']:['hitstop','flash','knockback']
 document.querySelector(film?'.transport':'.options').prepend(button)
 function enable(){
  if(!audio){
   audio=new AudioContext()
   noise=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate)
   const samples=noise.getChannelData(0)
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  }
  audio.resume()
 }
 function stop(){
  if(source){source.stop();source=null}
  kind=null
 }
 function bed(type){
  if(type===kind)return
  stop()
  kind=type
  source=audio.createBufferSource()
  source.buffer=noise;source.loop=true
  const filter=audio.createBiquadFilter(),gain=audio.createGain()
  filter.frequency.value={room:500,train:250,waves:1800}[type]
  gain.gain.value=type==='train'?.42:.11
  source.connect(filter).connect(gain).connect(audio.destination)
  source.start()
 }
 function hit(type='cup'){
  if(!audio)return
  const now=audio.currentTime
  const freq={cup:[960,1680,2770],impact:[142,225,68],rail:[85,134],beep:[720]}[type]
  for(const f of freq){
   const o=audio.createOscillator(),g=audio.createGain()
   o.frequency.value=f
   if(type==='impact')o.frequency.exponentialRampToValueAtTime(f*.32,now+.09)
   g.gain.setValueAtTime(.001,now)
   g.gain.linearRampToValueAtTime(type==='rail'?.06:.11,now+.004)
   g.gain.exponentialRampToValueAtTime(.0001,now+(type==='cup'?.4:.14))
   o.connect(g).connect(audio.destination)
   o.start();o.stop(now+.42)
  }
 }
 function update(){
  button.hidden=!available.includes(active.id)
  button.textContent=enabled?tr('静音','Mute'):film?tr('试听','Listen'):tr('命中音效','Impact sound')
  button.setAttribute('aria-pressed',String(enabled))
 }
 button.onclick=()=>{
  enable();enabled=!enabled;update()
  if(!enabled){stop();return}
  if(film){draw(0);run(true)}
  else{time=0;playback(true)}
 }
 function sync(id,t,previous){
  if(!enabled||!available.includes(id))return
  if(t<previous)previous=-1
  if(!film){if(t>=1&&previous<1)hit('impact');return}
  if(id==='foley'||id==='ambience'){
   bed('room')
   if(id==='foley'&&t>=2&&previous<2)hit()
  }else if(id==='sync-sound'){
   for(const s of [2,2.5])if(t>=s&&previous<s)hit('beep')
  }else{
   const cut=id==='j-cut'?1:3
   bed(t<cut?'train':'waves')
   if(t<cut&&Math.floor(t*4)!==Math.floor(previous*4))hit('rail')
  }
 }
 return {enable,stop,bed,hit,update,sync}
})()
