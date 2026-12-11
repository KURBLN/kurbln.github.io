/* Mobility Log — service worker: offline-first app shell
   Copyright © 2026 Rafael Kudla. All rights reserved. See LICENSE.
   Generated at build time by build/service-worker-plugin.js — do not edit dist/sw.js. */
'use strict';
const CACHE = 'mobility-log-e1e3b0a24cda';
const ASSETS = [
  "./",
  "./app.html",
  "./assess.jpg",
  "./assets/app-DLC09iXm.css",
  "./assets/app-DjuTiX1o.js",
  "./assets/index-CKVD6dbV.css",
  "./assets/index-FF9gb4Lh.js",
  "./assets/mesh-CXRGyAQJ.js",
  "./assets/three.module-xQ7Coy4G.js",
  "./body.bin",
  "./distill.jpg",
  "./favicon.png",
  "./icon-192.png",
  "./icon-512.png",
  "./index.html",
  "./manifest.webmanifest",
  "./phone.jpg",
  "./train.jpg"
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* cache-first for shell assets, network fallback; stale cache refreshed in background */
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== self.location.origin) return;   // never cache third-party responses
  e.respondWith(
    caches.match(e.request, {ignoreSearch: true}).then(cached => {
      const fetched = fetch(e.request).then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      }).catch(() => cached || caches.match('./app.html'));
      return cached || fetched;
    })
  );
});
