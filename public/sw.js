// Exile SSF Offline-Ready PWA Service Worker (v3.58.0)
// - Navigation requests: Network-First (cache: 'no-cache') so new deploys always serve fresh index.html
// - Immutable hashed /assets/*: Cache-First after strict Content-Type check (never caches HTML SPA fallbacks as JS/CSS)
// - Live API routes (/api/*): Network-Only so Cloudflare league and stash data are never stale

const CACHE_NAME = 'exile-ssf-pwa-v358';
const APP_SHELL_URLS = ['/manifest.webmanifest', '/logo.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL_URLS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('exile-ssf-pwa-') && k !== CACHE_NAME)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Never intercept cross-origin requests or live backend API calls
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  // Navigation requests: Network-first with no-cache so new deploys never load stale index.html
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req, { cache: 'no-cache' })
        .then((res) => {
          const ct = (res.headers.get('content-type') || '').toLowerCase();
          if (res && res.ok && ct.includes('text/html')) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match('/index.html').then((cached) => cached || caches.match('/')))
    );
    return;
  }

  // Hashed build assets & icons: Network-first for JS/CSS, never cache HTML SPA fallback as an asset
  if (
    url.pathname.startsWith('/assets/') ||
    url.pathname.startsWith('/images/') ||
    url.pathname.endsWith('.png') ||
    url.pathname.endsWith('.svg') ||
    url.pathname.endsWith('.webp') ||
    url.pathname.endsWith('.webmanifest')
  ) {
    const isCodeAsset = url.pathname.endsWith('.js') || url.pathname.endsWith('.css');
    event.respondWith(
      caches.match(req).then((cached) => {
        const networkFetch = fetch(req)
          .then((res) => {
            const ct = (res.headers.get('content-type') || '').toLowerCase();
            // Reject caching if Cloudflare returned index.html (SPA fallback) for a missing hashed JS/CSS chunk
            if (res && res.ok && !(isCodeAsset && ct.includes('text/html'))) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
            }
            return res;
          })
          .catch(() => cached);
        // Content-hashed /assets/* files are immutable per deploy, so returning a valid cached copy is instant & safe
        return cached || networkFetch;
      })
    );
  }
});
