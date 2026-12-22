// つながるときは最新版を表示し、オフラインや遅いときは保存済みの画面を出す。
// 公開するたびに VERSION と index.html の版表示を上げる（開いている画面も自動で切り替わる）
const VERSION = '2026-12-22.2';
const CACHE = 'shushi-app-' + VERSION;
const FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const old = (await caches.keys()).filter(k => k.startsWith('shushi-app-') && k !== CACHE);
  await Promise.all(old.map(k => caches.delete(k)));
  await self.clients.claim();
  // 待つと、再読み込みがこの処理の完了を待って止まるため、待たない
  if (old.length) for (const w of await self.clients.matchAll({ type: 'window' })) w.navigate(w.url).catch(() => {});
})()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const page = e.request.mode === 'navigate', key = page ? './' : e.request;
  const net = (async () => {
    const r = await fetch(page ? './' : e.request, { cache: 'no-cache' });
    if (r.ok) await (await caches.open(CACHE)).put(key, r.clone());
    return r;
  })();
  e.waitUntil(net.catch(() => {}));
  e.respondWith((async () => {
    const hit = await (await caches.open(CACHE)).match(key);
    if (!hit) return net;
    if (!page) return hit;
    const slow = new Promise(r => setTimeout(r, 3000));
    const r = await Promise.race([net.catch(() => {}), slow]);
    return r && r.ok ? r : hit;
  })());
});
