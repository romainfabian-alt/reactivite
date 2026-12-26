// Numéro de version du cache : à incrémenter (reactivite-v2, v3, ...) à
// CHAQUE modification d'un fichier listé dans FICHIERS. Sans ça, l'iPad déjà
// installé continue de servir l'ancienne version indéfiniment, hors ligne
// comme en ligne, et le kinésithérapeute ne verra jamais les corrections.
var CACHE = "reactivite-v14";
// Tous les caches de cette application commencent ainsi. L'origine (romainfabian-alt.github.io) est partagée avec les
// autres applications du cabinet (L'Oie Alpine, L'Oie Alpine à la maison), dont le stockage de cache est commun : on ne
// supprime jamais que les anciens caches de celle-ci.
var PREFIXE = "reactivite-";

var FICHIERS = [
  "./",
  "./index.html",
  "./style.css",
  "./manifest.webmanifest",
  "./assets/logo.svg",
  "./assets/favicon.svg",
  "./assets/icone-180.png",
  "./assets/icone-192.png",
  "./assets/icone-512.png",
  "./assets/logo-cabinet.png",
  "./assets/polices/Inter-Regular.ttf",
  "./assets/polices/Inter-Bold.ttf",
  "./assets/polices/InterTight-ExtraBold.ttf",
  "./assets/polices/OFL-Inter.txt",
  "./assets/polices/OFL-InterTight.txt",
  "./assets/voix/avant.wav",
  "./assets/voix/avant-droite.wav",
  "./assets/voix/droite.wav",
  "./assets/voix/arriere-droite.wav",
  "./assets/voix/arriere.wav",
  "./assets/voix/arriere-gauche.wav",
  "./assets/voix/gauche.wav",
  "./assets/voix/avant-gauche.wav",
  "./assets/voix/rouge.wav",
  "./assets/voix/vert.wav",
  "./assets/voix/bleu.wav",
  "./assets/voix/jaune.wav",
  "./assets/voix/orange.wav",
  "./assets/voix/blanc.wav",
  "./assets/voix/stop.wav",
  "./src/modele.js",
  "./src/aleatoire.js",
  "./src/generateur.js",
  "./src/moteur.js",
  "./src/exercices-livres.js",
  "./src/enchainement.js",
  "./src/stockage.js",
  "./src/rendu.js",
  "./src/legende.js",
  "./src/voix.js",
  "./src/audio.js",
  "./src/veille.js",
  "./src/apparence.js",
  "./src/ecran-liste.js",
  "./src/ecran-reglages.js",
  "./src/ecran-exercice.js",
  "./src/ecran-composer.js",
  "./src/ecran-enchainement.js",
  "./src/app.js"
];

self.addEventListener("install", function (e) {
  // "reload" : chaque fichier est repris sur le site. Sans ça, addAll() accepte
  // les copies que le navigateur garde 10 minutes (réglage de GitHub Pages) :
  // deux publications rapprochées rangeraient d'anciens fichiers sous le
  // nouveau CACHE, et l'iPad les garderait jusqu'à la version suivante.
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(FICHIERS.map(function (f) { return new Request(f, { cache: "reload" }); }));
  })
    .then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  // Purge des anciennes versions de cette application, sinon une mise à jour
  // laisserait cohabiter deux jeux de fichiers. Les caches des autres
  // applications du cabinet (même origine) ne sont jamais touchés.
  e.waitUntil(caches.keys().then(function (noms) {
    return Promise.all(noms.map(function (n) { return n !== CACHE && n.indexOf(PREFIXE) === 0 ? caches.delete(n) : null; }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (e) {
  // Cache d'abord : au cabinet, le réseau est la partie la moins fiable.
  e.respondWith(caches.match(e.request).then(function (r) {
    return r || fetch(e.request);
  }));
});
