const CACHE='lofi-metro-010-46b992005f';
const assets=["400Regular.ttf","700Bold.ttf","OFL.txt","index.html","manifest.webmanifest","metro.css","metro.js","ride.js","sound.js","audio/1.mp3","audio/2.mp3","audio/3.mp3","audio/4.mp3","audio/5.mp3","audio/6.mp3","audio/7.mp3","audio/8.mp3","audio/close.mp3","audio/here0.mp3","audio/here1.mp3","audio/here2.mp3","audio/here3.mp3","audio/here4.mp3","audio/here5.mp3","audio/here6.mp3","audio/here7.mp3","audio/next0.mp3","audio/next1.mp3","audio/next2.mp3","audio/next3.mp3","audio/next4.mp3","audio/next5.mp3","audio/next6.mp3","audio/next7.mp3","audio/open.mp3","audio/platform.mp3","audio/rail.mp3","audio/rain.mp3","pixel/app.png","pixel/bag.png","pixel/bridge.png","pixel/cabin.png","pixel/cat.png","pixel/city.png","pixel/cloud.png","pixel/coast.png","pixel/cover0.png","pixel/cover1.png","pixel/cover2.png","pixel/cover3.png","pixel/cover4.png","pixel/cover5.png","pixel/cover6.png","pixel/cover7.png","pixel/express.png","pixel/far.png","pixel/led0.png","pixel/led1.png","pixel/led2.png","pixel/led3.png","pixel/led4.png","pixel/led5.png","pixel/led6.png","pixel/led7.png","pixel/left.png","pixel/logo.png","pixel/near.png","pixel/rail.png","pixel/right.png","pixel/sky.png","pixel/small.png","pixel/stop0.png","pixel/stop1.png","pixel/stop2.png","pixel/stop3.png","pixel/stop4.png","pixel/stop5.png","pixel/stop6.png","pixel/stop7.png","pixel/strap.png","pixel/tunnel.png","pixel/water.png"];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 for(let i=0;i<assets.length;i+=8)await cache.addAll(assets.slice(i,i+8).map(p=>'./'+p));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(let k of await caches.keys())if(k.startsWith('lofi-metro-')&&k!==CACHE)await caches.delete(k);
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