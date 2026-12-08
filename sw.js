/* フィルゾ Admin app — keeps the dashboard and toolbox opening even with a bad connection.
   Only touches admin.html, tools.html and the app's own files; the public site is left alone. */
const CACHE='fz-admin-v1';
const SHELL=['admin.html','tools.html','app/manifest.webmanifest','app/icon-192.png','app/icon-512.png','logo.png','favicon.png','config.js','share.js','socials.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const mine=url=>{const p=new URL(url).pathname;return /\/(admin|tools)\.html$/.test(p)||/\/app\//.test(p)||/\/(config|share|socials)\.js$/.test(p)||/\/(logo|favicon)\.png$/.test(p)};
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin||!mine(r.url))return;
  e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r.url.split('?')[0].split('#')[0],cp))}return res})
    .catch(()=>caches.match(r.url.split('?')[0].split('#')[0]).then(m=>m||new Response('<h1 style="font-family:sans-serif">Offline</h1><p>Connect to the internet and try again.</p>',{headers:{'Content-Type':'text/html'}}))))});
