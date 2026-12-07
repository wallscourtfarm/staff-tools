// Hazel display: keeps a copy of the page so the Fire still opens it with no Wi-Fi (e.g. the 4am reload).
// The page itself: network first, saved copy if offline. Google Fonts: saved copy first.
// Everything else (weather, term dates, the Mac relay) goes straight to the network as normal.
var CACHE = 'hazel-display-v1';

// Save the page straight away: the first visit happens before this worker is in charge, so it is never caught below.
self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return fetch(self.registration.scope, { cache: 'no-cache' }).then(function (res) { if (res.ok) return c.put(self.registration.scope, res); });
  }).catch(function () {}));
});
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);

  if (req.mode === 'navigate' && url.origin === location.origin) {
    var key = url.origin + url.pathname; // ignore ?v=... so every version shares one saved copy
    e.respondWith(
      fetch(req).then(function (res) {
        if (res.ok && res.type === 'basic') {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(key, copy); });
        }
        return res;
      }).catch(function () {
        return caches.open(CACHE).then(function (c) { return c.match(key); }).then(function (hit) {
          return hit || new Response('<p style="font:24px sans-serif;padding:2em">No Wi-Fi yet. This page will open once the tablet has been online once.</p>',
            { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
        });
      })
    );
    return;
  }

  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(
      caches.open(CACHE).then(function (c) {
        return c.match(req).then(function (hit) {
          var net = fetch(req).then(function (res) { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; }).catch(function () { return hit; });
          return hit || net;
        });
      })
    );
  }
});
