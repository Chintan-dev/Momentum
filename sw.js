/* Lets Momentum open with no internet.
   The page is fetched fresh whenever there is a connection, so a new version
   shows up straight away. The saved copy is used only when the network cannot
   answer. No personal data is kept here: that stays in the page's own storage.
   index.html registers this as sw.js?sdk=<version>, so a new Firebase version
   installs a new copy and clears the old one. */
const SDK = new URL(self.location).searchParams.get('sdk');
const CACHE = 'momentum-app-' + (SDK || 'local');
const SDK_ROOT = 'https://www.gstatic.com/firebasejs/';
const HOME = new URL('./', self.location).pathname;

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(async cache => {
    await cache.add(new Request('./', { cache:'reload' }));
    if(SDK) await Promise.all(['app', 'auth', 'firestore'].map(n =>
      cache.add(SDK_ROOT + SDK + '/firebase-' + n + '.js').catch(() => {})));   // fetched again on first use
  }));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(names => Promise.all(names.filter(n => n.startsWith('momentum-app-') && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if(e.request.method !== 'GET') return;
  if(e.request.mode === 'navigate' && url.origin === self.location.origin && (url.pathname === HOME || url.pathname === HOME + 'index.html'))
    e.respondWith(page(e.request));
  else if(url.href.startsWith(SDK_ROOT)) e.respondWith(library(e.request));
});

async function page(request){
  const cache = await caches.open(CACHE), saved = await cache.match('./');
  const fresh = fetch(request).then(res => {
    if(res.ok) cache.put('./', res.clone());
    return res.status >= 500 && saved ? saved : res;
  });
  if(!saved) return fresh;
  const tooSlow = new Promise(done => setTimeout(done, 6000, saved));
  return Promise.race([fresh, tooSlow]).catch(() => saved);
}

/* these files never change for a given version */
async function library(request){
  const cache = await caches.open(CACHE), saved = await cache.match(request.url, { ignoreVary:true });
  if(saved) return saved;
  const res = await fetch(request);
  if(res.ok) cache.put(request.url, res.clone());
  return res;
}
