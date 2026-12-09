'use strict';
// Retire the experimental Phone PWA without touching site data or other apps.
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => {
 event.waitUntil((async () => {
  try {
   const keys = await caches.keys();
   await Promise.all(keys.filter(key => key.startsWith('gs-phone-pwa-')).map(key => caches.delete(key)));
  } finally {
   await self.registration.unregister();
  }
 })());
});
