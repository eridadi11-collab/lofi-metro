'use strict';
// A single world clock drives motion, reflections, weather and time of day.
// All positions are rounded at the last step, never in the integrator.
const dayNames=['Gece','Şafak','Gündüz','Gün batımı'];
const weatherNames={auto:'Hat boyunca',clear:'Açık',rain:'Yağmur',snow:'Kar',fog:'Sis'};
const world={time:23,rain:0,snow:0,fog:0,kind:'clear',light:[1,0,0,0],sun:0,travel:0,
 level:1,started:false,fps:30,slow:0,quality:1,check:0,frames:0,drift:0,elapsed:0};
function atmosphere(s,delta){
 const q=prefs.time, a=world,pr=prefs.quality; a.windDelta=delta;
 const hour=q==='local'?((Date.now()-new Date().getTimezoneOffset()*60000)/3600000)%24:
  q==='auto'?mod(23+a.elapsed/30,24):[0,6,13,18.8][Number(q)];
 let g=[0,0,0,0];
 for(let [start,end,x,y] of [[0,4,0,0],[4,6,0,1],[6,8.5,1,2],[8.5,16,2,2],[16,18.8,2,3],[18.8,21,3,0],[21,24,0,0]]){
  if(hour<start||hour>=end)continue;
  let v=ease((hour-start)/(end-start));g[x]+=1-v;g[y]+=v;break
 }
 const route=['snow','clear','rain','rain','clear','snow','fog','clear'];
 const n=Math.floor((a.elapsed+21)/72);
 const event=(n*17+s.i*5+Math.floor(a.elapsed/720))%11;
 let kind=prefs.weather==='auto'?(event===2?'rain':event===3?'fog':event===7?'snow':route[s.i]):prefs.weather;
 const hold=ride.paused&&a.config===prefs.time+prefs.weather;
 const k=a.started&&!ride.paused?(1-Math.exp(-delta*1.8)):1, fog=kind==='fog'?.61:kind==='snow'?.155:kind==='rain'?.075:0;
 const r=a.started&&!ride.paused?(1-Math.exp(-delta*(prefs.weather==='auto'?.29:1.44))):1;
 if(!hold){
  a.light=a.light.map((v,i)=>v+(g[i]-v)*k);
  a.time=hour;a.kind=kind;a.config=prefs.time+prefs.weather;
  a.rain+=((kind==='rain'?1:0)-a.rain)*r;
  a.snow+=((kind==='snow'?1:0)-a.snow)*r;
  a.fog+=(fog-a.fog)*r;
  a.sun=a.light[2]+a.light[1]*.63+a.light[3]*.33;
 }
 if(!ride.paused)a.drift+=delta*s.speed*(ride.started?1:.07);
 if(ride.started&&!ride.paused)a.elapsed+=delta;
 a.started=true;
 const limitFPS=+prefs.fps;
 if(pr!==a.pr||limitFPS!==a.limitFPS){
  a.pr=pr;a.limitFPS=limitFPS;a.level=({eco:0,balanced:1,cinema:2})[pr];a.quality=a.level;
  a.fps=limitFPS;a.check=0;a.frames=0;a.slow=0
 }
 // Back off only after two sustained slow intervals. Recover one tier at a time.
 a.check+=delta;a.frames++;
 if(a.check>3){
  const ratio=a.frames/(a.check*a.fps);
  if(ratio<.74){
   if(++a.slow>=2){a.fps=a.fps===60?30:15;a.level=Math.max(0,a.level-1);a.slow=0}
   a.good=0
  }else{
   a.slow=0;
   if(ratio>.92&&a.fps<limitFPS&&(a.good=(a.good||0)+1)>=8){
    a.fps=Math.min(limitFPS,a.fps*2);a.level=Math.min(a.quality,a.level+1);a.good=0
   }
  }
  a.check=0;a.frames=0
 }
}
let seedRain=17348;
const sample=()=>((seedRain=Math.imul(1664525,seedRain)+1013904223>>>0)/4294967296);
const drops=Array.from({length:414},()=>[sample()*640,sample()*202,sample(),sample(),sample()]);
const spark=Array.from({length:171},()=>[sample()*696,sample(),sample(),sample()]);
function sprite(k,x=0,y=0,a=1){
 if(!images[k]||a<.003)return;
 ctx.globalAlpha=limit(a);ctx.drawImage(images[k],Math.round(x),Math.round(y));ctx.globalAlpha=1
}
function tile(k,x,y=0,a=1){
 let img=images[k];if(!img||a<.003)return;
 for(let u=-mod(Math.round(x),img.width);u<640;u+=img.width)sprite(k,u,y,a)
}
function rect(c,x,y,w,h,a=1){
 if(a<.003)return;ctx.globalAlpha=limit(a);ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h);ctx.globalAlpha=1
}
function crop(name,sx,sy,sw,sh,x,y,w,h,alpha=1){
 if(!images[name]||alpha<=0)return;ctx.globalAlpha=limit(alpha);
 ctx.drawImage(images[name],sx,sy,sw,sh,Math.round(x),Math.round(y),Math.round(w),Math.round(h));ctx.globalAlpha=1
}
function outside(s,t){
 const m=s.dist,a=world,y0=53,offset=m*.033-41;
 const day=a.sun,shade=1-.52*day;
 const district=[0,2,3,4,5].includes(s.i),park=s.i===0||s.i===4;
 const speed=park?.43:.39;
 // The ends of the street are fixed coordinates along the line. A stone
 // abutment crosses the window as the city starts or ends, without dissolves.
 const entry=Math.round(640-(s.from-120)*speed);
 const exit=Math.round((s.to-100)*speed);
 const left=Math.max(0,entry),right=Math.min(640,exit);
 if(!district||left>0||right<640){
  let weight=0;
  for(let i=0;i<4;i++){
   const v=a.light[i];if(v<.002)continue;
   weight+=v;tile('bay'+i,offset,y0,v/weight)
  }
  if(a.level>0){
   for(let j=0;j<(a.level===2?171:112);j++){
    let [u,v,r,z]=spark[j],x=mod(u-offset,696),b=.5+.5*Math.sin(t*(1+r*3)+u);
    if(x>640)continue;
    rect(r>.43?'#ffce98':'#d2f2ff',x,y0+149+v*26,1+Math.floor(4*r),1,b*.67);
    if(r<.68)rect('#ffe0a1',x,y0+104+v*41,1+Math.floor(z*2),1,ease(Math.sin(t*.39+u)*2)*.8*shade);
    if(v<.27)rect('#fff1cf',x,60+v*124,1,1,b*b*.76*(1-day))
   }
  }
  if(a.level&&wind.localStrength>.10)for(let j=0;j<30;j++){
   const [u,v,r,z]=spark[j];const x=mod(u-offset+wind.precipOffset*.16*(.2+r),696);
   const y=223+Math.floor(v*11),pulse=.35+.65*Math.sin(j*17+t*(.43+wind.strength*.75))**2;
   rect(day>.5?'#adcbd0':'#c6aec7',x,y,2+Math.floor(z*6),1,wind.localStrength*pulse*.16)
  }
  // Ferries and distant gulls move independently of the tracks.
  let boat=mod(373-m*.064-t*3.6,1070)-100;
  if(boat<640)sprite('ferry',boat,180+Math.sin(t*1.8)*.72);
  if(a.level>0)for(let j=0;j<4;j++){
   let x=mod(528+12*j-m*.029-19*t,970),y=84+Math.sin(t*.36+j)*3+Math.abs(j-2)*4;
   if(x>637)continue;
   crop('walk',Math.floor(mod(t*8+j,4))*40,656,40,40,x-5,y-5,10,10,.72)
  }
  // Events are picked once per leg, not once per frame.
  if(s.special<2&&s.eventTime>=0&&s.eventTime<13){
   const progress=s.eventTime/13,x=661-progress*708;
   if(s.special===0){
    const y=84-22*progress;
    for(let i=0;i<7;i++)rect('#d6e6f8',x+i*4,y+i*.14,4,1,.24-i*.03);
    rect('#414252',x-1,y-1,7,2);rect('#1b2236',x+3,y-3,2,2);
    if(Math.sin(t*7)>.35)rect('#ff9059',x+5,y-1,2,1)
   }else{
    for(let j=0;j<7;j++){
     let y=81+Math.sin(2*t+j)*4+Math.abs(3-j)*6,b=x+j*11;
     let up=Math.round(Math.cos(6*t+j)*2);
     rect('#121928',b,y,4,1);rect('#302c30',b-2,y+up,2,1);rect('#302c30',b+4,y+up,2,1)
    }
   }
  }
  if([0,2,6,7].includes(s.i))tile('bridge',m*.15+460,7,.89);
  }
 if(district&&right>left){
   const k=park?'park':'block';
   ctx.save();ctx.beginPath();ctx.rect(left,39,right-left,205);ctx.clip();
   const bright=ease((day-.34)/.53);
   if(bright<.998)tile(k,m*speed,39);
   tile(k+'Day',m*speed,39,bright);
   rect(park?'#ebd497':'#c6dbf4',0,39,640,205,day*.053);
   if(park&&a.level)windFoliage('park',m*speed,39,bright);
   wetStreet(m,t,park);
   if(!park){
    livingWindows(m,t,bright);
    for(let i=0;i<4;i++){
     let x=mod(829+i*392-m*.61-t*(65+i*7),1841)-110;
     if(x<640){crop('cars',0,i*48,94,48,x,185,81,42);sprite('flare',x-59,163,.32)}
    }
    if(a.level&&bright<.6)for(let i=0;i<17;i++){
     let x=mod([51,105,160,231,314,357,414,518,564,615,741,780,849,128,399,312,226][i]-m*speed,866);
     if(x<640)sprite('flare',x-66,(i%2?74:128),(.11+.11*Math.sin(i*2.7+t*.4)))
    }
   }
   for(let x of [entry,exit-13]){
    if(x>640||x<-13)continue;
    rect('#1a1d24',x,39,13,205);rect('#41414a',x+1,39,6,205);rect('#a28668',x+1,39,1,205);
    for(let y=55;y<239;y+=16)rect('#232530',x,y,12,1)
   }
   ctx.restore()
 }
 if(a.fog>.005){
  rect('#bdcbd9',0,40,640,215,a.fog*(.67+.09*Math.sin(t*.32)));
  if(a.level)for(let i=0;i<11;i++){
   const x=mod(139*i-t*5-m*.09,950)-240;
   let g=ctx.createRadialGradient(x,148,0,x,148,156);
   g.addColorStop(0,'#cfd5dc');g.addColorStop(1,'#e8f3ff00');
   rect(g,x-157,32,314,210,a.fog*(.21+.11*Math.sin(t*.2+i)))
  }
 }
 if(a.rain>.01||a.snow>.01){
  rect('#243149',0,38,640,214,a.rain*.23);
  for(let j=0;j<[100,220,414][a.level];j++){
   let [u,y,z,v,r]=drops[j];
   if(z<a.rain){
    let b=mod(y+t*(82+r*71),192),x=mod(u-a.drift*(60+v*36)+wind.precipOffset*(.55+r*.45),640);
    const slant=Math.round(wind.velocity/9-s.speed*2.4);
    rect('#cae6f2',x,b+49,1,3,.31*a.rain);rect('#cce2f7',x-slant,b+46,1,3,.21*a.rain)
   }
   if(z<a.snow){
    let x=mod(u-a.drift*(16+v*56)+wind.precipOffset*(.8+v*.5)+Math.sin(r*75+t*(.8+wind.gust))*5,640), b=mod(y+t*(13+r*21),194);
    let w=v>.87?2:1;rect('#f4fafb',x,b+48,w,w,(.48+v*.52)*a.snow)
   }
  }
 }
 tile('rail',m*.93+24,0,.94);
}
function pedestrian(k,x,y,height,t,walk=false,mirror=false,phase=null){
 const w=walk?68:44,scale=height/96;
 if(x<-44||x>684)return;
 const f=walk?Math.floor(mod(phase==null?t*10.2:phase,10)):0, sx=walk?f*68:k*44,sy=walk?k*96:0;
 const name=walk?'walk':'folk';
 const dx=walk?0:Math.round(.56*Math.sin(.91*t+k));
 ctx.save();ctx.translate(Math.round(x),Math.round(y));if(mirror)ctx.scale(-1,1);
 rect('#0d0f17',-17,-1,34,3,.58);
 if(world.level){
  ctx.save();ctx.beginPath();ctx.rect(-45,0,90,Math.max(0,224-y));ctx.clip();ctx.scale(1,-.54);crop(name,sx,sy,w,96,-w*scale/2,-height,w*scale,height,.05+.18*nature.wet);ctx.restore()
 }
 if(walk)crop(name,sx,sy,w,96,-w*scale/2,-height,w*scale,height);
 else{
  const top=Math.round(55*scale);
  const breeze=Math.round(wind.direction*wind.localStrength*Math.sin(t*2.6+k)*.95);
  crop(name,sx,sy,w,55,-w*scale/2+dx+breeze,-height,w*scale,top);
  crop(name,sx,sy+55,w,41,-w*scale/2,-height+top,w*scale,height-top)
 }
 ctx.restore()
}
// Distance-driven 2D skeletal gait. Stance foot travels at the negative root
// velocity; the other foot swings forward on a smooth arc. The torso is painted.
function walkLegs(p,alpha=1){
 const weight=limit(p.velocity/Math.max(1,p.speed)*2.4);
 const phase=mod(p.gait,1),bob=Math.round((1-Math.cos(phase*4*Math.PI))*.48*weight);
 const female=p.k===1,hipY=63+bob;
 for(let j=0;j<2;j++){
  const q=mod(phase+j*.5,1),contact=.56,span=36*contact;
  let footX,footY;
  if(q<contact){footX=-span/2+36*q;footY=91}
  else {const u=(q-contact)/(1-contact);footX=span/2-span*ease(u);footY=91-Math.sin(Math.PI*u)*7}
  footX*=weight;footY=91+(footY-91)*weight;
  const hx=j?1:-1, dx=footX-hx,dy=footY-hipY,d=Math.min(29.8,Math.hypot(dx,dy)),a=14.8,b=16.0;
  const k=(a*a-b*b+d*d)/(2*d),h=Math.sqrt(Math.max(0,a*a-k*k)),kx=hx+dx/d*k-dy/d*h,ky=hipY+dy/d*k+dx/d*h;
  const base=female?(j?'#343237':'#27292e'):(j?'#272d3a':'#1d2430'),lit=female?(j?'#4c4548':'#39363a'):(j?'#363c49':'#2c3240');
  ctx.save();ctx.globalAlpha=alpha;ctx.lineJoin='round';ctx.lineCap='butt';
  ctx.strokeStyle=base;ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(Math.round(hx),hipY);ctx.lineTo(Math.round(kx),Math.round(ky));ctx.lineTo(Math.round(footX),Math.round(footY));ctx.stroke();
  ctx.strokeStyle=lit;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(Math.round(hx-2),hipY+1);ctx.lineTo(Math.round(kx-2),Math.round(ky));ctx.lineTo(Math.round(footX-2),Math.round(footY-1));ctx.stroke();
  ctx.fillStyle=j?'#32292a':'#222027';ctx.fillRect(Math.round(footX)-7,Math.round(footY),10,3);ctx.fillStyle='#555052';ctx.fillRect(Math.round(footX)-7,Math.round(footY)+2,10,1);ctx.restore();
 }
 return bob;
}
function walkingSprite(p,t){
 const x=p.screenX,y=p.y,phase=mod(p.gait,1),female=p.k===1,weight=limit(p.velocity/Math.max(1,p.speed)*2.4);
 const f=female?Math.floor(phase*12):Math.floor(phase*10);
 const srcX=f*(female?64:68),srcY=female?192:0,w=female?64:68;
 // Paint only torso and coat; skeletal legs replace malformed sprite legs.
 const cut=female?67:65;
 ctx.save();ctx.translate(Math.round(x),Math.round(y));if(p.direction===1)ctx.scale(-1,1);
 rect('#0d0f17',-17,-1,34,3,.52);
 function body(alpha){
  ctx.save();ctx.translate(0,-96);
  const bob=walkLegs(p,alpha);
  crop('walk',srcX,srcY,w,cut,-w/2,bob*weight,w,cut,alpha);
  ctx.restore();
 }
 if(world.level&&nature.wet>.06){ctx.save();ctx.beginPath();ctx.rect(-45,0,90,Math.max(0,224-y));ctx.clip();ctx.scale(1,-.48);body(.04+.17*nature.wet);ctx.restore()}
 body(1);ctx.restore()
}
function station(i,x,t,visit){
 const plate='stop'+i;
 if(!images[plate])return;
 const w=images[plate].width;
 // A fixed platform coordinate system survives the switch from arrival to departure.
 const origin=Math.round(x-170);
 for(let j=0;j<2;j++){
  let left=origin+j*w;
  if(left>640||left+w<0)continue;
  sprite(plate,left,43);
  const center=left+390;
  if(world.sun>0)rect(i===7?'#ffcc76':'#b6d7ff',left,43,w,284,world.sun*(i>=4&&i!==5?.105:.044));
  if(world.level){
   for(let z of [92,286,491,688]){
    if(left+z<-64||left+z>704)continue;
    const k=.12+.07*Math.sin(t*1.28+z+i);
    sprite('flare',left+z-66,38,k);sprite('flare',left+z-66,175,k*.52)
   }
  }
  if(i===2)for(let u=0;u<19;u++){
    let x1=left+233+u*23;
    rect('#bddef6',x1,97+mod(t*24+u*39,65),1,5,.34)
  }
  if((i===4||i===7)&&world.level)windFoliage(plate,-left,43,0);
  wetPlatform(i,left,t);
  crop('boards',0,120*i+20,226,100,center-113,35,226,100);
  if(j===0){rect('#18191f',left,43,9,285);rect('#8d7560',left+6,48,1,273)}
 }
 // Behind the frontmost platform actors, without putting debris in the carriage.
 renderWindDebris(visit,false);
 renderNature(visit,false);
 // People and animals are drawn exactly once, after both platform tiles.
 for(const p of life.active.filter(a=>a.v===visit).sort((a,b)=>a.y-b.y)){
  const x=p.screenX,y=p.y;
  if(x<-48||x>688)continue;
  if(p.type==='worker'){renderWorker(p,t)}else if(p.direction&&p.type!=='walk'){
   const row={cat:0,dog:1,hen:2}[p.type];
   const frame=p.moving?(row===2?[0,1,3,1][Math.floor(p.distance/4)%4]:Math.floor(p.distance/5)%4):(row===2?2:0);
   ctx.save();ctx.translate(Math.round(x),y);if(p.direction===1)ctx.scale(-1,1);
   rect('#181820',-17,-1,34,3,.48);
   if(world.level){ctx.save();ctx.scale(1,-.48);crop('animals',frame*64,row*40,64,40,-32,-40,64,40,.18);ctx.restore()}
   crop('animals',frame*64,row*40,64,40,-32,-40,64,40);ctx.restore();
  }else if(p.type==='walk'){
   walkingSprite(p,t);
  }else if(p.type==='phone'||p.type==='sit'){
   ctx.save();ctx.translate(Math.round(x),y);if(p.mirror)ctx.scale(-1,1);
   rect('#12141b',-11,-1,22,2,.36);
   if(world.level&&p.type!=='sit'){ctx.save();ctx.scale(1,-.45);crop('people',p.k*64,0,64,96,-32,-96,64,96,.18);ctx.restore()}
   crop('people',p.k*64,0,64,96,-32,-96,64,96);
   ctx.restore();
  }else pedestrian(p.k,x,y,89-(p.k%3)*3,t+p.seed*31,false,p.mirror);
 }
 renderWindDebris(visit,true);
 // Physical platform end pillar stays in front of the actors.
 if(origin>-9&&origin<640){rect('#18191f',origin,43,9,285);rect('#8d7560',origin+6,48,1,273)}

}
function windowClip(slide){
 ctx.beginPath();
 for(let [x,y,w,h] of [[29,59,381,170],[Math.max(452,462-slide),68,Math.max(0,Math.min(65,75-slide)),161],[551+slide,68,Math.max(0,Math.min(65,75-slide)),161]]){
  if(!w)continue;
  if(ctx.roundRect)ctx.roundRect(x,y,w,h,Math.min(8,w/2));else ctx.rect(x,y,w,h)
 }
 ctx.clip()
}
function glass(s,t,slide){
 const a=world;
 ctx.save();windowClip(slide);
 const reflection=.47+.55*s.tunnel-.24*a.sun;
 sprite('glass',29,59,reflection);
 rect('#4a6594',25,55,600,180,.035+.051*s.tunnel);
 for(let [x,w] of [[469-slide,47],[556+slide,49]])rect('#ffddb1',x,77,w,2,reflection*.19);
 if(s.tunnel>.02||a.level===2){
  let op=.11*s.tunnel+.025;
  crop('cabin',25,240,378,72,29,168,381,81,op);
  crop('cabin',25,240,378,72,446,168,180,81,op);
  for(let x of [52,114,333,395])sprite('strap',x+4,62,op)
 }
 if(a.rain>.015){
  const v=a.rain;
  for(let j=0;j<[96,193,312][a.level];j++){
   let [x0,y0,z,seed,r]=drops[j];
   if(r>v)continue;
   // Small beads stay on the glass. Larger rivulets stop, then overcome
   // surface tension. Stick-slip motion stays fixed to the moving door.
   const run=seed>.72,speed=(1.1+z*5.2),cycle=t*speed/19+r*7;
   const descent=run?19*(Math.floor(cycle)+ease(mod(cycle,1)*1.6)):0;
   const y=mod(y0+descent,194);
   let x=x0-(run?y*.054:0)+Math.round(Math.sin(y*.31+r*11));
   if(x>450)x+=x<539?-slide:slide;
   const u=55+y;
   rect('#091320',x,u,run?2:1,run?3:2,.5*v);
   rect('#d4e5ed',x,u+1,1,1,(.36+seed*.39)*v);
   if(run){rect('#cee3ef',x+1,u-6,1,6,.15*v);rect('#ffe6ba',x+1,u,1,1,.53*v)}
  }
 }
 if(a.snow>.05)for(let j=0;j<125;j++){
  let [u,,z,v]=drops[j]; if(u>450)u+=u<539?-slide:slide;rect('#deedf9',u,228-v*3,1+Math.floor(z*4),2,a.snow*.53)
 }
 ctx.restore()
}
function kitten(s,t){
 let k=0;
 const look=s.t>=-.6&&s.t<12.2&&[1,3,4,6,7].includes(s.i);
 if(look){
  const q=s.t+.6;
  k=q<.18?1:q<.76?2:q<1.14?3:q<3.7?4:q<6.82?5:q<8?4:q<8.63?3:q<9.8?2:0
 }else if(mod(t+4,29)<.51||s.t>=-11.9&&s.t<-11.5)k=1;
 else if(mod(t,47)>44&&mod(t,47)<45.35)k=2;
 const breath=Math.round(.5+.5*Math.sin(t*1.62));
 rect('#0e0e14',66,299,68,3,.67);
 // The hindquarters rise with the breath. Front paws remain planted.
 crop('cat',80*k,0,80,23,59,260-breath,80,23+breath);
 crop('cat',80*k,23,80,20,59,283,80,20)
}
function draw(s){
 const t=ride.clock,m=s.dist,slide=Math.round(87*s.door),a=world;
 const sway=prefs.sway&&ride.started?s.speed:0;
 const bounce=Math.round((.59*Math.sin(t*1.38)+.19*Math.sin(t*3.32))*sway);
 ctx.save();ctx.fillStyle='#100e18';ctx.fillRect(0,0,640,360);ctx.translate(0,bounce);
 life.sync(s,t,a);
 // Wind simulation is monotonic per visit, even when the frame rate changes.
 wind.step(s,a.windDelta||0,a,prefs.wind||'auto',ride.started,ride.paused,t);
 nature.update(s,a.windDelta||0,a,t,ride.started,ride.paused);
 const near=s.to<812||s.from<1396;
 const covered=(s.to<=170&&images['stop'+s.i])||(s.from<=750&&images['stop'+s.prev]);
 if(!covered&&s.tunnel<.999)outside(s,t);
 if(s.tunnel>.001)tile(s.i%2===1?'tunnel':'tunnelDay',m*.91,44,s.tunnel);
 if(s.pass>-640&&s.pass<1980)sprite(s.extra||s.special===4?'expressDay':'express',-s.pass,48);
 if(s.from<1396)station(s.prev,-s.from,t,s.pv);
 if(s.to<812)station(s.i,s.to,t,s.v);
 if(s.from<1750)renderNature(s.pv,true);
 if(s.to<1500)renderNature(s.v,true);
 ctx.restore();
 ctx.save();ctx.beginPath();ctx.rect(452,50,174,276);ctx.clip();
 sprite('left',452-slide,50);sprite('right',539+slide,50);ctx.restore();
 sprite('cabin');glass(s,t,slide);
 kitten(s,t);
 // Soft moving directional light following the shutters and the platform.
 if(a.sun>0||s.tunnel>.01){
  let warm=a.light[3]+a.light[1];
  rect('#10101d',0,0,640,360,.11*s.tunnel);
  const sun=a.sun*(1-s.tunnel);
  if(sun>.001){
   let l=ctx.createLinearGradient(0,224,0,341);
   l.addColorStop(0,'#fffffb00');l.addColorStop(.27,warm>.32?'#ffb25a':'#cae5ef');l.addColorStop(1,'#fffff200');
   rect(l,13,224,410,121,sun*.19);rect('#ffedcb',0,0,640,50,sun*.065);
   rect('#ffdcad',425,231,215,114,sun*.054)
  }
 }
 if(a.level&&s.speed>.02){
  let p=mod(143-m*(s.tunnel>.5?.91:.93),s.tunnel>.5?199:465);
  let amount=s.speed*(near?.042:.086)*(1-.54*a.sun);
  let light=ctx.createLinearGradient(p-140,0,p+100,0);
  light.addColorStop(0,'#ef992600');light.addColorStop(.56,'#ffab52');light.addColorStop(1,'#fba13000');
  rect(light,p-140,0,240,360,amount);rect(light,p-140,233,240,63,amount*.9)
 }
 crop('boards',0,120*s.i,132,20,156,14,132,20);
 for(let j=0;j<8;j++){
  let x=480+j*19;
  rect(j===s.i?'#ffdb7d':'#905632',x,46,3,2,j===s.i?.79+.2*Math.sin(t*4):.78)
 }
 for(let [i,x] of [53,116,329,391].entries()){
  const brakeRock=s.t<0&&s.t>=-12?-2*Math.sin(-s.t*Math.PI/12):0;
  const accel=s.trav<12?2*Math.sin(s.trav*Math.PI/12):0;
  const d=prefs.sway&&ride.started?Math.sin(t*2.37+i*.43)*s.speed*1.45+brakeRock+accel+wind.direction*wind.localStrength*s.door*.8:0;
  if(Math.abs(d)<.54||a.level===0)sprite('strap',x-10,41);
  else for(let j=0;j<46;j+=2)crop('strap',0,j,22,2,x-10+Math.round(d*j/46),41+j,22,2)
 }
 if(s.t>=12.5&&s.t<16.8){
  rect('#ff6538',524,47,26,2,.56+.43*Math.sin(t*14));sprite('flare',470,7,.57+.42*Math.sin(t*14))
 }
 if(s.door>0){
  for(let i=0;i<33;i++)rect(stationColors[s.i],539-slide-i,327+i,2*slide+i*2,1,s.door*(1-i/33)*.23)
  if(a.level)for(let i=0;i<9;i++)rect('#ffd498',540-slide+i*2,325,1,34,.14*s.door*(1-i/9))
 }
}

'use strict';
// Nature Engine 1.0. Per-visit birds and insects, persistent wetness memory.
// All position changes use the world clock, not frame number.
const nClamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),nEase=x=>(x=nClamp(x),x*x*(3-2*x));
const outdoor=[.66,.87,.54,.37,.92,.10,.95,1];
const birdRows=['pigeon','sparrow','gull','crow'];
class LivingNature {
 constructor(random=Math.random){this.rand=random;this.visits=new Map();this.active=[];this.wet=.18;this.clock=0;this.init=false;this.ripples=[];this.insects=[];this.sources=[]}
 create(i,v,arrival,w){
  const r=this.rand,range=(a,b)=>a+(b-a)*r();
  const night=w.time<5||w.time>=21, wet=w.kind==='rain'||w.kind==='snow';
  const chance=[.37,.58,.36,.26,.55,.02,.4,.56][i]*(night?.35:1)*(wet?.43:1);
  const birds=[];
  if(r()<chance){
   const rows=i===1||i===6?[2,0,3]:i===4||i===7?[1,0,3]:[0,1,3];
   const row=rows[Math.floor(r()*rows.length)],count=1+Math.floor(r()*(row===1?4:3));
   const center=range(160,610),direction=r()<.5?-1:1, flight=r()<.74;
   for(let j=0;j<count;j++){
    const x=center+range(-44,44),y=range(211,218),start=range(-6,3)+j*.55;
    birds.push({id:v+':bird:'+j,type:'bird',voice:birdRows[row],row,x,y,i,v,seed:r(),direction,flight,start,call:j===0&&r()<.54,gap:range(10,18),callStart:range(-9,4),speed:range(22,40)});
   }
  }
  const insects=[];
  if(!wet&&night&&outdoor[i]>.3&&(r()<.40)){
   const cx=range(115,585),moth=r()<.68||i!==4&&i!==7,count=moth?1+Math.floor(r()*3):3+Math.floor(r()*4);
   for(let j=0;j<count;j++)insects.push({x:cx+range(-30,30),y:moth?range(77,102):range(158,187),r:range(5,15),seed:r(),kind:moth?'moth':'firefly'});
  }
  return {i,v,arrival,birds,insects,wet:this.wet};
 }
 update(s,dt,w,clock,started,paused){
  let delta=paused?0:Math.max(0,Math.min(1.5,dt));
  if(!this.init){this.wet=w.rain*.75+.14*w.snow+.12;this.init=true;}
  // Asymmetric wetness: puddles form in rain but evaporate much more slowly.
  this.wet=nClamp(this.wet+delta*(w.rain*(1-this.wet)*.10+w.snow*.002-(1-w.rain)*(.004+wind.strength*.004+w.sun*.002)*this.wet));
  this.clock=clock;this.active=[];this.insects=[];this.sources=[];
  const visits=[];
  if(started&&s.from<1750)visits.push([s.prev,s.pv,s.prevTime,-s.from-170]);
  if(started&&s.to<1500)visits.push([s.i,s.v,s.arrivalTime,s.to-170]);
  for(const [i,v,arrival,origin] of visits){
   if(!this.visits.has(v))this.visits.set(v,this.create(i,v,arrival,w));
   const group=this.visits.get(v),t=clock-group.arrival;
   for(const b of group.birds){
    const age=Math.max(0,t+13),f=b.flight?Math.max(0,t-b.start):0;
    // Smooth takeoff with short preparatory crouch, then a sustained flight.
    // No position wrapping: birds leave the viewing area on their own route.
    const groundX=b.x+Math.sin(age*.48+b.seed*6)*4*nEase(age/2)*(1-nEase(f/1.2));
    const u=f<1.35?f*f/(2*1.35):f-.675;
    const x=groundX+b.direction*b.speed*u+wind.direction*2*u;
    const y=b.y-(b.flight?Math.min(280,23*u+3*Math.sin(f*1.5)*nEase(f/2)):0);
    const flying=b.flight&&f>.12;
    this.active.push({...b,t,screenX:origin+x,localX:x,y,flying,frame:flying?Math.floor(f*8)%4:Math.floor(age*.65+b.seed*4)%4,start:b.callStart});
   }
   if(group.insects.length&&[4,7].includes(i))this.sources.push({id:v+":cricket",v,i,t,localX:430,screenX:origin+430,y:217,voice:"cricket",call:true,seed:.37,gap:13,start:1});
   for(const p of group.insects){
    const q=clock*(p.kind==='moth'?2.1:.73)+p.seed*16;
    this.insects.push({v,x:origin+p.x+Math.sin(q)*p.r+wind.direction*wind.strength*5,y:p.y+Math.sin(q*1.37)*p.r*.7,kind:p.kind,phase:q});
   }
  }
  for(const v of this.visits.keys())if(v!==s.v&&v!==s.pv)this.visits.delete(v);
 }
}
const nature=new LivingNature();


// Wet reflections are clipped to horizontal pavement puddles, not whole walls.
// Source artwork is reused, so actual lamp colors are reflected in the floor.
function wetPlatform(i,left,t){
 const wet=nature.wet;if(wet<.04)return;
 const ex=outdoor[i],a=wet*(.36+ex*.64),plate='stop'+i;
 if(!images[plate])return;
 const puddles=[[95,204,52,9],[277,207,67,8],[444,211,61,8],[648,216,62,6]];
 for(let j=0;j<puddles.length;j++){
  const [u,y,w,h]=puddles[j],x=left+u;
  if(x+w<0||x>640)continue;
  ctx.save();ctx.beginPath();ctx.ellipse(x+w/2,y,w/2+1,h*.55,0,0,Math.PI*2);ctx.clip();
  rect('#171923',x-1,y-h,w+2,h*2,a*.32);
  for(let band=0;band<h;band++){
   const sh=2+Math.round(Math.sin(t*5.4+band*1.4+j)*wind.localStrength*2);
   crop(plate,u,Math.max(5,145-band*9),w,7,x+sh,y-h/2+band,w,1,a*(.45-band/(h*3)));
  }
  ctx.restore();
  // Ring ripples persist after impact and grow smoothly across the surface.
  if(world.rain>.03&&ex>.3){
   const life=((t*.91+j*.27+i*.19)%1+1)%1,rx=x+w*(.27+.23*Math.sin(Math.floor(t*.91+j*.27+i*.19)*7));
   const radius=2+life*10;ctx.save();ctx.globalAlpha=a*world.rain*(1-life)*.48;
   ctx.strokeStyle='#c4c8d0';ctx.lineWidth=.7;ctx.beginPath();ctx.ellipse(rx,y,radius,radius*.26,0,0,Math.PI*2);ctx.stroke();ctx.restore();
  }
 }
}
function wetStreet(m,t,park){
 if(nature.wet<.05||!world.level)return;
 const u=mod(-m*(park?.43:.39),866);
 for(let x=u-866;x<640;x+=866){
  for(let i=0;i<5;i++){
   const pos=x+75+i*155;if(pos<-70||pos>660)continue;
   const y=232+(i%3)*3,w=36+7*(i%2),a=nature.wet*.45;
   ctx.save();ctx.beginPath();ctx.ellipse(pos,y,w*.52,3.1,0,0,Math.PI*2);ctx.clip();
   rect('#171b28',pos-w/2,y-3,w,6,a);
   for(let q=0;q<6;q++)rect(q%2?'#b99d80':'#737f9f',pos-w/2+q*6,y+Math.round(Math.sin(t*3+q+i)*1),3+q%2,1,a*.51);
   ctx.restore();
  }
 }
}
function renderNature(visit,front){
 for(const b of nature.active){
  if(b.v!==visit||b.screenX<-35||b.screenX>675||b.y<-40||(!front&&(b.localX<5||b.localX>1555))||b.flying!==front)continue;
  const width=[20,13,29,24][b.row],h=width*.95;
  ctx.save();ctx.translate(Math.round(b.screenX),Math.round(b.y));if(b.direction===1)ctx.scale(-1,1);
  if(!b.flying)rect('#1b1b22',-5,0,10,2,.45);
  const sheet=b.flying?576:736;
  crop('walk',b.frame*40,sheet+b.row*40,40,40,-width/2,-h,width,h,.88+.12*world.sun);
  ctx.restore();
 }
 if(front)for(const p of nature.insects){
  if(p.v!==visit||p.x<0||p.x>640)continue;
  if(p.kind==='firefly'){
   const a=Math.max(0,Math.sin(p.phase*.57))**3;
   if(a>.1){rect('#ceef96',p.x-1,p.y,3,1,.15*a);rect('#e4f9a8',p.x,p.y,1,1,.89*a)}
  }else{const h=Math.round(Math.sin(p.phase*5));rect('#baa68b',p.x,p.y,1,1,.77);rect('#c8bb9d',p.x-1,p.y+h,1,1,.52);rect('#c8bb9d',p.x+1,p.y-h,1,1,.52)}
 }
}

'use strict';
// Living City 1.0. Address-stable windows in the painted street and skyline;
// switching the camera or the station cannot reset the residence schedule.
const cityWindows=[
 [51,1,17,23],[91,3,22,23],[94,56,32,23],[237,39,16,33],[270,20,18,29],[293,23,18,26],[348,39,19,34],[245,115,19,28],[299,119,20,24],[352,116,17,26],[565,47,12,29],[579,47,13,29],[702,27,20,37],[750,24,19,39],[771,24,20,38],[819,25,14,34]
];
function livingWindows(m,t,bright){
 const dark=(1-bright)*(1-world.light[2]);if(dark<.04)return;
 const origin=-mod(Math.round(m*.39),866);
 for(let x=origin;x<640;x+=866)for(let j=0;j<cityWindows.length;j++){
  const [u,v,w,h]=cityWindows[j],left=x+u,y=39+v;if(left+w<0||left>640)continue;
  // Long cycles staggered by address; transitions occur gradually.
  const time=t/(47+(j%6)*13)+j*1.327,cycle=Math.floor(time),p=time-cycle;
  const on=(Math.sin(cycle*89.7+j*45.3)*.5+.5)>.34;
  const last=(Math.sin((cycle-1)*89.7+j*45.3)*.5+.5)>.34;
  const amount=Number(last)+(Number(on)-Number(last))*ease(p*7);
  if(amount<.98){
   // Preserve frames and trim; multiply only the inner stained glass.
   rect('#141521',left+1,y+1,w-2,h-2,(1-amount)*dark*.58);
   rect('#1d202a',left+Math.floor(w/2),y+2,1,h-4,(1-amount)*dark*.40);
  }
  if(amount>.76&&j%5===2){
   const tv=.5+.5*Math.sin(t*.74+j+Math.sin(t*2.19))*.65;
   rect(tv>.51?'#7c9fbf':'#655c83',left+2,y+h*.56,Math.max(2,w-4),Math.max(2,h*.24),dark*amount*.31);
  }
  // Brief silhouette behind the window, never on the exterior facade.
  const phase=mod(t+j*9.31,91+j*3);
  if(amount>.78&&phase<3.8&&j%3===1){
   const a=ease(phase/.7)*ease((3.8-phase)/.7)*dark;
   const q=phase/3.8,px=left+2+q*(w-5);
   rect('#23212a',px,y+h*.38,3,4,a*.68);rect('#29232a',px-1,y+h*.52,5,h*.38,a*.68);
  }
 }
}
function renderWorker(p,t){
 const x=p.screenX,y=p.y;if(x<-48||x>688)return;
 const phase=p.job==='guard'?[1,2,3,2][Math.floor(mod(p.gait*4,4))]:p.job==='cleaner'?[0,1,2,3,2,1][Math.floor(mod((t+p.seed*7)*2.0,6))]:Math.floor(mod((t+p.seed*17)*.20,4));
 const row=p.k,mirror=p.direction?p.direction===1:p.mirror;
 ctx.save();ctx.translate(Math.round(x),Math.round(y));if(mirror)ctx.scale(-1,1);
 rect('#11131a',-14,-1,28,3,.46);
 if(world.level){ctx.save();ctx.beginPath();ctx.rect(-40,0,80,Math.max(0,224-y));ctx.clip();ctx.scale(1,-.37);crop('walk',phase*80,288+row*96,80,96,-40,-90,80,90,.17*nature.wet+.04);ctx.restore()}
 crop('walk',phase*80,288+row*96,80,96,-40,-90,80,90);
 ctx.restore();
}

