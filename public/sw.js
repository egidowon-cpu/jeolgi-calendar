const C='jeolgi-v4-push';self.addEventListener('install',e=>e.waitUntil(Promise.all([self.skipWaiting(),caches.open(C).then(c=>c.addAll(['/','/app.js','/manifest.json','/icon.png','/icon512.png']))])));self.addEventListener('activate',e=>e.waitUntil(Promise.all([self.clients.claim(),caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k))))])));self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin&&!new URL(e.request.url).pathname.startsWith('/api/'))e.respondWith(fetch(e.request).then(r=>{let copy=r.clone();caches.open(C).then(c=>c.put(e.request,copy));return r}).catch(()=>caches.match(e.request)))});

// Open the installed calendar when its device test notification is tapped.
self.addEventListener("notificationclick", event => {
  if (!String(event.notification.tag || "").startsWith("jeolgi-")) return;
  event.notification.close();
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({type: "window", includeUncontrolled: true});
    for (const client of windows) {
      if (new URL(client.url).origin === self.location.origin && "focus" in client) {
        try { await client.focus(); return; } catch {}
      }
    }
    if (self.clients.openWindow) await self.clients.openWindow("/");
  })());
});

// A version handshake lets the client verify the active worker is push-capable.
self.addEventListener("message",event=>{
  if(event.data==="JEOLGI_PUSH_READY"&&event.ports[0])event.ports[0].postMessage("JEOLGI_PUSH_READY");
});
self.addEventListener("push",event=>{
  let data={};
  try {data=event.data?.json()||{}}catch{}
  const title=typeof data.title==="string"?data.title.slice(0,120):"은혜로운 기도원";
  const body=typeof data.body==="string"?data.body.slice(0,300):"절기달력의 새로운 알림이 있습니다.";
  const tag=typeof data.tag==="string"&&data.tag.startsWith("jeolgi-")?data.tag.slice(0,120):"jeolgi-push";
  event.waitUntil(self.registration.showNotification(title,{body,tag,icon:"/icon.png",badge:"/icon.png",data:{url:"/"}}));
});
