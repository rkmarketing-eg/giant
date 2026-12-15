/*
  sw.js — عامل الخدمة (service worker).

  بيمشي على قاعدتين:
  1) التنقل بين الصفحات (navigation) بيتجاب من الشبكة الأول، عشان أي تحديث
     يوصل فورًا؛ ولو مفيش نت بيرجع النسخة المتخزنة.
  2) الملفات (css/js/صور) بتتجاب من الكاش الأول، والكاش بيتجدد لما رقم
     الإصدار تحت يتغير مع كل نشر.

  ملاحظة مهمة: الكاش ده بتاع الملفات بس. بيانات الشغل بتاعة المستخدم
  (localStorage) مالهاش علاقة بالكاش، فالتحديث عمره ما بيمسحها.
*/

const VERSION = 'giant-v3';
const SHELL = [
  './',
  './index.html',
  './app.css',
  './app.js',
  './manifest.webmanifest',
  './favicon.svg',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png',
  './icon-192-maskable.png',
  './icon-512-maskable.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== VERSION).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  // الصفحة نفسها: الشبكة الأول، والكاش لو مفيش نت
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(VERSION).then((cache) => cache.put('./index.html', copy));
          return response;
        })
        .catch(() => caches.match('./index.html').then((hit) => hit || caches.match('./')))
    );
    return;
  }

  // الملفات: الكاش الأول
  event.respondWith(
    caches.match(request).then((hit) => {
      if (hit) return hit;
      return fetch(request).then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const copy = response.clone();
          caches.open(VERSION).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});

// الزر «حدّث» بيبعت الرسالة دي عشان العامل الجديد ياخد مكان القديم فورًا
self.addEventListener('message', (event) => {
  if (event.data === 'skip-waiting') self.skipWaiting();
});
