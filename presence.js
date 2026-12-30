'use strict';
// Binaural positioning, distance rolloff and early platform reflections.
// Each audible source is tied to one persistent visual actor.
const natureSlots={pigeon:0,sparrow:3,gull:6,crow:9,sweep:12,cricket:15};
const voiceBus=v=>v==='murmur'?5:v==='sweep'?9:v in natureSlots?8:6;
class SpatialPresence {
 constructor(snd){this.snd=snd;this.a=snd.ac;this.nodes=new Map();this.played=new Map();this.data=new Map();this.epoch=0;
  for(const id of ['murmur','catcall','dogcall','hencall','nature'])snd.load(id).then(b=>this.data.set(id,b)).catch(()=>{});
 }
 make(p){
  const a=this.a, out=this.snd.bus[voiceBus(p.voice)],gain=a.createGain();gain.gain.value=0;
  let pan,hrtf=false;
  try{pan=a.createPanner();pan.panningModel='HRTF';pan.distanceModel='inverse';pan.refDistance=1;pan.rolloffFactor=0;hrtf=true}
  catch{pan=a.createStereoPanner?a.createStereoPanner():a.createGain()}
  const filter=a.createBiquadFilter();filter.type='lowpass';filter.frequency.value=550;filter.Q.value=.6;
  filter.connect(gain);gain.connect(pan);pan.connect(out);
  const taps=[];
  const floor=[.75,1,.88,.93,.55,1.22,1.05,.68][p.i];
  for(const [seconds,vol] of [[.049,.17],[.126,.10],[.211,.067]]){
   const d=a.createDelay(.5),g=a.createGain();d.delayTime.value=seconds*floor;g.gain.value=vol*floor;
   filter.connect(d);d.connect(g);g.connect(gain);taps.push([d,g]);
  }
  const n={gain,pan,hrtf,filter,taps,source:null,id:p.id};this.nodes.set(p.id,n);return n
 }
 move(n,p,s){
  const a=this.a,now=a.currentTime,x=(p.screenX-245)/42,z=-(2.2+Math.max(0,225-p.y)/16),d=Math.hypot(x,z);
  const side=1/(1+Math.abs(p.screenX-539)/210);
  const open=p.v===s.v?s.door:0;
  // Bus is fully muffled through the carriage panels; opening the doors
  // creates a direct path. Farther along the platform, reflected sound dominates.
  const columns=[[180,575],[195,575],[197,580],[212,578],[274,488],[218,580],[205,521],[530]][p.i];
  const behindPillar=columns.some(c=>Math.abs(mod(p.localX,780)-c)<18);
  const occlusion=(.21+.79*open*side)*(behindPillar?.61:1);
  const atten=1/(1+(d/3.5)**1.65),base=p.voice==='murmur'?.72:p.voice==='cricket'?.32:p.voice==='sweep'?.48:.63;
  n.gain.gain.setTargetAtTime(base*atten*occlusion,now,.14);
  n.filter.frequency.setTargetAtTime((530+2450*open*side)*(behindPillar?.68:1),now,.17);
  if(n.hrtf){
   if(n.pan.positionX){n.pan.positionX.setTargetAtTime(x,now,.10);n.pan.positionY.setTargetAtTime(0,now,.12);n.pan.positionZ.setTargetAtTime(z,now,.10)}
   else n.pan.setPosition(x,0,z)
  }else if(n.pan.pan)n.pan.pan.setTargetAtTime(limit(x/6,-1,1),now,.12);
 }
 release(n){
  const now=this.a.currentTime;n.gain.gain.setTargetAtTime(0,now,.06);
  if(n.source)try{n.source.stop(now+.22)}catch{}
  setTimeout(()=>{for(const p of [n.filter,n.gain,n.pan,...n.taps.flat()])try{p.disconnect()}catch{}},300);
  this.nodes.delete(n.id)
 }
 stop(){this.epoch++;for(const n of this.nodes.values())this.release(n);}
 update(s,paused){
  const snd=this.snd;
  if(paused||snd.mode===2||snd.muted||!snd.master){if(this.nodes.size)this.stop();return}
  const candidates=[...life.active,...nature.active,...nature.sources].filter(p=>p.voice&&(p.voice==='murmur'||p.call)&&p.t>=-10&&p.t<28&&p.screenX>-230&&p.screenX<870&&snd.mix[voiceBus(p.voice)]>0)
    .sort((a,b)=>Math.abs(a.screenX-350)-Math.abs(b.screenX-350)).slice(0,world.level===0?3:5);
  const active=new Set(candidates.map(p=>p.id));
  for(const [id,n] of this.nodes)if(!active.has(id))this.release(n);
  for(const p of candidates){
   const kind=p.voice in natureSlots?'nature':p.voice==='murmur'?'murmur':({cat:'catcall',dog:'dogcall',hen:'hencall'}[p.voice]);
   const b=this.data.get(kind);if(!b)continue;
   let n=this.nodes.get(p.id);if(!n)n=this.make(p);this.move(n,p,s);
   let elapsed=p.t-p.start;if(elapsed<0||n.source)continue;
   let cycle=Math.floor(elapsed/p.gap),phase=elapsed-cycle*p.gap;
   const duration=p.voice==='murmur'?Math.min(2.7+p.seed*1.8,b.duration):p.voice in natureSlots?2.65:Math.min(2.0,b.duration);
   const key=p.id+':'+cycle;
   if(phase>duration-.3||this.played.has(key))continue;
   this.played.set(key,p.v);
   const src=this.a.createBufferSource(),fade=this.a.createGain(),now=this.a.currentTime;
   src.buffer=b;src.playbackRate.value=p.voice in natureSlots?1:.91+p.seed*.16;src.connect(fade);fade.connect(n.filter);
   const offset=p.voice in natureSlots?natureSlots[p.voice]:p.voice==='murmur'?Math.min(Math.max(0,b.duration-duration-.08),p.voiceOffset+(cycle%3)*1.53):0;
   const remaining=Math.min(duration-phase,b.duration-offset-phase);
   if(remaining<.2)continue;
   fade.gain.setValueAtTime(0,now);fade.gain.linearRampToValueAtTime(1,now+.18);fade.gain.setValueAtTime(1,now+Math.max(.18,remaining-.21));fade.gain.linearRampToValueAtTime(0,now+remaining);
   n.source=src;src.onended=()=>{n.source=null;try{src.disconnect();fade.disconnect()}catch{}};
   src.start(now,offset+phase);src.stop(now+remaining+.025);
  }
  for(const [key,v] of this.played)if(v!==s.v&&v!==s.pv)this.played.delete(key);
 }
}
