const C='jeolgi-v3';self.addEventListener('install',e=>e.waitUntil(Promise.all([self.skipWaiting(),caches.open(C).then(c=>c.addAll(['/','/app.js','/manifest.json','/icon.png','/icon512.png']))])));self.addEventListener('activate',e=>e.waitUntil(Promise.all([self.clients.claim(),caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k))))])));self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin&&!new URL(e.request.url).pathname.startsWith('/api/'))e.respondWith(fetch(e.request).then(r=>{let copy=r.clone();caches.open(C).then(c=>c.put(e.request,copy));return r}).catch(()=>caches.match(e.request)))});

// Open the installed calendar when its device test notification is tapped.
self.addEventListener("notificationclick", event => {
  if (event.notification.tag !== "jeolgi-device-test") return;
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
