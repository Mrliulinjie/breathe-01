// The precache contains built, same-origin application files only.
const version = '005e097a6660cc';
const name = 'breathe01-web-' + version;
const files = ["./","assets/index-Bj_tfYQg.css","assets/index-c90cdc0a7ceb57.js","icons/breathe-180.png","icons/breathe-192.png","icons/breathe-512.png","icons/breathe-mask.png","manifest.webmanifest","media/Inter-LICENSE.txt","media/forest.webp","media/glass.webp","media/inter.woff2","media/lake.webp","media/mark.svg","media/mist.webp","media/moon-glass.webp","media/night-scene.webp","media/rain.webp"];
const scope = self.registration.scope;
const root = new URL('./',scope).href;
const allowed = new Set(files.map(file=>new URL(file,scope).href));
const valid = response => response && response.ok && response.type === 'basic' && !response.redirected;
self.addEventListener('install', event => {
  event.waitUntil((async()=>{
    const cache=await caches.open(name);
    await Promise.all(files.map(async file=>{
      const url=new URL(file,scope).href;
      const response=await fetch(url,{cache:'reload'});
      if (!valid(response)) throw Error('Invalid app resource');
      if (url===root) {
        if (!(await response.clone().text()).includes('breathe-01-shell')) throw Error('Expected app page');
      } else if (response.headers.get('content-type')?.includes('text/html')) throw Error('Expected static asset');
      await cache.put(url,response);
    }));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    await Promise.all((await caches.keys()).filter(k=>k.startsWith('breathe01-web-') && k!==name).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET' || new URL(req.url).origin!==self.location.origin) return;
  const page=req.mode==='navigate' && (req.url===root || req.url===root+'index.html');
  if (!page && !allowed.has(req.url)) return;
  event.respondWith((async()=>{
    const cache=await caches.open(name);
    if (page) {
      try { return await fetch(req); }
      catch(error){ const fallback=await cache.match(root); if(fallback) return fallback; throw error; }
    }
    return await cache.match(req) || fetch(req);
  })());
});
