// 一度開いた画面と海図タイルを端末に残し、圏外でも表示する
const APP = 'app-v1', TILES = 'tiles-v1', MAX = 4000
const HOSTS = ['tiles.openwaters.io', 'tiles.versatiles.org', 'cyberjapandata.gsi.go.jp']
self.addEventListener('install', e => e.waitUntil(caches.open(APP).then(c => c.addAll(['./', 'app.js', 'app.css', 'manifest.webmanifest', 'icon.svg', 'sprites/freenauticalchart.json', 'sprites/freenauticalchart.png', 'sprites/freenauticalchart@2x.json', 'sprites/freenauticalchart@2x.png'])).then(() => self.skipWaiting())))
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== APP && x !== TILES).map(x => caches.delete(x)))).then(() => clients.claim())))
let n = 0
async function trim(c) { if (++n % 200) return; const k = await c.keys(); for (const r of k.slice(0, Math.max(0, k.length - MAX))) await c.delete(r) }
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return
  const own = u.origin === location.origin; if (!own && !HOSTS.includes(u.hostname)) return
  e.respondWith(caches.open(own ? APP : TILES).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: own })
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()).then(() => own || trim(c)); return r })
    // 自分のファイルは新しい版を優先、タイルは保存分を先に出して裏で更新
    if (own) return net.catch(() => hit || Response.error())
    if (hit) { e.waitUntil(net.catch(() => {})); return hit }
    return net
  }))
})
