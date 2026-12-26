(function (global) {
  var Modele = (typeof require !== "undefined") ? require("./modele.js") : global.Modele;

  // Ce que l'écran d'exercice montre pendant le décompte 3-2-1 et pendant le
  // repos (refonte du 01/10/2026) : en code couleur ou en conflit, le patient
  // n'a plus à retenir une consigne orale. Donnée pure, dessinée par
  // l'écran d'exercice ; null quand il n'y a rien à expliquer.

  // Les mots d'un patient debout face à l'iPad : la flèche vers le haut veut
  // dire « avance », vers le bas « recule ».
  var MOTS = {
    "haut": "Avant", "haut-droite": "Avant droite", "droite": "Droite", "bas-droite": "Arrière droite",
    "bas": "Arrière", "bas-gauche": "Arrière gauche", "gauche": "Gauche", "haut-gauche": "Avant gauche"
  };
  function mot(direction) { return MOTS[direction] || direction; }

  function pour(e) {
    var titre = "", tuiles = [];
    if (e.mode === "mixte" && e.regle === "code") {
      titre = "La couleur donne la direction";
      e.couleurs.forEach(function (c) {
        if (e.code && e.code[c]) tuiles.push({ type: "code", couleur: c, direction: e.code[c], mot: mot(e.code[c]) });
      });
    } else if (e.mode === "mixte" && e.regle === "conflit" && e.conflit) {
      // La flèche d'exemple pointe à droite : la réponse attendue s'en déduit.
      tuiles.push({ type: "suivre", couleur: e.conflit.suivre, mot: "Suis la flèche", reponse: "droite" });
      tuiles.push({ type: "inverser", couleur: e.conflit.inverser, mot: "Fais l'inverse", reponse: Modele.oppose("droite") });
    } else if (e.mode === "mixte" && e.regle === "distracteur") {
      titre = "Suis la flèche, ignore la couleur";
    } else if (Modele.voixDiscordante(e)) {
      titre = e.conflitVoix.suivre === "voix" ? "Suis la voix, pas l'écran" : "Suis l'écran, pas la voix";
    }
    if (e.stop && e.stop.actif) {
      tuiles.push({ type: "stop", couleur: e.stop.couleur, forme: e.stop.type, mot: "Ne bouge pas" });
    }
    if (!titre && !tuiles.length) return null;
    return { titre: titre, tuiles: tuiles };
  }

  // L'annonce de l'exercice suivant, dans un enchaînement (26/12/2026) : la
  // légende ci-dessus, complétée d'une consigne pour les exercices qui n'en
  // ont pas. Textes validés par Romain le 26/12/2026. Jamais null. `voix`
  // demande le dessin du haut-parleur.
  function annonce(e) {
    var l = pour(e) || { titre: "", tuiles: [] };
    var sansEcran = !!(e.son && e.son.voix && e.son.audioSeul);
    // En code couleur à la voix, la correspondance reste indispensable : le
    // patient entend « rouge » et doit savoir où aller.
    if (sansEcran && !(e.mode === "mixte" && e.regle === "code")) {
      return { titre: "Écoute la voix", voix: true, tuiles: l.tuiles.filter(function (t) { return t.type === "stop"; }) };
    }
    if (!l.titre && e.mode === "directions") l.titre = "Suis la flèche";
    if (!l.titre && e.mode === "couleurs") {
      l.titre = "Écoute la consigne de ton kiné";
      l.tuiles = e.couleurs.map(function (c) {
        return { type: "couleur", couleur: c, forme: "couleur", mot: "" };
      }).concat(l.tuiles);
    }
    return l;
  }

  var Legende = { pour: pour, annonce: annonce, mot: mot };
  if (typeof module !== "undefined" && module.exports) module.exports = Legende;
  else global.Legende = Legende;
})(typeof globalThis !== "undefined" ? globalThis : this);
