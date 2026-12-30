const prefix='lofi-metro-'+new URL(self.registration.scope).pathname+'-';
const CACHE=prefix+'024-b8d9208ce9';
const assets=["400Regular.ttf","700Bold.ttf","OFL.txt","audio/1.mp3","audio/2.mp3","audio/3.mp3","audio/4.mp3","audio/5.mp3","audio/6.mp3","audio/7.mp3","audio/8.mp3","audio/catcall.mp3","audio/close.mp3","audio/dogcall.mp3","audio/hencall.mp3","audio/here0.mp3","audio/here1.mp3","audio/here2.mp3","audio/here3.mp3","audio/here4.mp3","audio/here5.mp3","audio/here6.mp3","audio/here7.mp3","audio/murmur.mp3","audio/nature.mp3","audio/next0.mp3","audio/next1.mp3","audio/next2.mp3","audio/next3.mp3","audio/next4.mp3","audio/next5.mp3","audio/next6.mp3","audio/next7.mp3","audio/open.mp3","audio/platform.mp3","audio/rail.mp3","audio/rain.mp3","audio/wind.mp3","index.html","life.js","manifest.webmanifest","metro.css","metro.js","pixel/animals.png","pixel/app.png","pixel/bay0.png","pixel/bay1.png","pixel/bay2.png","pixel/bay3.png","pixel/block.png","pixel/blockDay.png","pixel/boards.png","pixel/bridge.png","pixel/cabin.png","pixel/cars.png","pixel/cat.png","pixel/cover0.png","pixel/cover1.png","pixel/cover2.png","pixel/cover3.png","pixel/cover4.png","pixel/cover5.png","pixel/cover6.png","pixel/cover7.png","pixel/express.png","pixel/expressDay.png","pixel/ferry.png","pixel/flare.png","pixel/folk.png","pixel/glass.png","pixel/left.png","pixel/logo.png","pixel/park.png","pixel/parkDay.png","pixel/people.png","pixel/rail.png","pixel/right.png","pixel/small.png","pixel/stop0.png","pixel/stop1.png","pixel/stop2.png","pixel/stop3.png","pixel/stop4.png","pixel/stop5.png","pixel/stop6.png","pixel/stop7.png","pixel/strap.png","pixel/times.png","pixel/tunnel.png","pixel/tunnelDay.png","pixel/walk.png","pixel/windbag.png","pixel/windfoliage.png","presence.js","ride.js","sound.js","wind.js","world.js"];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 for(let i=0;i<assets.length;i+=8)await cache.addAll(assets.slice(i,i+8).map(p=>'./'+p));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(let k of await caches.keys())if(k!==CACHE){
  if(k.startsWith(prefix))await caches.delete(k);
  else if(/^lofi-metro-0(10|20)-[0-9a-f]+$/.test(k)){
   const old=await caches.open(k);
   if(await old.match(new URL('./index.html',self.registration.scope).href))await caches.delete(k)
  }
 }
 await self.clients.claim()
})()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const r=await cache.match(e.request,{ignoreSearch:true});
  if(r)return r;
  if(e.request.mode==='navigate' && new URL(e.request.url).pathname===new URL(self.registration.scope).pathname)return (await cache.match('./index.html'))||fetch(e.request);
  return fetch(e.request)
 })())
});