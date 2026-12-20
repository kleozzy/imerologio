'use strict';
// Service worker της έκδοσης web (iPad): κρατά την εφαρμογή στη συσκευή ώστε να
// ανοίγει και χωρίς internet. Τα δεδομένα ΔΕΝ περνούν από εδώ· μένουν στη
// συσκευή (localStorage) και στο αρχείο του MEGA.
// Το build.mjs συμπληρώνει την έκδοση και τη λίστα αρχείων.
const VERSION = "bca98f953528";
const ASSETS = ["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","apple-touch-icon.png"];
const CACHE = 'imerologio-' + VERSION;

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(ASSETS.map(url => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(key => key.startsWith('imerologio-') && key !== CACHE)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim()));
});

// Πρώτα από τη συσκευή· νέα έκδοση φέρνει ο νέος service worker όταν υπάρχει internet.
// Αν η διεύθυνση δεν απαντά ή δεν υπάρχει πια (π.χ. κατέβηκε η σελίδα), ανοίγει η
// αποθηκευμένη εφαρμογή, όπως και χωρίς internet.
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const page = req.mode === 'navigate';
  const app = fallback => caches.match('./').then(hit => hit || fallback);
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(
      res => page && res.status >= 400 ? app(res) : res,
      () => page ? app(Response.error()) : Response.error())));
});
