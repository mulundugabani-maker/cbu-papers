const C='study-nest-v30',IMGC='study-nest-pics';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./icon-192.png'])).catch(()=>{}))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==IMGC).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const tag=r=>r?(r.headers.get('etag')||r.headers.get('last-modified')||r.headers.get('content-length')||''):'';
const tellClients=async()=>{const all=await self.clients.matchAll({type:'window'});all.forEach(c=>c.postMessage('sn-update'))};
/* Open instantly from the saved copy, then quietly fetch the newest copy for next time. */
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method==='GET'&&u.pathname.includes('/storage/v1/object/public/assets/')){
    /* app pictures live on Supabase: keep each one on the phone after the first time */
    e.respondWith(caches.open(IMGC).then(async c=>{const hit=await c.match(r.url);if(hit)return hit;
      try{const res=await fetch(r);if(res&&(res.ok||res.type==='opaque'))c.put(r.url,res.clone());return res}catch(err){return Response.error()}}));
    return;
  }
  if(r.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith((async()=>{
    const cache=await caches.open(C);
    const key=r.mode==='navigate'?'./':r;
    const hit=await cache.match(key);
    const fresh=fetch(new Request(r.url,{cache:'no-cache',credentials:'same-origin'})).then(async res=>{
      if(res&&res.ok){const old=hit&&tag(hit);const cp=res.clone();await cache.put(key,cp);if(hit&&old&&tag(res)&&old!==tag(res))tellClients()}
      return res}).catch(()=>null);
    if(hit){e.waitUntil(fresh);return hit}
    const res=await fresh;
    return res||(await cache.match('./'))||Response.error();
  })());
});
