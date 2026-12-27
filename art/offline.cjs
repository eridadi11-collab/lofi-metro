const fs=require('node:fs');
const assets=fs.readdirSync('.', {recursive:true}).filter(x=>fs.statSync(x).isFile()&&!x.startsWith('.')&&!x.startsWith('art/')&&!['sw.js','README.md','testsolo.html','mobiletest.html'].includes(x));
const script=`const CACHE='lofi-metro-010-${require('crypto').createHash('sha256').update(assets.map(f=>fs.readFileSync(f).toString('base64')).join('')).digest('hex').slice(0,10)}';
const assets=${JSON.stringify(assets)};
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
});`;
fs.writeFileSync('sw.js',script)
