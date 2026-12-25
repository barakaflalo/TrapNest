/* AppNest · Cloudflare Pages fix (חלק י״ח): Cloudflare מפנה /index.html ל-/, וכרום מסרב לתגובה "redirected" מה-SW — מנקים את הדגל */
(function(){var NB={101:1,204:1,205:1,304:1};function clean(r){if(!r||!r.redirected||NB[r.status])return r;return r.blob().then(function(b){return new Response(b,{status:r.status,statusText:r.statusText,headers:r.headers});});}
var _f=self.fetch.bind(self);self.fetch=function(i,n){if(i&&typeof i==='object'&&i.mode==='navigate')i=i.url;return _f(i,n).then(clean);};
var cm=Cache.prototype.match;Cache.prototype.match=function(){return cm.apply(this,arguments).then(clean);};var sm=CacheStorage.prototype.match;CacheStorage.prototype.match=function(){return sm.apply(this,arguments).then(clean);};})();
// TrapNest service worker — שם המטמון נגזר מהגרסה בבנייה
const CACHE='trapnest-v0.3.0';
const CORE=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./privacy_policy.html'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(CORE.map(u=>c.add(u)))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET') return;
  const url=new URL(req.url); if(url.origin!==location.origin) return;
  if(req.headers.has('range')) return; // מוזיקה בהזרמה (Range) — הדפדפן מטפל
  if(req.mode==='navigate'){
    e.respondWith(fetch(req).then(r=>{ if(r&&r.ok){const cp=r.clone(); caches.open(CACHE).then(c=>c.put('./index.html',cp));} return r; }).catch(()=>caches.match('./index.html').then(r=>r||caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(req).then(r=>r||fetch(req).then(res=>{ if(res&&res.status===200&&res.type==='basic'){const cp=res.clone(); caches.open(CACHE).then(c=>c.put(req,cp));} return res; })));
});
