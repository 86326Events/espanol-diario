// Network first: a phone that is online always gets the newest news and conversations.
// The saved copy is used only when offline or when the network is very slow.
const C='espanol-diario-v1';
const FILES=['./','index.html','news.json','conv.json','manifest.webmanifest','privacy.html','icons/icon-192.png',
 'fonts/fredoka-latin-500-normal.woff2','fonts/fredoka-latin-600-normal.woff2',
 'fonts/nunito-sans-latin-400-normal.woff2','fonts/nunito-sans-latin-600-normal.woff2','fonts/nunito-sans-latin-800-normal.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys()
 .then(k=>Promise.all(k.filter(x=>x.startsWith('espanol-diario-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
 const key=u.origin+u.pathname;
 const net=fetch(key,{cache:'no-cache'}).then(async r=>{if(r.ok){const c=await caches.open(C);await c.put(key,r.clone())}return r});
 e.waitUntil(net.catch(()=>{}));
 e.respondWith((async()=>{
  const slow=new Promise(r=>setTimeout(r,5000));
  try{const r=await Promise.race([net,slow]);if(r&&r.ok)return r}catch(_){}
  return (await caches.match(key))||net;
 })());
});
