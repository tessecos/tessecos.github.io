/* Sky Lanterns service worker: keeps the app working offline. Bump VERSION when files change. */
var VERSION = "sky-lantern-v2";
var SHELL = [
  "./",
  "./css/app.css",
  "./js/app.js",
  "./manifest.webmanifest",
  "./icons/icon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/maskable-512.png",
  "./icons/apple-touch-icon.png",
  "./assets/sfx/match-pick.mp3",
  "./assets/sfx/match-scrape.mp3",
  "./assets/sfx/match-flare.mp3",
  "./assets/sfx/match-loop.mp3",
  "./assets/sfx/paper-catch.mp3",
  "./assets/sfx/fire-loop.mp3",
  "./assets/sfx/pen-write.mp3",
  "/assets/share.js"
];
// Cached when present; the app falls back to a synthesized sound without it.
var OPTIONAL = ["./assets/sfx/fireworks.mp3"];

self.addEventListener("install", function (event) {
  event.waitUntil(caches.open(VERSION).then(function (cache) {
    return cache.addAll(SHELL.map(function (u) { return new Request(u, { cache: "reload" }); })).then(function () {
      return Promise.all(OPTIONAL.map(function (u) {
        return fetch(new Request(u, { cache: "reload" })).then(function (res) { if (res.ok) return cache.put(u, res); }).catch(function () {});
      }));
    });
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf("sky-lantern-") === 0 && k !== VERSION; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (event) {
  var req = event.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  var scope = new URL("./", self.registration.scope).pathname;
  if (url.pathname.indexOf(scope) !== 0 && url.pathname !== "/assets/share.js") return;

  if (req.mode === "navigate") {
    event.respondWith(fetch(req).then(function (res) {
      if (res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put("./", copy); }); }
      return res;
    }).catch(function () {
      return caches.match("./").then(function (r) { return r || Response.error(); });
    }));
    return;
  }

  // Stale-while-revalidate for scripts, styles, icons and sounds.
  event.respondWith(caches.open(VERSION).then(function (cache) {
    return cache.match(req, { ignoreSearch: true }).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res.ok && res.status === 200) cache.put(req, res.clone());
        return res;
      }).catch(function () { return hit || Response.error(); });
      return hit || net;
    });
  }));
});
