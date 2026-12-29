'use strict';
// Dynamic Wind Engine 1.0 & Environmental Particle Physics 1.0.
// All debris is in platform-world coordinates. Rare events are rolled once,
// never based on screen position; particles cannot wrap or jump to the start.
const windNames={auto:'Otomatik',calm:'Sakin',breeze:'Esintili',gust:'Rüzgârlı'};
const windClamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const windUnit=v=>windClamp(v,0,1);
const windEase=v=>{v=windUnit(v);return v*v*(3-2*v)};
const exposureByStop=[.60,.76,.60,.44,.84,.17,.94,1];
const windEligible=i=>[0,1,2,3,4,6,7].includes(i);
function windContext(s){
 const next=windEase(1-s.to/1300),prev=windEase(1-s.from/1600);
 const near=Math.max(next,prev),i=next>=prev?s.i:s.prev;
 return {near,exposure:(1-near)*.92+near*exposureByStop[i],i};
}
class DynamicWind {
 constructor(random=Math.random){
  this.random=random;this.visits=new Map();this.active=[];this.time=0;this.strength=.22;
  this.direction=.65;this.gust=0;this.velocity=0;this.exposure=.9;this.precipOffset=0;this.ready=false;
  this.mode='auto';this.localStrength=.2;this.trainFlow=0;
 }
 // Smooth, overlapping natural gusts; no sudden flips. The train's own slipstream
 // stays separate from the weather vector.
 field(t,kind,mode){
  const wx=kind==='rain'?.17:kind==='snow'?.11:kind==='fog'?-.15:0;
  const cycle=.5+.5*Math.sin(t*.034+1.8+Math.sin(t*.009)*1.8);
  const pulse=Math.pow(Math.max(0,Math.sin(t*.153+1.55)+.27*Math.sin(t*.091+2.4)),3)/2;
  const shift=.72*Math.sin(t*.032+1.3)+.28*Math.sin(t*.015+3.2);
  const base=mode==='calm'?.045:mode==='breeze'?.36:mode==='gust'?.64:.11+cycle*.31+wx;
  const gust=mode==='calm'?0:windUnit(pulse*(mode==='gust'?1:.67));
  return {strength:windUnit(base+gust*.48),gust,direction:shift};
 }
 ensemble(i,v,arrival,world){
  const r=this.random,range=(a,b)=>a+(b-a)*r();
  // Mutually exclusive encounter odds per eligible visit, prior to weather
  // gating. Leaf events are naturally restricted near vegetation.
  const eligible=windEligible(i),leafy=[0,1,2,4,6,7].includes(i);
  const dry=world.kind!=='rain'&&world.kind!=='snow';
  const roll=r();
  let type=!eligible?'none':roll<.02?'bag':leafy&&dry&&roll<.03?'large':leafy&&dry&&roll<.11?'vortex':leafy&&dry&&roll<.36?'leaves':'none';
  let duration=range(5.5,10),start=range(-3,5.5),center=range(260,520);
  const count={none:0,bag:1,large:27,vortex:15,leaves:9}[type],particles=[];
  for(let j=0;j<count;j++){
   const kind=type==='bag'?'bag':'leaf',radius=type==='large'?70:type==='vortex'?45:120;
   const x=center+range(-radius,radius),depth=range(-7,6);
   particles.push({id:v+':wind:'+j,kind,x,depth,h:0,vx:0,vd:0,vh:0,angle:range(0,6.283),spin:0,seed:r(),color:Math.floor(r()*5),size:kind==='bag'?range(18,23):range(2.6,5.1),mobility:range(.5,1.1)});
  }
  return {i,v,arrival,type,start,duration,center,depth:0,particles,last:arrival-13,engaged:false,seen:false,force:0};
 }
 integrate(b,dt,t,kind,mode){
  const f=this.field(t,kind,mode),expo=exposureByStop[b.i],force=f.strength*expo;
  const age=t-b.arrival;
  const phase=age-b.start,window=windEase((phase+2)/2)*windEase((b.duration-phase)/2);
  // Calm or wet weather cannot conjure a vortex. The single bag remains on
  // the ground until the gust is sufficient, and can lift and settle again.
  const wet=kind==='rain'||kind==='snow';
  const active=force>(b.type==='bag'?.34:wet?.72:.25);
  if(window>0&&active)b.engaged=true;
  const intensity=window*windEase((force-.16)/.42);
  const swirl=(b.type==='large'||b.type==='vortex')&&b.engaged?intensity:0;
  const dir=f.direction, drift=dir*(12+force*50);
  b.center=windClamp(b.center+drift*dt*.43,50,1510);
  b.depth=Math.sin(t*.53+b.v)*2;
  b.force=force;
  for(const p of b.particles){
   const bag=p.kind==='bag',mass=bag?.78:1,noise=Math.sin(t*(bag?3.7:5.2)+p.seed*39);
   const dx=p.x-b.center,dz=p.depth-b.depth,dist=Math.hypot(dx,dz*4);
   const grab=swirl*Math.exp(-dist/(b.type==='large'?83:57));
   const slip=force*(bag?.95:1.2)*p.mobility*(b.engaged?.95:.30);
   const pull=b.engaged?intensity:0;
   const target=drift*slip+grab*(-dz*9.1-dx*.39)+noise*force*2.5;
   const side=grab*(dx*.28-dz*.31)+Math.sin(t*1.8+p.seed*23)*slip*1.4;
   p.vx+=(target-p.vx)*Math.min(1,dt*(p.h>1?2.4:4.4));
   p.vd+=(side-p.vd)*Math.min(1,dt*3);
   // Gust lift competes with gravity. A bag catches more air; a leaf falls
   // in a tumbling pattern. Soft support at the platform floor.
   const lift=(bag?270:139)*pull*force*(.55+.45*noise)+(bag?45:380)*grab;
   p.vh+=dt*(lift-(p.h>0?(bag?30:55):0)-p.vh*(bag?1.65:1.35));
   if(!b.engaged||(!pull&&!grab)){p.vh-=dt*(bag?35:48)}
   p.x+=p.vx*dt;p.depth+=p.vd*dt;p.h+=p.vh*dt;
   if(p.x<12||p.x>1548){p.x=windClamp(p.x,12,1548);p.vx*= -.12}
   if(p.depth<-12||p.depth>6){p.depth=windClamp(p.depth,-12,6);p.vd*= -.25}
   if(p.h<=0){p.h=0;p.vh=0;p.vx*=Math.max(0,1-dt*(bag?1.5:.9));}
   const top=(bag?76:b.type==='large'?49:35)*(.58+p.seed*.42);
   if(p.h>top){p.h=top;p.vh=Math.min(0,p.vh)-2.4*f.gust}
   const angular=force*(p.h>1?(bag?2.8:7.3):.65)*noise+grab*2.6;
   p.spin+=(angular-p.spin)*Math.min(1,dt*4);p.angle+=p.spin*dt;
  }
 }
 step(s,dt,w,mode='auto',started=true,paused=false,clock=this.time+dt){
  this.mode=mode;const f=this.field(clock,w.kind,mode);
  const c=windContext(s);this.exposure=c.exposure;this.trainFlow=s.speed*(.26+.43*s.tunnel);
  const d=paused?0:Math.max(0,Math.min(1.5,dt));
  const k=this.ready?(1-Math.exp(-d*1.75)):1;
  this.strength+=k*(f.strength-this.strength);this.direction+=k*(f.direction-this.direction);this.gust+=k*(f.gust-this.gust);
  this.localStrength=this.strength*this.exposure*(1-s.tunnel*.93);
  this.velocity=this.direction*this.localStrength*46;
  this.precipOffset+=this.velocity*d;
  this.time=clock;this.ready=true;
  const visits=[];
  if(started&&s.from<1750)visits.push([s.prev,s.pv,s.prevTime,-s.from-170]);
  if(started&&s.to<1750)visits.push([s.i,s.v,s.arrivalTime,s.to-170]);
  this.active=[];
  for(const [i,v,arrival,origin] of visits){
   let b=this.visits.get(v);
   if(!b){b=this.ensemble(i,v,arrival,w);this.visits.set(v,b)}
   // Integrate in bounded substeps with the precise station clock. At a jump
   // the destination visit has a fresh identity, not a reset of visible objects.
   if(!paused){
    let remaining=Math.max(0,Math.min(45,clock-b.last));
    let time=clock-remaining;
    while(remaining>1e-6){const step=Math.min(1/60,remaining);time+=step;this.integrate(b,step,time,w.kind,mode);remaining-=step;}
    b.last=clock;
   }
   for(const p of b.particles)this.active.push({...p,v,i,type:b.type,engaged:b.engaged,screenX:origin+p.x,y:214+p.depth-p.h,floorY:214+p.depth});
  }
  for(const v of this.visits.keys())if(v!==s.v&&v!==s.pv)this.visits.delete(v);
  return this.active;
 }
 get label(){return this.localStrength<.10?'Sakin':this.localStrength<.31?'Hafif esinti':this.localStrength<.54?'Esintili':'Kuvvetli rüzgâr'}
}
const wind=new DynamicWind();
if(typeof module!=='undefined')module.exports={DynamicWind,windContext,exposureByStop};

// Short, translucent motion patches sampled from the original artwork.
// Only segmented actual foliage pixels are animated, retaining the base
// painting and its exact palette rather than stylized green particles.
const windFoliageMeta={
 park:[[38,48,40,27],[229,10,55,38],[335,18,38,31],[439,8,58,34],[565,10,49,29],[804,24,44,36],[412,105,40,23]],
 stop4:[[31,51,22,37],[144,15,27,39],[222,15,36,29],[480,9,44,41],[723,13,30,45],[547,90,48,34],[93,75,73,36]],
 stop7:[[28,28,45,28],[63,47,43,20],[16,86,42,23],[249,102,31,20]]
};
function windFoliage(name,scroll,y,bright){
 if(wind.localStrength<.08)return;
 if(!images.windfoliage)return;
 const offsets={park:0,stop4:408,stop7:698};
 const patches=windFoliageMeta[name],wide=name==='park'?866:780,t=wind.time;
 const start=name==='park'?-mod(Math.round(scroll),wide):-Math.round(scroll),end=name==='park'?640:start+1;
 for(let l=start;l<end;l+=wide)for(let j=0;j<patches.length;j++){
  const [x,py,w,h]=patches[j],u=l+x;
  if(u+w<-10||u>650)continue;
  let dx=wind.direction*wind.localStrength*2.2+Math.sin(t*(1.4+j*.2)+j)*wind.localStrength*1.6;
  let dy=Math.sin(t*1.23+j*2)*wind.localStrength;
  if(name==='park'&&bright<.995)crop('windfoliage',x,py,w,h,u+dx,y+py+dy,w,h,.53*(1-bright));
  if(name==='park'&&bright>.005)crop('windfoliage',x,204+py,w,h,u+dx,y+py+dy,w,h,.53*bright);
  if(name!=='park')crop('windfoliage',x,offsets[name]+py,w,h,u+dx,y+py+dy,w,h,.56)
 }
}
function renderWindDebris(visit,front){
 for(const p of wind.active){
  if(p.v!==visit||p.screenX<-28||p.screenX>668||(p.depth> -2)!==front)continue;
  const x=Math.round(p.screenX),y=Math.round(p.y),height=p.h,lit=world.sun;
  const opacity=(.77+lit*.18)*(1-world.fog*.32);
  // Shadows remain on the ground when objects rise.
  const bag=p.kind==='bag',w=bag?p.size*.80:p.size;
  rect('#19171a',x-w/2,p.floorY-.4,Math.max(2,Math.round(w)),1,(.25+lit*.12)*Math.exp(-height/48));
  ctx.save();ctx.translate(x,y);ctx.rotate(p.h<1&&bag?0:p.angle);
  if(bag){
   const frame=height<1?7:Math.floor((wind.time*(.8+wind.localStrength*4)+p.seed*6)%8),sx=(frame%4)*32,sy=Math.floor(frame/4)*32;
   const size=p.size*(height<2?.8:1);
   crop('windbag',sx,sy,32,32,-size*.76,-size*.76,size*1.52,size*1.52,opacity);
  }else{
   const c=['#c99654','#cda761','#a87543','#b38a50','#dbc887'][p.color];
   const width=Math.max(1,Math.round(p.size*(.54+.46*Math.abs(Math.sin(p.angle+wind.time*1.1)))));
   rect('#593f2c',-width/2,-1,width,2,opacity*.77);rect(c,-width/2,-1,Math.max(1,width-1),1,opacity);
   if(width>=3)rect('#d8b270',0,0,1,1,opacity*.74);
  }
  ctx.restore();
 }
}
