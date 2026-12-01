const C='study-nest-v29';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./icon-192.png'])).catch(()=>{}))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const tag=r=>r?(r.headers.get('etag')||r.headers.get('last-modified')||r.headers.get('content-length')||''):'';
const tellClients=async()=>{const all=await self.clients.matchAll({type:'window'});all.forEach(c=>c.postMessage('sn-update'))};
/* Open instantly from the saved copy, then quietly fetch the newest copy for next time. */
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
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
