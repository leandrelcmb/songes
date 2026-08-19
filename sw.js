/**
 * Service worker du Bestiaire des Songes.
 *
 * Objectif : l'application doit s'ouvrir instantanément et fonctionner
 * sans réseau — on la consulte en jeu, parfois en 4G capricieuse.
 *
 * Stratégie : « stale-while-revalidate ». On sert immédiatement la version
 * en cache, et on rafraîchit en arrière-plan. La mise à jour est donc
 * visible au lancement suivant, sans jamais faire attendre.
 *
 * Après avoir modifié index.html, incrémentez VERSION : sans ça, les
 * appareils déjà installés garderont l'ancienne version en cache.
 */

const VERSION = 'songes-v3';

const RESSOURCES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icones/icone-192.png',
  './icones/icone-512.png',
  './icones/icone-180.png',
  './icones/icone-maskable-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(VERSION)
      // addAll échoue en bloc si une seule ressource manque : on tolère
      // les absences pour ne pas empêcher l'installation.
      .then((c) => Promise.allSettled(RESSOURCES.map((r) => c.add(r))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((cles) => Promise.all(
        cles.filter((c) => c !== VERSION).map((c) => caches.delete(c))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const { request } = e;

  // On ne gère que nos propres pages : les liens vers les sources
  // externes doivent passer par le réseau normalement.
  if (request.method !== 'GET') return;
  if (new URL(request.url).origin !== self.location.origin) return;

  e.respondWith(
    caches.open(VERSION).then(async (cache) => {
      const enCache = await cache.match(request, { ignoreSearch: true });

      const reseau = fetch(request)
        .then((reponse) => {
          if (reponse && reponse.ok) cache.put(request, reponse.clone());
          return reponse;
        })
        .catch(() => null);

      if (enCache) return enCache;

      const frais = await reseau;
      if (frais) return frais;

      // Hors-ligne et jamais visité : on renvoie la page principale
      // plutôt qu'une erreur de navigateur.
      if (request.mode === 'navigate') {
        const repli = await cache.match('./index.html');
        if (repli) return repli;
      }
      return new Response('Hors-ligne', {
        status: 503,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    })
  );
});
