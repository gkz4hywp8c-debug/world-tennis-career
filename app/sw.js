const CACHE='wtc-v1080-career-cache';
const PRECACHE=[
  './','./index.html','./styles.css','./cartoon.css','./fonts/lilita-one.woff2','./fonts/baloo-600.woff2','./fonts/baloo-800.woff2',
  './src/app.js','./src/engine.js','./src/career-memory.js','./src/match-screen.js','./src/point-animation.js','./src/cartoon-court.js','./src/visage.js','./src/tutorial.js','./src/sous-onglets.js','./src/boutique.js','./src/pub.js','./src/aide.js','./src/habillage.js','./src/carte.js','./src/illustrations.js','./src/tutorial-match.js','./src/icons.js',
  './src/save-codec.js','./src/save-guard.js','./src/save-store.js','./src/rescue.js','./src/match-report.js','./src/season-review.js','./src/legacy.js','./src/rules.js','./src/career-status.js',
  './manifest.webmanifest','./og.jpg',
  './icons/icon.svg','./icons/icon-180.png','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-512-maskable.png',
  './icons/favicon-32.png','./icons/favicon-48.png',
  './icons/logo-home.webp','./icons/logo-home.png'
];

const NETWORK_FIRST=/\/(index\.html|styles\.css|cartoon\.css|src\/.+\.js)(\?|$)|\/$|\/manifest\.webmanifest(\?|$)/;

/** Stable cache key: URL string so Vary: Origin on the live host cannot poison lookups. */
function cacheKey(request) {
  try {
    const url = typeof request === 'string' ? new URL(request, self.location.href) : new URL(request.url);
    return url.href;
  } catch {
    return typeof request === 'string' ? request : request.url;
  }
}

function matchCache(request) {
  const key = cacheKey(request);
  return caches.match(key, { ignoreVary: true, ignoreSearch: true })
    .then(hit => hit || caches.match(request, { ignoreVary: true, ignoreSearch: true }));
}

function putCache(request, response) {
  const key = cacheKey(request);
  return caches.open(CACHE).then(c => c.put(key, response));
}

function isNavigationRequest(request) {
  return request.mode === 'navigate';
}

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(PRECACHE.map(u => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  const path = url.pathname.replace(/\/+/g, '/');
  const networkFirst = NETWORK_FIRST.test(path) || path.endsWith('.js') || path.endsWith('.css') || path.endsWith('.html');

  if (networkFirst) {
    e.respondWith(
      fetch(e.request).then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          // Keep SW alive until the cache write finishes (no fire-and-forget).
          e.waitUntil(putCache(e.request, copy).catch(() => undefined));
        }
        return res;
      }).catch(() => matchCache(e.request).then(hit => {
        if (hit) return hit;
        // Never serve index.html for scripts/styles/images — only navigations.
        if (isNavigationRequest(e.request)) return matchCache('./index.html');
        return undefined;
      }))
    );
    return;
  }

  e.respondWith(
    matchCache(e.request).then(hit => {
      if (hit) return hit;
      return fetch(e.request).then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          e.waitUntil(putCache(e.request, copy).catch(() => undefined));
        }
        return res;
      }).catch(() => {
        if (isNavigationRequest(e.request)) return matchCache('./index.html');
        return undefined;
      });
    })
  );
});
