'use strict';
// Two stereo buffers are kept hot. The incoming title is scheduled on the
// AudioContext clock, so its fade does not depend on canvas frame rate.
const titles=['Gece Vardiyası','Son Vapur','Yağmur İzi','Neon Sokaklar','Cam Bahçe','Kitap Arası','Puslu Sular','İlk Işık'];
const lengths=[100,104,108,105,100,110,101.2,104];
class Soundtrack {
 constructor(){
  this.ac=null;this.buffers=new Map();this.mode=0;this.index=0;this.paused=true;this.pos=0;this.live=null;this.future=null;this.shuffled=false;this.muted=false;
  this.queue=[];this.voices=new Set();this.locks=0;this.mix=[.70,.55,.35,.45,.55,.52,.46,.46,.40,.37];this.master=.80;this.duckTo=0;this.token=0;this.fxToken=0;
 }
 makeGain(level,target){const g=this.ac.createGain();g.gain.value=level;g.connect(target);return g}
 unlock(){
  if(!this.ac){
   const AudioAPI=window.AudioContext||window.webkitAudioContext;
   if(!AudioAPI){notify('Bu tarayıcı Web Audio desteği sunmuyor.');return false}
   let a=this.ac=new AudioAPI();let master=this.main=this.makeGain(this.master,a.destination);
   this.bus=this.mix.map(()=>this.makeGain(0,master));this.acoustics();
   this.music=this.makeGain(1,this.bus[0]);
   this.loops={};this.update();this.prepareFX();this.presence=new SpatialPresence(this);
   this.maintain=setInterval(()=>this.schedule(),400);
  }
  if(this.ac.state!=='running')this.ac.resume().catch(()=>notify('Sesi açmak için oynat düğmesine dokun.'));
  return true;
 }
 load(id){
  if(this.buffers.has(id))return this.buffers.get(id);
  let p=(async()=>{
   let url='audio/'+id+'.mp3',bytes;
   if(window.bundle){const raw=atob(window.bundle[url].split(',')[1]);const arr=new Uint8Array(raw.length);for(let i=0;i<arr.length;i++)arr[i]=raw.charCodeAt(i);bytes=arr.buffer}
   else{let r=await fetch(url);if(!r.ok)throw Error(url);bytes=await r.arrayBuffer()}
   return this.ac.decodeAudioData(bytes)
  })().catch(e=>{this.buffers.delete(id);throw e});
  this.buffers.set(id,p);return p;
 }
 // Directional sources in the carriage. Speakers are slightly left of the
 // doors. Early wall reflections and the back wall have separate paths.
 pan(out,x){
  if(!this.ac.createStereoPanner)return out;
  const p=this.ac.createStereoPanner();p.pan.value=x;p.connect(out);return p
 }
 band(kind,f,q,out){
  const b=this.ac.createBiquadFilter();b.type=kind;b.frequency.value=f;b.Q.value=q;b.connect(out);return b
 }
 acoustics(){
  const a=this.ac,rail=this.bus[1];
  const pa=this.band('highpass',225,.65,this.band('lowpass',3950,.54,this.pan(this.bus[3],-.18)));
  this.pa=pa;
  for(let [ms,gain,side] of [[33,.13,.44],[68,.102,-.6],[109,.074,.58],[168,.046,-.29],[231,.024,.3]]){
   let d=a.createDelay(.5);d.delayTime.value=ms/1000;pa.connect(d);
   d.connect(this.band('lowpass',2650-ms*4,.5,this.makeGain(gain,this.pan(this.bus[3],side))))
  }
  this.doors=this.pan(this.bus[4],.5);
  this.traction=[[47,36,.042],[93,136,.013],[169,275,.004],[662,147,.006]].map(([low,span,level],n)=>{
   const o=a.createOscillator(),g=this.makeGain(0,this.pan(rail,[0,-.22,.21,.19][n]));
   o.frequency.value=low;o.connect(g);o.start();return {o,g,low,span,level}
  });
  this.passPan=this.pan(this.bus[2],.6);
  this.trackFilter=this.band('lowpass',4600,.58,rail);
  this.echo=this.makeGain(0,this.band('lowpass',1350,.65,this.pan(rail,.32)));
  let d=a.createDelay(.3);d.delayTime.value=.092;d.connect(this.echo);this.bore=d;
  this.lastJoint=-1;
  // Wind Acoustic Engine: a moving external pressure field, plus a quiet
  // cabin resonance path. A separate fader leaves music/rail levels intact.
  const out=this.bus[7];let pan,hrtf=false;
  try{pan=a.createPanner();pan.panningModel='HRTF';pan.distanceModel='inverse';pan.rolloffFactor=0;hrtf=true}
  catch{pan=a.createStereoPanner?a.createStereoPanner():a.createGain()}
  pan.connect(out);
  const direct=this.makeGain(0,pan),air=this.band('lowpass',700,.55,direct);
  const resonance=this.makeGain(0,out),bore=this.band('bandpass',145,.62,resonance);
  const delay=a.createDelay(.25);delay.delayTime.value=.078;direct.connect(delay);delay.connect(this.band('lowpass',420,.6,this.makeGain(.13,out)));
  this.windAcoustic={pan,hrtf,direct,air,resonance,bore};

 }
 prepareFX(){
  for(let [id,out] of [['rail',this.trackFilter],['platform',this.band('lowpass',420,.66,this.pan(this.bus[2],.38))],['rain',this.bus[2]],['wind',this.windAcoustic.air]])this.load(id).then(buf=>{
    let s=this.ac.createBufferSource(),g=this.makeGain(0,out);s.buffer=buf;s.loop=true;s.connect(g);s.start();this.loops[id]={s,g};
    if(id==='wind')g.connect(this.windAcoustic.bore);
    if(id==='rail'){
     g.connect(this.bore);
     const p=this.ac.createBufferSource(),f=this.makeGain(0,this.band('bandpass',620,.55,this.passPan));
     p.buffer=buf;p.loop=true;p.playbackRate.value=1.54;p.connect(f);p.start(0,4.3);this.rush=f
    }
  }).catch(()=>notify('Ortam kaydı açılamadı.'));
  for(let s of ['open','close'])this.load(s).catch(()=>{});
  this.prepareStop(ride.i)
 }
 prepareStop(i){if(this.ac)for(let id of ['next'+i,'here'+i])this.load(id).catch(()=>{})}
 smooth(g,v,t=.08){if(!g)return;let p=g.gain,now=this.ac.currentTime;p.cancelScheduledValues(now);p.setTargetAtTime(v,now,t)}
 update(){
  if(!this.ac)return;
  this.smooth(this.main,this.muted?0:this.master);
  this.mix.forEach((v,i)=>this.smooth(this.bus[i],(this.mode===1&&i===0||this.mode===2&&i!==0)?0:v));
  if(this.mode===2||!this.mix[3])this.restoreMusic()
 }
 apply(s,wet,paused){
  if(!this.ac)return;
  const {rail,rain,platform}=this.loops,now=this.ac.currentTime;
  const amt=paused?0:1,r=s.speed,k=s.tunnel;
  if(rail){
   this.smooth(rail.g,amt*(.016+r**.76*(.79+k*.12)),.17);
   rail.s.playbackRate.setTargetAtTime(.5+r*.5,now,.15);
   this.trackFilter.frequency.setTargetAtTime(1690+2720*r+1850*k,now,.31);
   this.smooth(this.echo,.22*k,.38);
   const p=limit((s.pass+640)/2620);
   this.smooth(this.rush,amt*.7*Math.sin(p*Math.PI)**.6,.28);
   if(this.passPan.pan)this.passPan.pan.setTargetAtTime(.86-1.72*p,now,.22);
   // Rail joints follow travel distance, even while braking.
   const joint=Math.floor((s.dist+41)/312);
   if(amt&&r>.25&&joint!==this.lastJoint){
    this.signal(now,84+r*20,.115,.029*r,this.bus[1]);
    this.signal(now+.09/r,77+r*19,.128,.024*r,this.bus[1])
   }
   this.lastJoint=joint;
  }
  const braking=s.t<0&&s.t>=-12?Math.sin(r*Math.PI)**.68:0;
  for(let [n,{o,g,low,span,level}] of this.traction.entries()){
   o.frequency.setTargetAtTime(low+span*r+(n===3?Math.sin(now*4)*1.7:0),now,.12);
   this.smooth(g,amt*level*(n===3?braking:(.09+.91*r**.55)*(r<1?1.12:.85)),.16)
  }
  if(rain)this.smooth(rain.g,amt*wet*(1-k*.92)*(.76+s.door*.26),.4);
  if(platform)this.smooth(platform.g,amt*(life.active.some(p=>p.v===s.v&&['wait','phone','chat','walk','sit'].includes(p.type))?1:0)*(.05*ease(1-s.to/550)*ease(s.from/530)+.20*s.door),.25);
  this.presence?.update(s,paused);
  if(this.loops.wind){
   const w=this.windAcoustic,p=wind.localStrength;
   const weather=wind.strength*wind.exposure*(1-k*.94),slip=wind.trainFlow;
   this.smooth(this.loops.wind.g,amt,.25);
   this.smooth(w.direct,amt*(weather*(.28+.69*s.door)+slip*.17)*(1-k*.55),.5);
   this.smooth(w.resonance,amt*(.07*weather+.21*slip*(.65+k*.35))*(1-s.door*.65),.5);
   w.air.frequency.setTargetAtTime(420+2100*s.door+weather*380+slip*170,now,.35);
   w.bore.frequency.setTargetAtTime(120+slip*100+k*35,now,.5);
   // Direction comes from the same smoothly varying vector as the debris.
   let x=wind.direction*5.8+1.8*s.door,z=-3.8;
   if(w.hrtf){
    if(w.pan.positionX){w.pan.positionX.setTargetAtTime(x,now,.35);w.pan.positionY.setTargetAtTime(.3,now,.35);w.pan.positionZ.setTargetAtTime(z,now,.35)}
    else w.pan.setPosition(x,.3,z)
   }else if(w.pan.pan)w.pan.pan.setTargetAtTime(limit(x/7,-1,1),now,.35);
   this.loops.wind.s.playbackRate.setTargetAtTime(.89+.20*p+.12*slip,now,.55);
  }
  if(this.duckTo&&now>=this.duckTo)this.restoreMusic();
 }
 restoreMusic(){this.duckTo=0;this.smooth(this.music,1,.28)}
 stopFX(){this.presence?.stop();this.fxToken++;for(const src of this.voices){try{src.stop()}catch{}}this.voices.clear();if(this.ac)this.restoreMusic()}
 signal(t,hz,d,vol,out=this.doors){
  let a=this.ac,o=a.createOscillator(),g=this.makeGain(0,out);o.type='sine';o.frequency.value=hz;o.connect(g);
  g.gain.linearRampToValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.start(t);o.stop(t+d+.02);this.voices.add(o);o.onended=()=>this.voices.delete(o);
 }
 async cue(key,i){
  if(!this.ac)return;
  if(key==='leave'){this.prepareStop(i);return}
  let a=this.ac,at=a.currentTime,stamp=this.fxToken;
  if(key==='warn'){for(let j=0;j<3;j++)this.signal(at+j*.49,850,.32,.085);return}
  let spoken=key==='here'||key==='next',arrival=key==='here';
  if(spoken&&(this.mode===2||this.mix[3]===0))return;
  if(key==='next'){this.signal(at,660,.5,.092,this.pa);this.signal(at+.21,880,.56,.074,this.pa)}
  try{
   let v=await this.load(spoken?key+i:key);
   if(stamp!==this.fxToken||a.currentTime-at>1.5)return;
   let s=a.createBufferSource(),g=this.makeGain(spoken?1.25:.78,spoken?this.pa:this.doors);
   s.buffer=v;s.connect(g);
   let start=a.currentTime+(key==='next'?.62:arrival?.1:0);
   if(spoken){this.smooth(this.music,.69,.16);this.duckTo=start+v.duration-.06;this.music.gain.setTargetAtTime(1,this.duckTo,.28)}
   s.start(start);this.voices.add(s);s.onended=()=>this.voices.delete(s)
  }catch{notify('Bir ses kaydı yüklenemedi.')}
 }
 get seconds(){return this.live?limit(this.ac.currentTime-this.live.start,0,this.live.buf.duration):this.pos}
 get duration(){return this.live?this.live.buf.duration:lengths[this.index]}
 decide(){
  if(!this.shuffled)return (this.index+1)%8;
  if(!this.queue.length){this.queue=titles.map((_,i)=>i).filter(i=>i!==this.index);for(let j=this.queue.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[this.queue[j],this.queue[k]]=[this.queue[k],this.queue[j]]}}
  return this.queue[0]
 }
 discard(node){if(!node)return;const now=this.ac.currentTime;
  node.g.gain.cancelScheduledValues(now);node.g.gain.setTargetAtTime(0,now,.025);
  try{node.src.stop(now+.13)}catch{}
 }
 playAt(index,buf,when,pos=0,rise=.24){
  let src=this.ac.createBufferSource(),g=this.makeGain(0,this.music);
  src.buffer=buf;src.connect(g);g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(1,when+rise);src.start(when,pos);
  return {index,buf,src,g,start:when-pos,end:when+buf.duration-pos}
 }
 async select(index,pos=0){
  if(!this.unlock())return;
  this.stopNodes();this.index=mod(index,8);this.pos=pos;this.paused=false;this.loading=true;let seq=++this.token;
  refresh();
  try{
   let buf=await this.load(this.index+1);if(seq!==this.token)return;
   this.live=this.playAt(this.index,buf,this.ac.currentTime,limit(pos,0,buf.duration-.05));this.loading=false;
   this.schedule();refresh()
  }catch(e){if(seq!==this.token)return;this.paused=true;this.loading=false;notify('Müzik açılamadı. Bağlantıyı kontrol edip tekrar oynat.');refresh()}
 }
 stopNodes(){this.token++;this.pending=false;this.loading=false;this.discard(this.live);this.discard(this.future);this.discard(this.tail);this.live=this.future=this.tail=null}
 toggle(){if(!this.paused)this.pause();else this.select(this.index,this.pos)}
 pause(){this.pos=this.seconds;this.stopNodes();this.paused=true;refresh()}
 skip(by){this.select(by>0?this.decide():this.index-1);if(this.shuffled&&by>0)this.queue.shift()}
 seek(pos){if(this.paused){this.pos=pos;refresh()}else this.select(this.index,pos)}
 remix(){this.shuffled=!this.shuffled;this.queue=[];if(this.live)this.select(this.index,this.seconds);refresh()}
 async schedule(){
  if(!this.live||this.paused)return;
  if(this.future&&this.ac.currentTime>=this.future.start){
   this.tail=this.live;this.live=this.future;this.future=null;this.index=this.live.index;this.pos=0;if(this.shuffled)this.queue.shift();refresh()
  }
  if(this.tail&&this.ac.currentTime>=this.tail.end)this.tail=null;
  if(this.future||this.pending)return;
  const seq=this.token,idx=this.decide(),live=this.live;
  const keep=new Set([this.index+1,idx+1]);
  for(let key of this.buffers.keys())if(typeof key==='number'&&!keep.has(key))this.buffers.delete(key);
  this.pending=true;
  try{
   const buf=await this.load(idx+1);
   if(seq!==this.token||!this.live)return;
   const a=this.ac.currentTime,end=live.end,fade=Math.max(.08,Math.min(4.8,end-a-.3)),at=Math.max(a,end-fade);
   live.g.gain.setValueAtTime(1,at);live.g.gain.linearRampToValueAtTime(0,at+fade);
   this.future=this.playAt(idx,buf,at,0,fade);this.pending=false
  }catch{if(seq!==this.token)return;setTimeout(()=>{if(seq===this.token)this.pending=false},4000)}
 }
}
