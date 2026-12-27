const assert=require('node:assert/strict');
const {Journey,motion,legs,stations,dwell}=require('../ride.js');
const fs=require('fs');
let total=0
for(let hz of [15,30,60]){
 let ride=new Journey();ride.started=true;let count=0,last=0,seq=[],lastEnd=0;
 while(count<16){
  ride.advance(1/hz,(ev,i)=>{
   seq.push(ev)
   if(ev==='leave'){
    assert.deepEqual(seq,['next','here','open','warn','close','leave']);seq=[];count++;
    assert.equal(i,(1+count)%8)
   }
  });
  let s=ride.state;assert.ok(s.speed<=1&&s.speed>=0&&s.door<=1&&s.door>=0)
  if(s.door>0)assert.equal(s.speed,0)
  if(s.t>0)assert.equal(s.to,0)
  assert.ok(s.dist>=last-1e-4&&s.dist-last<=144/hz+.01);last=s.dist;
  total++
 }
}
for(let i=0;i<8;i++){
 let j=new Journey();j.jump(i);assert.equal(j.state.i,i);j.paused=true;
 j.advance(30,()=>assert.fail());assert.equal(j.t,-13.9);j.paused=false;
 for(let a=0;a<22;a++)j.advance(1,()=>{});
 assert.equal(j.state.door,1);
 for(let path of ['pixel/stop','pixel/led','pixel/cover','audio/next','audio/here','audio/']){
  let audio=path.startsWith('audio'),name=path+(path==='audio/'?i+1:i)+(audio?'.mp3':'.png');
  assert.ok(fs.statSync('../'+name).size>150)
 }
}
console.log('OK',total,'simulated frames, 48 stops, 8 shortcuts. Circuit',legs.reduce((a,b)=>a+b+dwell,0),'seconds.')
