(function (global) {
  var Modele  = (typeof require !== "undefined") ? require("./modele.js")  : global.Modele;
  var Legende = (typeof require !== "undefined") ? require("./legende.js") : global.Legende;

  // Ce que dit la voix à chaque stimulus (26/11/2026). Romain enregistre les
  // mots lui-même, un court fichier par mot, que audio.js joue par Web Audio
  // à l'instant exact du stimulus. La voix de synthèse démarrait avec un
  // retard variable et se faisait couper. Tant que les fichiers n'existent
  // pas, audio.js retombe sur la voix de synthèse de l'appareil, avec les
  // mêmes mots.

  // Passe à true une fois les fichiers de assets/voix/ produits par
  // outils/decouper-voix.py ET ajoutés à FICHIERS dans service-worker.js
  // (sinon l'iPad hors ligne ne les aurait pas). Tant que c'est false, aucun
  // fichier n'est demandé.
  var ENREGISTREE = true;   // enregistrement de Romain du 26/11/2026

  var DOSSIER = "assets/voix/";
  var EXTENSION = ".wav";

  // L'ordre dans lequel Romain lit les mots : outils/decouper-voix.py
  // attribue les mots découpés dans cet ordre-là.
  var ORDRE = Modele.DIRECTIONS.concat(Modele.NOMS_COULEURS, ["stop"]);

  // Les directions avec les mots de l'écran et de la légende (« avant »,
  // « arrière droite »...), jamais « haut » ou « bas » : le patient entend
  // ce qu'il voit écrit.
  function mot(cle) {
    if (cle === "stop") return "stop";
    if (Object.prototype.hasOwnProperty.call(Modele.COULEURS, cle)) return cle;
    if (Modele.DIRECTIONS.indexOf(cle) !== -1) return Legende.mot(cle).toLowerCase();
    return null;
  }

  // Nom de fichier : le mot prononcé, sans accent ni espace (« arriere-droite »).
  function fichier(cle) {
    var m = mot(cle);
    if (!m) return null;
    return DOSSIER + m.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ /g, "-") + EXTENSION;
  }

  var Voix = { ENREGISTREE: ENREGISTREE, ORDRE: ORDRE, mot: mot, fichier: fichier };
  if (typeof module !== "undefined" && module.exports) module.exports = Voix;
  else global.Voix = Voix;
})(typeof globalThis !== "undefined" ? globalThis : this);
