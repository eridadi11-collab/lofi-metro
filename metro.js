'use strict'
const $=id=>document.getElementById(id), $$=q=>Array.from(document.querySelectorAll(q));
const ico={
 route:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Z M9 3v15m6-12v15"/>',
 mix:'<path d="M3 6h3m4 0h11M3 12h11m4 0h3M3 18h5m4 0h9"/><circle cx="8" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="10" cy="18" r="2"/>',
 full:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
 fit:'<path d="M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5"/>',
 prev:'<path d="M6 5v14m12-13v12l-9-6z"/>',
 next:'<path d="M18 5v14M6 6v12l9-6z"/>',
 play:'<path d="M7.8 5.3Q7 4.8 7 6v12q0 1.2.9.7l10.7-6.1q1-.6 0-1.2z"/>',
 pause:'<rect x="6" y="5" width="4.5" height="14" rx="1" stroke="none"/><rect x="14" y="5" width="4.5" height="14" rx="1" stroke="none"/>',
 speaker:'<path d="M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6m3-9q5 6 0 12"/>',
 silent:'<path d="M3 9h4l5-4v14l-5-4H3ZM16 10l5 5m0-5-5 5"/>',
 list:'<path d="M3 6h16M3 11h10M3 16h6m9 .5V11l3-1"/><ellipse cx="15.6" cy="17.5" rx="2.5" ry="2"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',cinema:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M7 16h10"/>',
 shuffle:'<path d="M3 6h2q3 0 5 4l3 5q1 3 5 3h3m-3-3 3 3-3 3M3 18h2q3 0 5-4m3-5q1-3 5-3h3m-3-3 3 3-3 3"/>',
 forward:'<path d="M3 6v12l8-6zM13 6l8 6-8 6z"/>',
 wait:'<path d="M12 4a8 8 0 1 1-8 8" fill="none"/>'
};
function svg(k){return '<svg aria-hidden="true" viewBox="0 0 24 24">'+ico[k]+'</svg>'}
$$('i[data-ico]').forEach(el=>el.innerHTML=svg(el.dataset.ico));
const url=file=>window.bundle?.[file]||file;
$$('[data-src]').forEach(el=>el.src=url(el.dataset.src));
let toastTime;
function notify(value){$('toast').textContent=value;$('toast').classList.add('show');clearTimeout(toastTime);toastTime=setTimeout(()=>$('toast').classList.remove('show'),2700)}
const sec=v=>Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0');
const ride=new Journey(),snd=new Soundtrack(),can=$('scene'),ctx=can.getContext('2d',{alpha:false}),viewport=$('viewport'),drawer=$('drawer');
ctx.imageSmoothingEnabled=false;
let prefs={fps:30,hide:true,weather:'auto',sway:!matchMedia('(prefers-reduced-motion:reduce)').matches};
try{
 const opts=JSON.parse(localStorage.getItem('lofi-metro-010')||'{}');
 for(let k in prefs)if(k in opts)prefs[k]=opts[k];
 for(let k of ['mix','master','mode','shuffled'])if(k in opts)snd[k]=opts[k]
}catch{}
function persist(){try{localStorage.setItem('lofi-metro-010',JSON.stringify({...prefs,mode:snd.mode,master:snd.master,mix:snd.mix,shuffled:snd.shuffled}))}catch{}}
let cinema=false,panel='',touched=performance.now(),ready=false,zoom=1,panX=0,panY=0,baseW=0,baseH=0;
const images={},textureNames='sky cloud far city near water rail coast bridge express tunnel cabin left right strap bag cat'.split(' ');
async function loadPic(key){
 let img=new Image();img.src=url('pixel/'+key+'.png');await img.decode();images[key]=img
}
const sprite=(k,x=0,y=0,a=1)=>{if(!images[k])return;ctx.globalAlpha=limit(a);ctx.drawImage(images[k],Math.round(x),Math.round(y));ctx.globalAlpha=1};
function tile(k,x,y=0,a=1){let img=images[k];if(!img||a<=0)return;let u=-mod(Math.round(x),img.width);for(;u<640;u+=img.width)sprite(k,u,y,a)}
function rect(c,x,y,w,h,a=1){ctx.globalAlpha=limit(a);ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h);ctx.globalAlpha=1}
function windowClip(slide){
 ctx.beginPath();
 for(let [x,y,w,h] of [[28,58,384,171],[Math.max(451,462-slide),68,Math.max(0,Math.min(66,77-slide)),161],[550+slide,68,Math.max(0,Math.min(66,77-slide)),161]]){
  if(!w)continue; if(ctx.roundRect)ctx.roundRect(x,y,w,h,7);else ctx.rect(x,y,w,h)
 }
 ctx.clip()
}
const drops=Array.from({length:284},()=>[Math.random()*640,Math.random()*190,Math.random(),Math.random()]);
const glints=Array.from({length:124},()=>[Math.random()*1440,Math.random(),Math.random()]);
function glass(s,t,wet,dx){
 ctx.save();windowClip(dx);
 rect('#463f8a',0,55,640,178,.035+.075*s.tunnel);
 for(let [x,y,w] of [[63,60,94],[301,60,98],[472,70,45],[555,70,51]]){
  rect('#ffcca5',x,y+5,w,2,.08+.14*s.tunnel);
  rect('#ffcc87',x,y+7,w,3,.035+.045*s.tunnel)
 }
 for(let [start,w,c] of [[94,19,'#ffecd3'],[120,4,'#fff5cd'],[359,8,'#ffdadf'],[527,12,'#ffdadf']]){
  ctx.beginPath();ctx.moveTo(start,59);ctx.lineTo(start+w,59);
  ctx.lineTo(start+w-65,227);ctx.lineTo(start-65,227);ctx.closePath();
  ctx.fillStyle=c;ctx.globalAlpha=.035;ctx.fill();ctx.globalAlpha=1
 }
 if(wet>.02){
  for(let [u,y,r,v] of drops){
   if(r>wet)continue;
   let slow=v>.77,off=slow?mod(y+t*(1+v*5),191):y;
   let b=51+off,x=u+(slow?Math.floor(off/14)*.42:0);
   rect('#1b1836',x,b,1,slow?3:1,.33);rect('#e6d6ff',x,b+1,1,1,.36+v*.35);
   if(slow){rect('#fadaa8',x,b-6,1,6,.13);rect('#ffdcb9',x+1,b,1,1,.43)}
  }
 }
 if(s.tunnel>.2)for(let x of [52,114,333,395])sprite('strap',x-2,65,.12*s.tunnel);
 ctx.restore()
}
function draw(s,wet){
 const time=ride.clock,m=s.dist,slide=Math.round(82*s.door),inStation=s.to<750||s.from<1650;
 ctx.save();ctx.fillStyle='#130e1f';ctx.fillRect(0,0,640,360);
 const sway=prefs.sway&&ride.started?s.speed:0;let bounce=Math.round((.72*Math.sin(time*1.27)+.28*Math.sin(time*3.2))*sway);
 ctx.translate(0,bounce);
 if(s.tunnel<1){
  tile('sky',m*.0018);
  tile('cloud',m*.006+time*.64,0);
  tile('far',m*.011);tile('city',m*.029);
  tile('near',m*.068);
  tile('coast',m*.075,0,s.coast);
  tile('water',m*.068,194);
  for(let [u,v,r] of glints){
   let x=mod(u-m*.068,1440),b=.5+.5*Math.sin(time*(1+r*3)+u);
   if(x>642)continue;
   rect(r>.4?'#ffce98':'#c9e5ff',x,195+v*28,Math.ceil(4*r),1,b*.61);
   rect('#ffdfa4',x,149+v*39,1,1,b*b*.77);
   if(v<.4)rect('#fff1cf',mod(u-m*.0018,1280),55+v*143,1,1,b*b*.95)
  }
  if(s.i===6||s.i===2||s.i===0||s.i===7)tile('bridge',m*.16);
  if(s.i===6)rect('#c0c6e8',0,50,640,190,.17+.07*Math.sin(time*.12));
  if(s.i===7)rect('#ffba69',0,0,640,244,.12);
  if(wet>.4){rect('#242355',0,0,640,239,wet*.16);for(let [x,y,r] of drops){
   let j=mod(y+time*(71+r*14),181);x=mod(x-time*s.speed*64,640);
   rect('#b1d6ff',x,j+51,1,3,wet*.32);rect('#b1d6ff',x+1,j+48,1,3,wet*.32)
  }}

 }
 if(s.tunnel>0)tile('tunnel',m*.88,0,s.tunnel);
 if(s.i===1||s.i===2||s.i===6){let x=mod(740-m*.053-time*2,960)-90;
  if(s.tunnel<.1&&x<640){rect('#291e42',x,199,37,3);rect('#333759',x+5,195,27,4);rect('#f9b377',x+7,194,22,1);rect('#4e3156',x+12,192,7,2);rect('#ff8768',x+13,191,4,1);for(let i=0;i<6;i++)rect('#ffe4a0',x+7+i*4,196,2,1);for(let j=0;j<4;j++)rect('#f9c78e',x+3+j*4,204+j*2,16-j*3,1,.32+Math.sin(time*2+j)*.21)}
 }
 if(s.tunnel<1)tile('rail',m*.96,0,1-s.tunnel);
 if(s.pass>-770&&s.pass<2060)sprite('express',-s.pass);
 if(s.from<1650)sprite('stop'+s.prev,30-s.from);
 if(s.to<640)sprite('stop'+s.i,30+s.to);
 ctx.restore();
 // The car body occludes both door leaves as they slide into recesses.
 ctx.save();ctx.beginPath();ctx.rect(451,45,176,282);ctx.clip();
 sprite('left',451-slide,43);sprite('right',539+slide,43);ctx.restore();
 sprite('cabin');glass(s,time,wet,slide);
 sprite('led'+s.i,147,10);
 for(let j=0;j<8;j++){let on=s.i===j;rect(on?'#ffda8c':'#855461',478+j*19,46,3,3,on?.84+.16*Math.sin(time*4):1)}
 for(let [i,x] of [52,114,333,395].entries()){
  let d=prefs.sway&&ride.started?Math.sin(time*2.3+i*.45)*s.speed*1.45+(s.t<0&&s.t>=-12?-2:0)+(s.trav<12?2:0):0;
  if(Math.abs(d)<.54)sprite('strap',x-10,38);else for(let j=0;j<46;j+=2)ctx.drawImage(images.strap,0,j,22,2,x-10+Math.round(d*j/46),38+j,22,2)
 }
 sprite('bag',336,238);
 let breath=Math.round(.56+.55*Math.sin(time*1.28));
 ctx.drawImage(images.cat,0,0,66,39,60,260-breath,66,39+breath);
 if(Math.sin(time*.55)>.84){
  for(let j=0;j<3;j++){let f=mod(time*.55+j*.31,1);rect('#ffe3c7',76+3*j,285-10*f,1,1,Math.sin(f*Math.PI)*.54)}
 }
 if(s.t>=12.5&&s.t<16.8)rect('#ff6b38',526,51,25,3,.63+.34*Math.sin(time*14))
 if(s.door>0)for(let i=0;i<33;i++)rect('#ffb467',455-i,326+i,169+i*2,1,s.door*(1-i/33)*.17)
 if(!inStation){let u=mod(m*.96,960),pulse=Math.max(0,1-Math.abs((u%465)-330)/90);rect('#ff9860',0,0,640,360,.065*pulse*s.speed)}
}
let lastFrame=0,lastUI=-1,rainNow=.19;
function cycle(now){
 requestAnimationFrame(cycle);if(!ready||document.hidden)return;
 let d=(now-lastFrame)/1000;
 if(d<1/prefs.fps-.001)return;
 lastFrame=now;d=Math.min(1.5,d);
 ride.advance(d,(key,i)=>{snd.cue(key,i);if(key==='here')status();if(key==='leave')status()});
 let s=ride.state,amount=prefs.weather==='on'?1:prefs.weather==='off'?0:s.rain;
 rainNow+=(amount-rainNow)*Math.min(d*.84,1);
 draw(s,rainNow);
 if(now-lastUI>105){lastUI=now;tickUI(s);snd.apply(s,rainNow,ride.paused||!ride.started)}
 if(!drawer.open&&ride.started&&prefs.hide&&!cinema&&now-touched>5400&&!canDrag.size&&!document.body.classList.contains('quiet')){
  if(!document.activeElement.matches(':focus-visible'))document.activeElement.blur();
  document.body.classList.add('quiet')
 }
}
function fit(){
 let w=viewport.clientWidth,h=viewport.clientHeight,r=w/h;
 const portrait=matchMedia('(max-aspect-ratio:1/1)').matches;
 let scale=portrait?Math.min(w/556,h/350):Math.min(Math.max(w/640,h/360),Math.min(h/344,w/576));
 if(portrait&&cinema)scale=Math.min(h/342,w/275);
 baseW=640*scale;baseH=360*scale;can.style.width=baseW+'px';can.style.height=baseH+'px';
 move()
}
function move(){
 const dx=Math.max(0,(baseW*zoom-viewport.clientWidth)/2),dy=Math.max(0,(baseH*zoom-viewport.clientHeight)/2);
 panX=limit(panX,-dx,dx);panY=limit(panY,-dy,dy);
 can.style.transform='translate('+Math.round(panX)+'px,'+Math.round(panY)+'px) scale('+zoom+')';
 $('reset').classList.toggle('hidden',zoom<=1.01&&Math.abs(panX)<5)
}
function enlarge(z,x=innerWidth/2,y=innerHeight/2){
 const b=viewport.getBoundingClientRect();x-=b.left+b.width/2;y-=b.top+b.height/2;
 let n=limit(z,1,4);panX=x-(x-panX)*n/zoom;panY=y-(y-panY)*n/zoom;zoom=n;
 if(zoom<=1.01){zoom=1;panX=panY=0}
 move()
}
function wake(){touched=performance.now();document.body.classList.remove('quiet')}
function theater(go){cinema=go;document.body.classList.toggle('cinema',go);wake();fit()}
const canDrag=new Map();let distance=0,dragged=false,lastTap=0,oldX=0,oldY=0;
function gap(){let [a,b]=[...canDrag.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
viewport.onpointerdown=e=>{
 viewport.setPointerCapture(e.pointerId);canDrag.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(canDrag.size===1)dragged=false;
 if(canDrag.size===2){distance=gap();dragged=true}
};
viewport.onpointermove=e=>{
 let a=canDrag.get(e.pointerId);if(!a)return;let dx=e.clientX-a.x,dy=e.clientY-a.y;
 if(Math.abs(dx)+Math.abs(dy)>1)dragged=true;
 a.x=e.clientX;a.y=e.clientY;
 if(canDrag.size===2){let [p,q]=canDrag.values();let g=gap();if(distance>2)enlarge(zoom*g/distance,(p.x+q.x)/2,(p.y+q.y)/2);distance=g}
 else{panX+=dx;panY+=dy;move()}
};
viewport.onpointercancel=e=>canDrag.delete(e.pointerId);
viewport.onpointerup=e=>{
 canDrag.delete(e.pointerId);if(dragged)return;
 if(cinema){theater(false);return}
 if(performance.now()-lastTap<340&&Math.hypot(e.clientX-oldX,e.clientY-oldY)<38){enlarge(zoom>1.05?1:2,e.clientX,e.clientY);lastTap=0}
 else{oldX=e.clientX;oldY=e.clientY;lastTap=performance.now()}
};
viewport.addEventListener('wheel',e=>{e.preventDefault();wake();enlarge(zoom*Math.exp(-e.deltaY*.0018),e.clientX,e.clientY)},{passive:false});
$('reset').onclick=()=>enlarge(1);
window.addEventListener('resize',fit);document.addEventListener('visibilitychange',()=>{lastFrame=performance.now();wake()});
for(let name of ['pointerdown','pointermove','keydown','focusin'])document.addEventListener(name,wake,{passive:true});
function paintRange(el,n){if(n!=null)el.value=n;el.style.setProperty('--percent',el.value/el.max*100+'%')}
function on(key,fn){$(key).onclick=fn}
function startRide(){if(ride.started)return;lastFrame=performance.now();ride.started=true;wake()}
function openPanel(key){
 if(cinema)theater(false);panel=key;
 for(let k of ['mix','map','list'])$(k+'Panel').hidden=k!==key;
 $('heading').textContent={mix:'Ses ve görüntü',map:'Hat haritası',list:'Çalma listesi'}[key];
 refresh();if(!drawer.open)drawer.showModal();drawer.scrollTop=0
}
function setIcon(id,key,title){let el=$(id);el.innerHTML=svg(key);el.title=title;el.setAttribute('aria-label',title)}
function closePanel(){drawer.close();wake()}
function jump(i){
 snd.stopFX();snd.unlock();if(!ride.started&&snd.paused&&snd.mode!==1)snd.select(snd.index,snd.pos);
 lastFrame=performance.now();ride.jump(i);snd.prepareStop(i);closePanel();refresh()
}
let lastStation=-1;
function status(){
 let s=ride.state;
 if(s.i!==lastStation){
  lastStation=s.i;
  $('before').textContent=stations[s.prev];
  $('after').textContent=stations[s.i];
  $('route').style.setProperty('--tint',stationColors[s.i])
 }
 $('arrival').textContent=s.t>=0?'Kalkışa '+sec(Math.ceil(dwell-s.t)):sec(Math.ceil(-s.t));
 $('dot').style.left=100*limit(s.trav/legs[s.i])+'%';
 $('station').textContent=stations[s.i];$('phase').textContent=s.phase;
 if(panel==='map'){
  $('lineStatus').textContent=s.phase+' · '+stations[s.i];
  $('eta').textContent=ride.paused?'Bekliyor':sec(Math.ceil(s.t<0?-s.t:dwell-s.t));
  [...$('stops').children].forEach((el,i)=>{
   el.classList.toggle('current',i===s.i);el.lastElementChild.textContent=i===s.i?(s.t>=0?'Buradasın':'Sıradaki'):'';el.setAttribute('aria-current',i===s.i?'step':'false')
  });
  $('jump').querySelector('span').textContent='Yaklaş · '+stations[s.t<0?s.i:(s.i+1)%8]
 }
}
function tickUI(s){
 let pos=snd.seconds;
 if($('elapsed').textContent!==sec(pos))$('elapsed').textContent=sec(pos);if($('duration').textContent!==sec(Math.round(snd.duration)))$('duration').textContent=sec(Math.round(snd.duration));$('seek').setAttribute('aria-valuetext',sec(pos)+' / '+sec(snd.duration));
 if(document.activeElement!==$('seek')||!$('seek').matches(':active'))paintRange($('seek'),pos/snd.duration*1000);
 status()
}
function mixUI(){
 [...$('modes').children].forEach((el,i)=>el.setAttribute('aria-pressed',i===snd.mode));
 [...$('faders').children].forEach((el,i)=>{
  let input=el.querySelector('input'),n=Math.round(snd.mix[i]*100);
  paintRange(input,n);el.querySelector('output').textContent='%'+n;
  el.style.opacity=(snd.mode===2&&i!==0||snd.mode===1&&i===0)?.52:1
 });
 setIcon('mute',snd.muted||!snd.master?'silent':'speaker',snd.muted||!snd.master?'Sesi aç':'Sesi kapat');
 paintRange($('volume'),snd.muted?0:snd.master*100)
}
function refresh(){
 setIcon('play',snd.loading?'wait':snd.paused?'play':'pause',!ride.started?'Yolculuğu sesli başlat':snd.paused?'Müziği oynat':'Müziği duraklat');
 $('track').textContent=titles[snd.index];$('art').src=url('pixel/cover'+snd.index+'.png');
 $('shuffle').setAttribute('aria-pressed',snd.shuffled);
 [...$('tracks').children].forEach((e,i)=>{
  e.classList.toggle('current',i===snd.index);e.setAttribute('aria-current',i===snd.index?'true':'false')
 });
 $('pauseTrain').textContent=ride.paused?'Devam et':ride.started?'Treni duraklat':'Treni başlat';
 mixUI();tickUI(ride.state);syncSystem();
}
function syncSystem(){
 if(!('mediaSession' in navigator)||!ride.started)return;
 try{
  navigator.mediaSession.metadata=new MediaMetadata({title:titles[snd.index],album:'M1 · Gece Hattı',artist:'LoFi Metro',artwork:[{src:url('pixel/cover'+snd.index+'.png'),sizes:'128x128',type:'image/png'}]});
  navigator.mediaSession.playbackState=snd.paused?'paused':'playing';
  for(let [act,fn] of Object.entries({play:()=>snd.select(snd.index,snd.pos),pause:()=>snd.pause(),nexttrack:()=>snd.skip(1),previoustrack:()=>snd.skip(-1)}))navigator.mediaSession.setActionHandler(act,fn)
 }catch{}
}
function toggleMusic(){
 if(!ride.started&&snd.mode===1){startRide();snd.unlock();refresh();return}
 startRide();if(snd.mode===1){snd.mode=0;snd.update();persist();if(!snd.paused){refresh();return}}
 if(snd.paused&&snd.muted){snd.muted=false;snd.update()}snd.toggle()
}
function skipSong(by){startRide();if(snd.mode===1){snd.mode=0;applyMixer()}snd.queue=by<0?[]:snd.queue;snd.skip(by)}
function setPaused(){
 if(!ride.started){startRide();snd.unlock();ride.paused=false}
 else{ride.paused=!ride.paused;if(ride.paused)snd.stopFX();else lastFrame=performance.now()}
 refresh()
}
function applyMixer(){snd.update();persist();mixUI()}
function build(){
 stations.forEach((st,i)=>{
  let el=document.createElement('button');el.innerHTML='<span class="node" style="--color:'+stationColors[i]+'"></span>'+st+'<small></small>';el.onclick=()=>jump(i);$('stops').append(el)
 });
 titles.forEach((title,i)=>{
  let el=document.createElement('button');el.innerHTML='<img alt="" src="'+url('pixel/cover'+i+'.png')+'"><span>'+title+'</span><small>'+sec(Math.round(lengths[i]))+'</small>';
  el.onclick=()=>{startRide();if(snd.mode===1)snd.mode=0;snd.queue=[];snd.select(i);applyMixer();closePanel()};$('tracks').append(el)
 });
 $('total').textContent=sec(Math.round(lengths.reduce((a,b)=>a+b,0)));
 ['Müzik','Metro ve ray','Çevre','Anonslar'].forEach((label,i)=>{
  const el=document.createElement('label');el.innerHTML='<span>'+label+'</span><input aria-label="'+label+'" type="range" min="0" max="100"><output></output>';
  el.querySelector('input').oninput=e=>{snd.mix[i]=e.target.value/100;if(i===0&&snd.mode===1||i>0&&snd.mode===2)snd.mode=0;applyMixer()};$('faders').append(el)
 });
 [...$('modes').children].forEach((el,i)=>el.onclick=()=>{
  snd.mode=i;if(!ride.started){startRide();snd.unlock()}if(i===1&&!snd.paused)snd.pause();if(i!==1&&snd.paused)snd.select(snd.index,snd.pos);applyMixer();refresh()
 });
 for(let k of ['hide','sway','weather','fps']){
  let el=$(k),attr=el.type==='checkbox'?'checked':'value';el[attr]=prefs[k];el.onchange=()=>{prefs[k]=k==='fps'?+el.value:el[attr];persist();wake()}
 }
 $$('[data-panel]').forEach(b=>b.onclick=()=>openPanel(b.dataset.panel));
 drawer.onclose=()=>{panel='';wake()};drawer.setAttribute('aria-labelledby','heading');
 drawer.onclick=e=>{if(e.target===drawer){let r=drawer.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel()}};
 on('close',closePanel);on('play',toggleMusic);on('next',()=>skipSong(1));on('prev',()=>skipSong(-1));
 on('mute',()=>{if(!snd.master){snd.master=.7;snd.muted=false}else snd.muted=!snd.muted;applyMixer()});
 on('jump',()=>jump(ride.t<0?ride.i:(ride.i+1)%8));
 on('shuffle',()=>{snd.remix();persist()});on('pauseTrain',setPaused);
 on('cinema',()=>{closePanel();if(!ride.started)toggleMusic();theater(true)});
 $('volume').oninput=e=>{snd.master=e.target.value/100;snd.muted=false;applyMixer()};
 $('seek').oninput=e=>{paintRange(e.target);$('elapsed').textContent=sec(snd.duration*e.target.value/1000)};
 $('seek').onchange=e=>{snd.seek(snd.duration*e.target.value/1000)};
 on('full',async()=>{
  let root=document.documentElement;
  try{
   if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
   else await (root.requestFullscreen||root.webkitRequestFullscreen).call(root)
  }catch{theater(!cinema);notify('Sinema modu · Çıkmak için ekrana dokun')}
 });
 for(let ev of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(ev,()=>{let fs=!!(document.fullscreenElement||document.webkitFullscreenElement);setIcon('full',fs?'fit':'full',fs?'Tam ekrandan çık':'Tam ekran');fit()});
 document.addEventListener('keydown',e=>{
  if(drawer.open||e.ctrlKey||e.altKey||e.metaKey)return;
  let k=e.key.toLowerCase();
  if(k==='escape'){if(cinema)theater(false);else enlarge(1);return}
  if(e.target.matches('input,select')||e.target.matches('button:focus-visible')&&[' ','enter'].includes(k))return;
  const fn={' ':toggleMusic,f:()=>$('full').click(),h:()=>openPanel('map'),m:()=>$('mute').click(),a:()=>openPanel('mix'),l:()=>openPanel('list'),p:setPaused,arrowright:()=>$('next').click(),arrowleft:()=>$('prev').click(),c:()=>theater(!cinema),'+':()=>enlarge(zoom+.4),'-':()=>enlarge(zoom-.4),'0':()=>enlarge(1)}[k];
  if(fn){e.preventDefault();fn()}
 });
 refresh();fit();
}
async function offline(){
 let span=$('offline');
 if(window.bundle){span.textContent='Tüm görseller, anonslar ve müzikler dosyada.';return}
 if(!('serviceWorker'in navigator)||location.protocol==='file:'){span.textContent='Çevrimdışı kurulum için HTTPS gerekir.';return}
 span.textContent='Çevrimdışı içerik hazırlanıyor…';
 try{
  await navigator.serviceWorker.register('./sw.js');await navigator.serviceWorker.ready;
  span.textContent='Müzikler ve hat çevrimdışı hazır.'
 }catch{span.textContent='Çevrimdışı kurulum tamamlanamadı.'}
}
async function initialize(){
 build();offline();
 try{
  await Promise.all([...textureNames,'led1'].map(loadPic));
  ready=true;draw(ride.state,rainNow);$('splash').style.opacity=0;setTimeout(()=>$('splash').remove(),600);requestAnimationFrame(cycle);
  let others=stations.flatMap((_,i)=>['led'+i,'stop'+i]).filter(k=>!images[k]);await Promise.all(others.map(loadPic))
 }catch(err){if(!ready)$('splash').textContent='Görüntü yüklenemedi. Sayfayı yenile.';else notify('Bazı görseller yüklenemedi.')}
}
initialize();
