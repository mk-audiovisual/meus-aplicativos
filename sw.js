// Meus Aplicativos — MK Audiovisual | Service worker (shell offline)
// Desenvolvido por Claudinho Maceió
// Cache-first: a página lançadora abre mesmo sem internet.
// Os aplicativos em si abrem online (cada um numa nova aba).
var CACHE = "meus-aplicativos-v10";
var ARQUIVOS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./tutorial-meus-aplicativos.mp4",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/icon-180.png",
  "./icons/icon-32.png",
  "./icons/controle-de-frota.png",
  "./icons/controle-de-ponto.png"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(ARQUIVOS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return; // só o nosso site
  if (e.request.mode === "navigate") {
    // Pagina: rede primeiro para a versao nova aparecer na hora;
    // cache so como reserva offline.
    e.respondWith(
      fetch(e.request, { cache: "no-store" }).then(function (resp) {
        if (resp && resp.ok) {
          var copia = resp.clone();
          caches.open(CACHE).then(function (c) { c.put("./index.html", copia); });
        }
        return resp;
      }).catch(function () { return caches.match("./index.html", { ignoreSearch: true }); })
    );
    return;
  }
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(function (r) {
      if (r) return r;
      return fetch(e.request).then(function (resp) {
        if (resp && resp.ok) {
          var copia = resp.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copia); });
        }
        return resp;
      }).catch(function () {
        return caches.match("./index.html");
      });
    })
  );
});
