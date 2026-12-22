// Offline cache for Master IELTS. Only touches caches named master-ielts-*,
// since other apps on the same github.io origin share this cache storage.
const CACHE = 'master-ielts-v1';  // bump when an icon or a recording changes: those are served cache-first
const CORE = ['./', './index.html', './listening.js', './reading.js', './writing.js', './speaking.js', './cards.js', './guide.js', './audio.js', './core.js', './figures.js', './claude.js', './runs.js', './views.js', './version.js', './update.js', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('master-ielts-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const cached = req => caches.open(CACHE).then(c => c.match(req, { ignoreSearch: true }));
const keep = (req, res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {}); } return res; };

// A recording is saved whole the first time it plays. Players ask for byte ranges
// (Safari won't play without them), so the part asked for is cut from the saved copy.
async function recording(req) {
  let res = await cached(req.url);
  if (!res) { res = await fetch(req.url); if (!res.ok) return res; keep(req.url, res); }
  const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') || '');
  if (!m) return res;
  const b = await res.blob(), from = +m[1], to = m[2] ? Math.min(+m[2], b.size - 1) : b.size - 1;
  if (from >= b.size) return new Response('', { status: 416, headers: { 'Content-Range': 'bytes */' + b.size } });
  return new Response(b.slice(from, to + 1, 'audio/mpeg'), { status: 206, headers: { 'Content-Type': 'audio/mpeg', 'Accept-Ranges': 'bytes', 'Content-Length': String(to - from + 1), 'Content-Range': `bytes ${from}-${to}/${b.size}` } });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url), own = url.origin === location.origin;
  // The page: network first so updates arrive, saved copy when offline.
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(res => keep('./index.html', res)).catch(() => cached('./index.html')));
    return;
  }
  // The app's scripts: also network first, so a new version shows on the next open.
  if (own && /\.(js|webmanifest)$/.test(url.pathname)) {
    e.respondWith(fetch(req).then(res => keep(req, res)).catch(() => cached(req)));
    return;
  }
  if (own && url.pathname.endsWith('.mp3')) { e.respondWith(recording(req)); return; }
  // Icons and the optional Google Fonts: saved copy first.
  if (own || url.hostname === 'fonts.gstatic.com' || url.hostname === 'fonts.googleapis.com') {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {}); }
      return res;
    })));
  }
});
