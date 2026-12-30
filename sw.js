// يخلي البلانر يفتح بدون نت: يجيب آخر نسخة من الموقع، ولو ما فيه نت يفتح المحفوظة.
// ما يلمس بياناتك: هي في IndexedDB، والملف هذا يخزن ملفات الموقع والخطوط بس.
const C = 'batal-site', F = 'batal-fonts', CSS = 'https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@400;700&family=Badeen+Display&family=Lalezar&family=Readex+Pro:wght@300..700&display=swap';
const fonts = async () => { const c = await caches.open(F), r = await fetch(CSS); if (!r.ok) return; const t = await r.clone().text(); await c.put(CSS, r); await Promise.all([...t.matchAll(/\/\* (arabic|latin) \*\/[^}]*?url\((https:[^)]+)\)/g)].map(async m => { const x = await fetch(m[2]); if (x.ok) await c.put(m[2], x); })); };
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'].map(u => new Request(u, { cache: 'no-cache' }))))); });
addEventListener('activate', e => e.waitUntil(clients.claim().then(() => fonts().catch(() => {}))));
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) { e.respondWith(caches.match(e.request, { ignoreVary: true }).then(r => r || fetch(e.request).then(async x => { if (x.ok) (await caches.open(F)).put(e.request, x.clone()); return x; }))); return; }
  if (u.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith((async () => {
    const c = await caches.open(C), old = await c.match(key, { ignoreVary: true, ignoreSearch: true });
    const net = fetch(e.request.mode === 'navigate' ? new Request(e.request.url, { cache: 'no-cache' }) : e.request).then(r => { if (r.ok && !r.redirected) e.waitUntil(c.put(key, r.clone())); return r; });
    if (!old) return net;
    net.catch(() => {});
    return Promise.race([net.then(r => (r.ok ? r : old), () => old), new Promise(r => setTimeout(() => r(old), 3500))]);
  })());
});
