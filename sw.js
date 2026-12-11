/* EHAB ADS — يخلي الموقع ينثبت كتطبيق، ويعرض رسالة واضحة إذا انقطع النت.
   الصفحة تنجاب من النت دائماً، حتى أي تعديل ننشره يوصل فوراً. */
var CACHE = "ehab-ads-v1";
var CORE = ["icon-192.png"];

var OFFLINE = '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8">' +
  '<meta name="viewport" content="width=device-width, initial-scale=1"><title>EHAB ADS</title>' +
  '<style>body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:system-ui,sans-serif;background:#fff;color:#10151c;text-align:center;padding:24px}' +
  'img{width:88px;height:88px;border-radius:20px}h1{font-size:20px;margin:18px 0 6px}p{color:#56616f;margin:0 0 18px}' +
  'button{font:inherit;font-weight:700;border:0;border-radius:12px;padding:12px 22px;background:#d92d20;color:#fff}</style></head>' +
  '<body><div><img src="icon-192.png" alt=""><h1>ماكو اتصال بالإنترنت</h1><p>تأكد من النت وارجع جرّب.</p>' +
  '<button onclick="location.reload()">إعادة المحاولة</button></div></body></html>';

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;      // المخزن وواتساب والخطوط: ما نلمسهن
  if (/\.mp4$/i.test(url.pathname)) return;              // الفيديو يتحمّل مباشرة

  if (req.mode === "navigate") {
    e.respondWith(fetch(req).catch(function () {
      return new Response(OFFLINE, { headers: { "Content-Type": "text/html; charset=utf-8" } });
    }));
    return;
  }

  e.respondWith(caches.match(req).then(function (hit) {
    var net = fetch(req).then(function (res) {
      if (res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
      return res;
    });
    return hit || net;
  }));
});
