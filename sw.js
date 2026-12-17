const VERSION = "aura-pwa-v1";
const CORE = [
  "./",
  "index.html",
  "vitrina-25d.html",
  "vitrina-2d.html",
  "favicon.svg",
  "manifest.webmanifest",
  "assets/fonts/cormorant-garamond-latin.woff2",
  "assets/fonts/cormorant-garamond-latin-ext.woff2",
  "assets/fonts/jost-latin.woff2",
  "assets/fonts/jost-latin-ext.woff2",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "icons/apple-touch-icon.png"
];
const IMAGES = [
  "img/anillo-oro.webp", "img/anillo-plata.webp", "img/anillo.webp", "img/aretes-oro.webp",
  "img/aretes.webp", "img/argollas.webp", "img/bandolera-arena.webp", "img/bandolera-vino.webp",
  "img/bandolera.webp", "img/bolso-chocolate.webp", "img/bolso-mini.webp", "img/brillo-caramelo.webp",
  "img/brillo.webp", "img/cartera-camel.webp", "img/cartera-larga.webp", "img/cartera-negra.webp",
  "img/cartera-nude.webp", "img/cartera-roja.webp", "img/clutch-negro.webp", "img/clutch-plata.webp",
  "img/clutch.webp", "img/collar-perlas.webp", "img/collar-plata.webp", "img/collar.webp",
  "img/dije-cristal.webp", "img/dije.webp", "img/esmalte-nude.webp", "img/esmalte-vino.webp",
  "img/esmalte.webp", "img/labial-frambuesa.webp", "img/labial-rojo.webp", "img/labial.webp",
  "img/mascara-marron.webp", "img/mascara.webp", "img/mochila-azul.webp", "img/mochila-beige.webp",
  "img/mochila-chocolate.webp", "img/mochila-escolar.webp", "img/mochila-estampada.webp",
  "img/mochila-gris.webp", "img/mochila-menta.webp", "img/mochila-mini.webp", "img/mochila-negra.webp",
  "img/mochila-piel.webp", "img/mochila-rose.webp", "img/mochila-viajera.webp", "img/mochila-vino.webp",
  "img/paleta-rose.webp", "img/paleta.webp", "img/pulsera-oro.webp", "img/pulsera-plata.webp",
  "img/pulsera.webp", "img/rinonera-gris.webp", "img/rinonera.webp", "img/rubor-coral.webp",
  "img/rubor-durazno.webp", "img/rubor.webp", "img/set-anillos.webp", "img/tote-negra.webp",
  "img/tote.webp"
];
const PRECACHE = CORE.concat(IMAGES);

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Páginas: primero la red para tener la versión más reciente; si no hay conexión, la copia guardada.
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(VERSION).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() =>
          caches.match(req).then((hit) => hit || caches.match("vitrina-25d.html") || caches.match("index.html"))
        )
    );
    return;
  }

  // Recursos estáticos: primero la caché y se actualiza en segundo plano.
  event.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(VERSION).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => hit);
      return hit || net;
    })
  );
});
