const C = 'yoru-note-v103';
const app = new URL('./index.html', self.registration.scope).href;
const assets = ['manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png']
  .map(file => new URL(file,self.registration.scope).href);
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(C);
  const response = await fetch(app,{cache:'reload'});
  if (!response.ok || !(await response.clone().text()).includes("APP_VERSION = 'v103'")) throw Error('App update incomplete');
  await cache.put(app,response);
  await Promise.allSettled(assets.map(url => cache.add(new Request(url,{cache:'reload'}))));
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  await self.clients.claim();
  const keys = await caches.keys();
  await Promise.all(keys.filter(k => /^yoru-note-v\d+$/.test(k) && k !== C).map(k => caches.delete(k)));
})()));
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  url.search = ''; url.hash = '';
  const page = req.mode === 'navigate' && (url.href === self.registration.scope || url.href === app);
  if (!page && !assets.includes(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(C);
    const hit = await cache.match(page ? app : url.href);
    return hit || fetch(req);
  })());
});
