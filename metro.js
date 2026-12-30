'use strict'
const $=id=>document.getElementById(id), $$=q=>Array.from(document.querySelectorAll(q));
const ico={
 sky:'<path d="M14 3a7.6 7.6 0 1 0 7 10.5A9.5 9.5 0 1 1 14 3Z"/><path d="M18 3v5m-2.5-2.5h5M11 9v3m-1.5-1.5h3"/>',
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
$('time').style.setProperty('--periods','url("'+url('pixel/times.png')+'")');
let toastTime;
function notify(value){$('toast').textContent=value;$('toast').classList.add('show');clearTimeout(toastTime);toastTime=setTimeout(()=>$('toast').classList.remove('show'),2700)}
const sec=v=>Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0');
const ride=new Journey(),snd=new Soundtrack(),can=$('scene'),ctx=can.getContext('2d',{alpha:false}),viewport=$('viewport'),drawer=$('drawer');
ctx.imageSmoothingEnabled=false;
let prefs={fps:30,quality:'balanced',time:'auto',hide:true,weather:'auto',wind:'auto',sway:!matchMedia('(prefers-reduced-motion:reduce)').matches};
try{
 const now=(localStorage.getItem('lofi-metro-024')||localStorage.getItem('lofi-metro-022')||localStorage.getItem('lofi-metro-021')||localStorage.getItem('lofi-metro-020'));
 const opts=JSON.parse(now||localStorage.getItem('lofi-metro-010')||'{}');
 for(let k in prefs)if(k in opts)prefs[k]=opts[k];
 if(!now){
  prefs.weather=({on:'rain',off:'clear'})[prefs.weather]||'auto';
  prefs.quality=+prefs.fps>=60?'cinema':+prefs.fps<=15?'eco':'balanced'
 }
 if(Array.isArray(opts.mix)){
  const old=[.78,.38,.29,.86];
  snd.mix=snd.mix.map((v,i)=>!Number.isFinite(opts.mix[i])||(!now&&opts.mix[i]===old[i])?v:limit(opts.mix[i]))
 }
 for(let k of ['master','mode','shuffled'])if(k in opts)snd[k]=opts[k]
}catch{}
function persist(){try{localStorage.setItem('lofi-metro-024',JSON.stringify({...prefs,mode:snd.mode,master:snd.master,mix:snd.mix,shuffled:snd.shuffled}))}catch{}}
let cinema=false,panel='',touched=performance.now(),ready=false,zoom=1,panX=0,panY=0,baseW=0,baseH=0;
const images={},textureNames='bay0 bay1 bay2 bay3 rail bridge express tunnel cabin left right strap cat glass flare ferry cars block park walk folk animals people windbag windfoliage blockDay parkDay tunnelDay expressDay'.split(' ');
async function loadPic(key){
 let img=new Image();img.src=url('pixel/'+key+'.png');await img.decode();images[key]=img
}
let lastFrame=0,lastUI=-1,nextFrame=0;
function cycle(now){
 requestAnimationFrame(cycle);if(!ready||document.hidden)return;
 let d=(now-lastFrame)/1000;
 if(now<nextFrame-1)return;
 const step=1000/world.fps;
 nextFrame=now+step-Math.min(step*.65,Math.max(0,now-nextFrame));
 lastFrame=now;d=Math.min(1.5,d);
 ride.advance(d,(key,i)=>{snd.cue(key,i);if(key==='here')status();if(key==='leave')status()});
 let s=ride.state;
 atmosphere(s,d);draw(s);
 if(now-lastUI>105){lastUI=now;tickUI(s);snd.apply(s,world.rain,ride.paused||!ride.started)}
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
window.addEventListener('resize',fit);document.addEventListener('visibilitychange',()=>{lastFrame=performance.now();nextFrame=lastFrame;if(document.hidden){snd.presence?.stop();if(snd.ac)snd.apply(ride.state,world.rain,true)}wake()});
for(let name of ['pointerdown','pointermove','keydown','focusin'])document.addEventListener(name,wake,{passive:true});
function paintRange(el,n){if(n!=null)el.value=n;el.style.setProperty('--percent',el.value/el.max*100+'%')}
function on(key,fn){$(key).onclick=fn}
function startRide(){if(ride.started)return;lastFrame=performance.now();ride.started=true;wake()}
function openPanel(key){
 if(cinema)theater(false);panel=key;
 for(let k of ['mix','map','list','world'])$(k+'Panel').hidden=k!==key;
 $('heading').textContent={world:'Günün saati ve hava',mix:'Ses ve görüntü',map:'Hat haritası',list:'Çalma listesi'}[key];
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
 const hour=Math.floor(world.time),minute=Math.floor((world.time-hour)*60);
 const value=String(hour).padStart(2,'0')+':'+String(minute).padStart(2,'0');
 if($('watch').textContent!==value)$('watch').textContent=value;
 if(panel==='world'){
  $('nowTime').textContent=value;
  $('wetStatus').textContent=nature.wet>.63?'Islak':nature.wet>.23?'Nemli':'Kuru';
  $('windStatus').textContent=wind.label+(wind.localStrength>.1?' · '+(wind.direction>=0?'Sağa doğru':'Sola doğru'):'');
  $('nowSky').textContent=dayNames[world.light.indexOf(Math.max(...world.light))]+' · '+weatherNames[world.kind];
 }
 if(panel==='mix')$('rate').textContent=world.fps+' kare/sn';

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
 ['Müzik','Metro ve ray','Çevre','Anonslar','Kapılar','Yolcular','Hayvanlar','Rüzgâr','Doğa','İstasyon'].forEach((label,i)=>{
  const el=document.createElement('label');el.innerHTML='<span>'+label+'</span><input aria-label="'+label+'" type="range" min="0" max="100"><output></output>';
  el.querySelector('input').oninput=e=>{snd.mix[i]=e.target.value/100;if(i===0&&snd.mode===1||i>0&&snd.mode===2)snd.mode=0;applyMixer()};$('faders').append(el)
 });
 [...$('modes').children].forEach((el,i)=>el.onclick=()=>{
  snd.mode=i;if(!ride.started){startRide();snd.unlock()}if(i===1&&!snd.paused)snd.pause();if(i!==1&&snd.paused)snd.select(snd.index,snd.pos);applyMixer();refresh()
 });
 for(let k of ['hide','sway','quality','fps']){
  let el=$(k),attr=el.type==='checkbox'?'checked':'value';el[attr]=prefs[k];el.onchange=()=>{prefs[k]=k==='fps'?+el.value:el[attr];
   if(k==='quality'){$('fps').value=prefs.fps=({eco:15,balanced:30,cinema:60})[prefs.quality]}
   persist();wake()}
 }
 for(let key of ['time','weather','windMode']){
  const children=[...$(key).children];
  const pref=key==='windMode'?'wind':key;
  const mark=()=>children.forEach(b=>b.setAttribute('aria-pressed',String(prefs[pref]===b.dataset.value)));
  children.forEach(b=>b.onclick=()=>{prefs[pref]=b.dataset.value;mark();persist();wake()});mark()
 }
 on('restore',()=>{snd.mix=[.70,.55,.35,.45,.55,.52,.46,.46,.40,.37];snd.mode=0;snd.master=.80;snd.muted=false;applyMixer();refresh()});
 on('watchView',closePanel);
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
  const fn={' ':toggleMusic,f:()=>$('full').click(),h:()=>openPanel('map'),m:()=>$('mute').click(),a:()=>openPanel('mix'),d:()=>openPanel('world'),l:()=>openPanel('list'),p:setPaused,arrowright:()=>$('next').click(),arrowleft:()=>$('prev').click(),c:()=>theater(!cinema),'+':()=>enlarge(zoom+.4),'-':()=>enlarge(zoom-.4),'0':()=>enlarge(1)}[k];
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
  await Promise.all(['bay0','rail','cabin','left','right','strap','cat','glass','ferry','boards','flare','bay1','bay2','bay3'].map(loadPic));
  ready=true;atmosphere(ride.state,0);draw(ride.state);lastFrame=performance.now();$('splash').style.opacity=0;setTimeout(()=>$('splash').remove(),600);requestAnimationFrame(cycle);
  const others=['stop1','folk','walk',...textureNames,...stations.map((_,i)=>'stop'+i)];
  await Promise.all([...new Set(others)].filter(k=>!images[k]).map(loadPic))
 }catch(err){if(!ready)$('splash').textContent='Görüntü yüklenemedi. Sayfayı yenile.';else notify('Bazı görseller yüklenemedi.')}
}
initialize();
