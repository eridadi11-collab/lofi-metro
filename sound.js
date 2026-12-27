'use strict';
// Two stereo buffers are kept hot. The incoming title is scheduled on the
// AudioContext clock, so its fade does not depend on canvas frame rate.
const titles=['Gece Vardiyası','Son Vapur','Yağmur İzi','Neon Sokaklar','Cam Bahçe','Kitap Arası','Puslu Sular','İlk Işık'];
const lengths=[100,104,108,105,100,110,101.2,104];
class Soundtrack {
 constructor(){
  this.ac=null;this.buffers=new Map();this.mode=0;this.index=0;this.paused=true;this.pos=0;this.live=null;this.future=null;this.shuffled=false;this.muted=false;
  this.queue=[];this.voices=new Set();this.locks=0;this.mix=[.78,.38,.29,.86];this.master=.80;this.duckTo=0;this.token=0;this.fxToken=0;
 }
 makeGain(level,target){const g=this.ac.createGain();g.gain.value=level;g.connect(target);return g}
 unlock(){
  if(!this.ac){
   const AudioAPI=window.AudioContext||window.webkitAudioContext;
   if(!AudioAPI){notify('Bu tarayıcı Web Audio desteği sunmuyor.');return false}
   let a=this.ac=new AudioAPI();let master=this.main=this.makeGain(this.master,a.destination);
   this.bus=[1,1,1,1].map(g=>this.makeGain(g,master));
   this.music=this.makeGain(1,this.bus[0]);
   this.loops={};this.update();this.prepareFX();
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
 prepareFX(){
  for(let [id,b] of [['rail',1],['platform',2],['rain',2]])this.load(id).then(buf=>{
    let s=this.ac.createBufferSource(),g=this.makeGain(0,this.bus[b]);s.buffer=buf;s.loop=true;s.connect(g);s.start();this.loops[id]={s,g};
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
  const {rail,rain,platform}=this.loops;
  const amt=paused?0:1;
  if(rail){this.smooth(rail.g,amt*(.05+s.speed**.8*(.64+s.tunnel*.27)),.17);rail.s.playbackRate.setTargetAtTime(.55+s.speed*.45,this.ac.currentTime,.15)}
  if(rain)this.smooth(rain.g,amt*wet*(1-s.tunnel*.83)*(.65+s.door*.34),.4);
  if(platform)this.smooth(platform.g,amt*s.door*(s.i===5?.57:1),.25);
  if(this.duckTo&&this.ac.currentTime>=this.duckTo)this.restoreMusic();
 }
 restoreMusic(){this.duckTo=0;this.smooth(this.music,1,.28)}
 stopFX(){this.fxToken++;for(const src of this.voices){try{src.stop()}catch{}}this.voices.clear();if(this.ac)this.restoreMusic()}
 signal(t,hz,d,vol){
  let a=this.ac,o=a.createOscillator(),g=this.makeGain(0,this.bus[1]);o.type='sine';o.frequency.value=hz;o.connect(g);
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
  if(key==='next'){this.signal(at,660,.5,.13);this.signal(at+.21,880,.56,.095)}
  try{
   let v=await this.load(spoken?key+i:key);
   if(stamp!==this.fxToken||a.currentTime-at>1.5)return;
   let s=a.createBufferSource(),g=this.makeGain(spoken?.86:.74,this.bus[spoken?3:1]);
   s.buffer=v;s.connect(g);
   let start=a.currentTime+(key==='next'?.62:arrival?.1:0);
   if(spoken){this.smooth(this.music,.32,.12);this.duckTo=start+v.duration-.06;this.music.gain.setTargetAtTime(1,this.duckTo,.28)}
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
