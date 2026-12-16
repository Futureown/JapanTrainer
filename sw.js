// Macht die App offline nutzbar: online immer die neueste Fassung, sonst die gespeicherte.

const CACHE = "japantrainer-7";
const FILES = [
  "./", "index.html", "manifest.webmanifest", "css/style.css",
  "js/app.js", "js/dom.js", "js/store.js", "js/speech.js", "js/recorder.js", "js/writing.js", "js/faces.js", "js/art.js", "js/cards.js", "js/lesson.js", "js/views.js",
  "content/curriculum.js", "content/day01.js", "content/day02.js", "content/day03.js", "content/readings.js",
  "icons/icon.svg", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const list = await (await fetch("audio/liste.json", { cache: "no-cache" })).json();
    const clips = Object.values(list).flatMap((name) => [`audio/${name}.mp3`, `audio/${name}-langsam.mp3`]);
    await cache.addAll([...FILES, "audio/liste.json", ...clips].map((url) => new Request(url, { cache: "no-cache" })));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("japantrainer-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const { request } = e;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(request, { cache: "no-cache" })
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          e.waitUntil(caches.open(CACHE).then((c) => c.put(request, copy)));
        }
        return res;
      })
      .catch(async () => (await caches.match(request, { ignoreSearch: true })) || Response.error()),
  );
});
