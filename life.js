'use strict';
// One persistent population per station visit. No position modulo, no screen-based
// spawning, no reset at door/arrival boundaries. Platform coordinates are in pixels.
class PlatformLife {
 constructor(random=Math.random){this.random=random;this.visits=new Map();this.active=[]}
 make(i,v,arrival,w){
  const rand=this.random,range=(a,b)=>a+(b-a)*rand(),pick=a=>a[Math.floor(rand()*a.length)];
  let id=0,actors=[];
  const add=(type,x,y,more={})=>actors.push({id:v+':'+id++,type,x,y,i,v,seed:rand(),...more});
  const hour=w.time,late=hour<5||hour>=23,peak=(hour>=7&&hour<10)||(hour>=16&&hour<20);
  const emptyChance=(i===5?.29:.09)+(late?.13:0);
  if(rand()>emptyChance){
   let count=Math.max(1,Math.round(([3,4,5,4,3,2,4,3][i])*(late?.56:peak?1.32:1)));
   count=Math.min(6,count);
   const tiles=[0,780],walkStyle=rand()<.5?0:1;
   for(const tile of tiles){
    // A small number of fixed waiting, talking and phone-reading people.
    const places=[116,260,530,668].sort(()=>rand()-.5);
    let left=count;
    if(left>=2&&rand()<.52){
     const x=tile+places.pop();
     add('chat',x-21,216,{k:0,mirror:false,voice:'murmur',start:range(-9,1),gap:range(7,12),voiceOffset:range(0,9)});
     add('chat',x+22,217,{k:4,mirror:false,voice:'murmur',start:range(-4,6),gap:range(8,15),voiceOffset:range(14,22)});left-=2;
    }
    for(let j=0;j<left;j++){
     let x=tile+(places.pop()??range(90,690)),phone=rand()<.27;
     add(phone?'phone':'wait',x,215+(j%2)*3,{k:phone?(rand()<.5?0:1):pick([0,2,3,5,6,7]),mirror:rand()<.36,
      ...(phone&&rand()<.55?{voice:'murmur',start:range(-8,4),gap:range(9,17),voiceOffset:range(0,22)}:{})});
    }
    if(rand()<.53){
     const bench=[387,390,390,375,375,363,370,375][i];
     add('sit',tile+bench+range(-22,25),[195,202,199,198,198,197,198,200][i],{k:rand()<.5?2:3,mirror:rand()<.5});
    }
    if(rand()<.83){
     const direction=rand()<.5?-1:1,speed=range(22,37);
     add('walk',tile+range(95,690),217,{direction,speed,k:tile?1-walkStyle:walkStyle,stopAt:range(5,16),rest:0});
    }
   }
  }
  // Mutually exclusive encounter, roll once per visit. Weather controls shelter
  // position and speed, not the advertised encounter odds.
  const animalRoll=rand(),garden=i===4||i===7;
  const kind=animalRoll<.08?'cat':animalRoll<.12?'dog':garden&&animalRoll<.13?'hen':null;
  if(kind){
   const direction=rand()<.5?-1:1,wet=w.kind==='rain'||w.kind==='snow';
   add(kind,range(215,625),wet?204:211,{direction,speed:range(kind==='dog'?15:8,kind==='dog'?24:kind==='cat'?17:12)*(wet?.8:1),
    stopAt:range(3,10),rest:range(2.3,7),voice:kind,start:range(2,12),gap:100,voiceOffset:0,call:rand()<.36});
  }
  const employeeRoll=rand(),worker=employeeRoll<.075?'cleaner':employeeRoll<.13?'guard':employeeRoll<.18?'attendant':null;
  if(worker){
   const k={cleaner:0,guard:1,attendant:2}[worker],x=range(250,650),direction=rand()<.5?-1:1;
   add('worker',x,209,{k,job:worker,mirror:rand()<.5, ...(worker==='guard'?{direction,speed:range(15,23),stopAt:100,rest:0}:worker==='cleaner'?{voice:'sweep',start:range(2,5),gap:range(8,13),call:true}: {})});
  }
  return {i,v,arrival,actors};
 }
 sync(s,clock,w){
  let visits=[];
  if(s.from<1750)visits.push([s.prev,s.pv,s.prevTime,-s.from-170]);
  if(s.to<1300)visits.push([s.i,s.v,s.arrivalTime,s.to-170]);
  this.active=[];
  for(const [i,v,arrival,origin] of visits){
   if(!this.visits.has(v))this.visits.set(v,this.make(i,v,arrival,w));
   const visit=this.visits.get(v),t=clock-visit.arrival;
   for(const a of visit.actors){
    let x=a.x,distance=0,moving=false,velocity=0,gait=0;
    if(a.direction){
     if(a.type==='walk'||a.type==='worker'){
      const move=walkingMotion(a,t+13);
      x=move.x;distance=move.distance;velocity=move.velocity;moving=velocity>.15;gait=move.gait;
     }else{
      const age=Math.max(0,t+13),pause=a.stopAt+13;
      const motionAge=age-Math.min(a.rest,Math.max(0,age-pause));
      const raw=a.x+a.direction*a.speed*motionAge;
      x=Math.max(35,Math.min(1525,raw));distance=Math.abs(x-a.x);
      moving=age>0&&!(age>=pause&&age<pause+a.rest)&&raw>35&&raw<1525;
     }
    }
    // Offscreen paths stop at the ends of the physical platform.
    this.active.push({...a,t,localX:x,screenX:origin+x,origin,distance,moving,velocity,gait});
   }
  }
  for(let v of this.visits.keys())if(v!==s.v&&v!==s.pv)this.visits.delete(v);
  return this.active;
 }
}
const life=new PlatformLife();
// Integrated smoothstep velocity: both speed and acceleration change
// continuously. A walker normally does not pause. At a planned stop or the
// end of the platform, brake over a natural short step and retain gait phase.
function walkingMotion(a,age){
 const speed=a.speed,ramp=.92,brake=.92;
 const maxDistance=a.direction===1?1525-a.x:a.x-35;
 const easeInt=u=>u*u*u-.5*u*u*u*u;
 const rise=t=>t<=0?0:t<ramp?ramp*easeInt(t/ramp):t-ramp/2;
 const fall=t=>t<=0?0:t<brake?brake*(t/brake-easeInt(t/brake)):brake/2;
 const shift=(t,start)=>t-start;
 const E=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};
 let t=Math.max(0,age),d=rise(t),v=E(t/ramp);
 if(a.rest>0){
  const stop=a.stopAt+13-brake;
  const u=shift(t,stop);
  if(u>0){const startD=rise(stop),resume=u-brake-a.rest;
   d=startD+fall(u)+rise(resume);v=1-E(u/brake)+E(resume/ramp);
  }
 }
 let dist=d*speed,velocity=v*speed;
 // Soft approach to the physical endpoint instead of an abrupt clamp.
 const buffer=brake*speed;
 const edge=maxDistance-buffer/2;
 if(dist>edge&&edge>0){
  const q=Math.min(brake,(dist-edge)/speed);
  dist=edge+fall(q)*speed;velocity*=1-E(q/brake);
 }
 if(dist>=maxDistance){dist=maxDistance;velocity=0}
 const gait=dist/(a.type==='worker'?34:36);
 return {x:a.x+a.direction*dist,distance:dist,velocity,gait};
}
if(typeof module!=='undefined')module.exports={PlatformLife,walkingMotion};
