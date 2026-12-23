const shell=[
  "index.html",
  "curvas.html",
  "milo.html",
  "engine/lab.js",
  "engine/lab-run.mjs",
  "app.webmanifest",
  "marca.svg",
  "cinematic-experience.js",
  "data/levels.config.js",
  "data/opening.mjs",
  "data/pit-campaign.js",
  "data/thumbnail-assets.js",
  "data/trajectory-reference.js",
  "desktop-experience.js",
  "engine/bottles.js",
  "engine/campaign.js",
  "engine/curve-art.js",
  "engine/curve-clip.js",
  "engine/curve-forest.js",
  "engine/curve-hub.js",
  "engine/curve-map.js",
  "engine/curve-metrics.js",
  "engine/curve-run.js",
  "engine/curve-score.js",
  "engine/curve-sound.js",
  "engine/curve-view.js",
  "engine/environments.js",
  "engine/finale.js",
  "engine/fluid.mjs",
  "engine/fracture.mjs",
  "engine/gameplay.js",
  "engine/lake-house.mjs",
  "engine/menus.js",
  "engine/opening-worlds.mjs",
  "engine/physics.js",
  "engine/render-queue.mjs",
  "engine/river.mjs",
  "engine/runtime.js",
  "engine/scenarios.js",
  "engine/stair-layouts.mjs",
  "engine/studio.js",
  "engine/director.js",
  "engine/guidance.mjs",
  "game-loader.js",
  "performance-and-accessibility.js",
  "player-experience.js",
  "session-experience.js",
  "startup-guard.js",
  "vendor/three-bundle.js"
];
const cacheName='pulso-fino-shell-3';
const paths=new Set(shell.map(p=>new URL(p,self.registration.scope).href));
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(cacheName).then(c=>c.addAll([...paths])));
});
self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    for(const k of await caches.keys())if(k.startsWith('pulso-fino-shell-')&&k!==cacheName)await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);u.search='';
  if(u.href===self.registration.scope)u.pathname+='index.html';
  if(!paths.has(u.href))return;
  e.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    try{
      const r=await fetch(e.request);
      if(r.ok&&!r.redirected){
        await cache.put(u.href,r.clone()).catch(()=>{});
        return r;
      }
      return await cache.match(u.href)||r;
    }catch(err){
      const hit=await cache.match(u.href);
      if(hit)return hit;
      throw err;
    }
  })());
});
