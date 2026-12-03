/* 디알레고 학부모 앱 서비스워커 (2026-12-03 · 공통주소+전용비밀번호)
   화면은 항상 최신을 받아 오고(네트워크 우선), 오프라인일 때만 마지막 화면을 보여 준다.
   학생 데이터(data/·pdfs/)는 캐시에 남기지 않는다. */
var CACHE = 'dialego-parent-v3';
var SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-32.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(SHELL.map(function (u) { return c.add(new Request(u, {cache:'reload'})).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var u = new URL(req.url);
  if (u.origin !== self.location.origin) return;
  if (u.pathname.indexOf('/data/') >= 0 || u.pathname.indexOf('/pdfs/') >= 0) return;

  e.respondWith(
    fetch(req, req.mode === 'navigate' ? {cache:'reload'} : {cache:'no-store'}).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
      }
      return res;
    }).catch(function () {
      return caches.match(req, {ignoreSearch: true}).then(function (hit) { return hit || Response.error(); });
    })
  );
});
