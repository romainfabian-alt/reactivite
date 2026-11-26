(function (global) {
  // Affichage clair ou bleu nuit, aux couleurs du cabinet (26/11/2026).
  // « Auto » suit le réglage de l'appareil, y compris quand il bascule seul
  // le soir. C'est une préférence d'affichage de cet appareil : elle vit
  // dans la mémoire du navigateur sous sa propre clé, à part des exercices,
  // et ne part jamais dans un export. Le script en tête d'index.html fait
  // la même résolution avant le premier dessin, pour éviter un éclair clair
  // en mode sombre.
  var CLE = "reactivite.apparence";
  var CHOIX = ["auto", "clair", "sombre"];

  function resoudre(choix, systemeSombre) {
    if (choix === "clair" || choix === "sombre") return choix;
    return systemeSombre ? "sombre" : "clair";
  }

  function creer(fen) {
    var requete = null;
    try { requete = fen.matchMedia ? fen.matchMedia("(prefers-color-scheme: dark)") : null; } catch (e) { requete = null; }

    var choixDeLaVisite = null;

    function lire() {
      if (choixDeLaVisite) return choixDeLaVisite;
      var a = null;
      try { a = fen.localStorage.getItem(CLE); } catch (e) { a = null; }
      return CHOIX.indexOf(a) !== -1 ? a : "auto";
    }

    function appliquer() {
      var choix = lire();
      var html = fen.document.documentElement;
      html.setAttribute("data-apparence", choix);
      html.setAttribute("data-theme", resoudre(choix, !!(requete && requete.matches)));
    }

    function choisir(choix) {
      if (CHOIX.indexOf(choix) === -1) return;
      choixDeLaVisite = choix;
      // Mémoire pleine ou indisponible : le choix vaut au moins pour cette visite.
      try { fen.localStorage.setItem(CLE, choix); } catch (e) { /* sans gravité */ }
      appliquer();
    }

    if (requete) {
      if (requete.addEventListener) requete.addEventListener("change", appliquer);
      else if (requete.addListener) requete.addListener(appliquer);
    }
    appliquer();

    return { lire: lire, choisir: choisir, CHOIX: CHOIX };
  }

  var Apparence = { CLE: CLE, CHOIX: CHOIX, resoudre: resoudre, creer: creer };
  if (typeof module !== "undefined" && module.exports) module.exports = Apparence;
  else global.Apparence = Apparence;
})(typeof globalThis !== "undefined" ? globalThis : this);
