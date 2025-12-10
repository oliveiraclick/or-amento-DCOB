const CACHE_NAME = 'devestima-v2';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/manifest.json',
  '/index.css',
  '/index.tsx'
  // Note: API calls are intentionally excluded
];

// Install Event
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
});

// Activate Event (Cleanup old caches)
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(
        keyList.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch Event - Network First for API, Stale-While-Revalidate for static
self.addEventListener('fetch', (event) => {
  // Ignora requisições não-http (ex: chrome-extension)
  if (!event.request.url.startsWith('http')) return;

  // 1. API Calls (Gemini/Google) -> Network Only (don't cache AI responses yet)
  if (event.request.url.includes('google') || event.request.url.includes('generativelanguage')) {
    return;
  }

  // 2. Static Assets -> Stale-While-Revalidate
  // Serve from cache immediately, then update cache from network
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cachedResponse = await cache.match(event.request);

      const fetchPromise = fetch(event.request)
        .then((networkResponse) => {
          // Update cache with new version
          if (networkResponse.status === 200) {
            cache.put(event.request, networkResponse.clone());
          }
          return networkResponse;
        })
        .catch(() => {
          // Network failed
          if (cachedResponse) return cachedResponse;
          // Fallback logic could go here
        });

      return cachedResponse || fetchPromise;
    })
  );
});