const CACHE='tensetime-v16';
const ASSETS=['./','./index.html','./manifest.webmanifest','./css/app.css','./js/data.js','./js/speech.js','./js/app.js','./firebase-config.js','./vendor/firebase.js','./vendor/phonetic.js','./privacy.html','./icon.svg','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  const same=url.origin===self.location.origin, font=/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if(!same&&!font)return; // let Firebase sign-in and sync go straight to the network
  if(same&&url.pathname.startsWith('/__/'))return; // Firebase auth helper paths
  if(same&&url.pathname.endsWith('/firebase-config.js')){ // network first, so a new config reaches installed apps
    e.respondWith(fetch(e.request).then(res=>{if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return res}).catch(()=>caches.match(e.request)));return}
  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(res=>{
    if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}
    return res}).catch(()=>caches.match('./index.html'))));
});
