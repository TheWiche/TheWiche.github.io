/* Guarda la página para que abra sin internet. Al publicar cambios, sube el número de la versión. */
const VERSION = 'portafolio-1';
const ARCHIVOS = [
  './', 'fuentes/mona-sans.woff2', 'img/icono.svg',
  'img/acceso-panel-osc.webp', 'img/acceso-panel-cla.webp', 'img/acceso-tel-osc.webp', 'img/acceso-tel-cla.webp',
  'img/thebase.webp', 'img/kroma.webp', 'img/kroma-codigo.webp', 'img/vora-antes.webp', 'img/vora-despues.webp', 'img/vyro.webp',
  'img/estudio-foto.webp', 'img/turpial.webp', 'img/moto.webp',
  'img/i-acceso.svg', 'img/i-kroma.svg', 'img/i-thebase.webp', 'img/i-vora.webp', 'img/i-vyro.webp',
];

self.addEventListener('install', e => e.waitUntil(
  caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(n => Promise.all(n.filter(k => k.startsWith('portafolio-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  /* Solo lo propio: los demás proyectos de este dominio tienen sus páginas aparte. */
  const propio = url.origin === location.origin && ARCHIVOS.some(a => new URL(a, self.registration.scope).pathname === url.pathname);
  if (e.request.method !== 'GET' || !propio) return;
  const guardar = r => { if (r.ok) { const copia = r.clone(); caches.open(VERSION).then(c => c.put(url.pathname, copia)); } return r; };
  e.respondWith(e.request.mode === 'navigate'
    ? fetch(e.request).then(guardar).catch(() => caches.match(url.pathname))      /* la página: primero la red */
    : caches.match(url.pathname).then(r => r || fetch(e.request).then(guardar))); /* imágenes y letra: primero lo guardado */
});
