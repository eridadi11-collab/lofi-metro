'use strict';
// Route time is expressed relative to arrival. Motion integrates a linear
// acceleration ramp, so velocity is zero while sliding doors are unlocked.
const stations=['Ayışığı','Eski Liman','Yağmur Meydanı','Kayıp Sokaklar','Saklı Bahçe','Gece Kütüphanesi','Sisli Köprü','Şafak Tepesi'];
const stationColors=['#aa93f9','#52d5d1','#769eff','#f97378','#8ed19d','#e9ab57','#a8cde6','#ff936a'];
const legs=[166,140,146,132,162,177,155,182], dwell=18,brake=12,maxSpeed=144;
const mod=(x,y)=>(x%y+y)%y, limit=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ease=x=>limit(x)**2*(3-2*limit(x));
function motion(t,dur){
 const remain=Math.max(0,-t), gone=dur-remain;
 const ramp=u=>u<brake?u*u/(2*brake):u-brake/2;
 const dist=(dur-brake)*maxSpeed;
 const from=remain>gone?maxSpeed*ramp(gone):dist-maxSpeed*ramp(remain);
 const speed=limit(Math.min(remain,gone)/brake);
 const door=ease((t-1.3)/2.25)*(1-ease((t-14.65)/2.05));
 return {speed,door,from,to:dist-from};
}
class Journey {
 constructor(){this.i=1;this.visit=1;this.previousVisit=0;this.t=-30;this.newEvents();this.second=false;this.offset=-motion(this.t,legs[this.i]).from;this.clock=0;this.paused=false;this.started=false;}
 newEvents(){
  this.expressTime=(this.i%2===0?48:81)+Math.random()*18-9;
  this.second=Math.random()<.49&&legs[this.i]-this.expressTime>62;
  this.special=Math.floor(Math.random()*5);this.eventAt=16+Math.random()*20;
 }
 get state(){
  const {i,t}=this,dur=legs[i],m=motion(t,dur),trav=dur+t;
  const tunnel=t<0&&i!==7?Math.max(...(i===3||i===5||i===0?[[.16,.43],[.61,.83]]:[[.32,.54]]).map(([a,b])=>ease((trav-a*dur)/2)*ease((dur*b-trav)/2))):0;
  const extra=this.second&&trav>this.expressTime+19;
  const pass=(trav-this.expressTime-(extra?36:0))*(extra?359:326);

  return {...m,i,t,v:this.visit,pv:this.previousVisit,arrivalTime:this.clock-t,prevTime:this.clock-trav-dwell,dist:this.offset+m.from,prev:(i+7)%8,tunnel,trav,pass,extra,special:this.special,eventTime:trav-this.eventAt,
   phase:t>=16.71?'Kalkış':t>=14.4?'Kapılar kapanıyor':t>=1.25?'Kapılar açık':t>=0?'İstasyonda':t>=-12?'Yaklaşıyor':'Sonraki istasyon'};
 }
 jump(i){this.previousVisit=this.visit+1;this.visit+=2;this.i=i;this.newEvents();this.t=-13.9;this.offset=-motion(this.t,legs[i]).from+911*i;this.paused=false;this.started=true}
 advance(dt,emit){
  if(this.paused)return;
  this.clock+=dt;
  if(!this.started){
   // A moving view on the start screen, without initiating any audio.
   if(this.clock<60)this.offset+=dt*7.2;
   return
  }
  let before=this.t;this.t+=dt;
  for(const [at,key] of [[-12.65,'next'],[0,'here'],[1.3,'open'],[12.5,'warn'],[14.6,'close']]){
   if(before<at&&this.t>=at)emit(key,this.i)
  }
  if(this.t>=dwell){this.offset+=(legs[this.i]-brake)*maxSpeed;this.previousVisit=this.visit;this.visit++;this.i=(this.i+1)%8;this.newEvents();this.t=this.t-dwell-legs[this.i];emit('leave',this.i)}
 }
}
if(typeof module!=='undefined')module.exports={Journey,motion,legs,stations,dwell};
