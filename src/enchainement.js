(function (global) {
  var Modele = (typeof require !== "undefined") ? require("./modele.js") : global.Modele;

  // Un enchaînement (26/12/2026) : plusieurs exercices existants, dans l'ordre,
  // lancés d'une seule touche. Il ne contient que des réglages, jamais ce
  // qu'un patient a fait :
  //   { id, nom, repos (s), etapes: [{ exercice: <id>, series }] }
  // L'exercice est désigné par son identifiant, pas recopié : modifié, il
  // l'est aussi dans l'enchaînement. `series` ne vaut que dans l'enchaînement.

  var REPOS_MIN = 10, REPOS_MAX = 180, REPOS_DEFAUT = 30;
  var SERIES_MAX = 20;          // même plafond que l'écran de réglages
  var ETAPES_MIN = 2;
  var INTRO = 10;               // s, annonce avant le tout premier exercice : le temps de se placer
  var PREAVIS = 3000;           // ms, signal sonore avant la fin du repos

  function defaut() { return { id: null, nom: "", repos: REPOS_DEFAUT, etapes: [] }; }

  function entier(v, min, max) {
    return typeof v === "number" && Math.floor(v) === v && v >= min && v <= max;
  }

  // À durcir avec la même prudence que Modele.valider() : un enchaînement
  // refusé ici n'est plus proposé au lancement suivant. Un exercice supprimé
  // n'est PAS une erreur (voir resoudre()).
  function valider(x) {
    if (x === null || typeof x !== "object" || Array.isArray(x)) {
      return ["Impossible de charger cet enchaînement : données manquantes ou incorrectes."];
    }
    var erreurs = [];
    if (typeof x.nom !== "string") erreurs.push("Le nom de l'enchaînement est manquant ou invalide.");
    if (!Array.isArray(x.etapes)) {
      erreurs.push("La liste des exercices de l'enchaînement est manquante ou mal formée.");
    } else {
      if (x.etapes.length < ETAPES_MIN) erreurs.push("Ajoutez au moins deux exercices.");
      for (var i = 0; i < x.etapes.length; i++) {
        var etape = x.etapes[i];
        if (!etape || typeof etape !== "object" || typeof etape.exercice !== "string" || !etape.exercice) {
          erreurs.push("L'exercice n° " + (i + 1) + " de l'enchaînement est mal formé.");
        } else if (!entier(etape.series, 1, SERIES_MAX)) {
          erreurs.push("Le nombre de séries doit être compris entre 1 et " + SERIES_MAX + ".");
        }
      }
    }
    if (!entier(x.repos, REPOS_MIN, REPOS_MAX)) {
      erreurs.push("Le repos entre deux exercices doit être compris entre " + REPOS_MIN + " et " + REPOS_MAX + " s.");
    }
    return erreurs;
  }

  function trouver(exercices, id) {
    for (var i = 0; i < exercices.length; i++) if (exercices[i].id === id) return exercices[i];
    return null;
  }

  // Les exercices prêts à lancer, chacun en copie avec le nombre de séries de
  // l'enchaînement. Un exercice supprimé depuis est sauté : l'enchaînement
  // garde sa place, et il y revient si on le restaure (« Exercices d'origine »).
  function resoudre(x, exercices) {
    var sortie = [];
    x.etapes.forEach(function (etape) {
      var source = trouver(exercices, etape.exercice);
      if (!source) return;
      var e = JSON.parse(JSON.stringify(source));
      e.series = etape.series;
      // Un exercice d'une seule série peut ne pas porter de repos : valider()
      // ne l'exige qu'à partir de deux.
      if (!(e.repos >= 0)) e.repos = Modele.defaut().repos;
      sortie.push(e);
    });
    return sortie;
  }

  function nbManquants(x, exercices) {
    return x.etapes.filter(function (etape) { return !trouver(exercices, etape.exercice); }).length;
  }

  // Noms des enchaînements qui utilisent un exercice, pour prévenir avant de le supprimer.
  function utilisant(enchainements, idExercice) {
    return enchainements.filter(function (x) {
      return x.etapes.some(function (etape) { return etape.exercice === idExercice; });
    }).map(function (x) { return x.nom; });
  }

  // Durée estimée d'un exercice (s). Exacte quand la série a une durée ;
  // calculée sur l'intervalle moyen quand elle a un nombre de stimuli.
  function dureeExercice(e, series) {
    var serie;
    if (e.fin.type === "duree") serie = e.fin.duree;
    else {
      var moyen = (e.acceleration && e.acceleration.actif) ? (e.acceleration.debut + e.acceleration.fin) / 2
                : e.intervalle.type === "aleatoire" ? (e.intervalle.min + e.intervalle.max) / 2 : e.intervalle.valeur;
      serie = e.fin.stimuli * moyen / 1000;
    }
    var repos = e.repos >= 0 ? e.repos : Modele.defaut().repos;
    return series * ((e.decompte ? 3 : 0) + serie) + (series - 1) * repos;
  }

  function duree(x, exercices) {
    var prets = resoudre(x, exercices);
    if (!prets.length) return 0;
    return INTRO + (prets.length - 1) * x.repos +
      prets.reduce(function (total, e) { return total + dureeExercice(e, e.series); }, 0);
  }

  function texteDuree(s) { return s > 0 ? "environ " + Math.max(1, Math.round(s / 60)) + " min" : "0 min"; }

  function texteSecondes(s) {
    s = Math.round(s);
    if (s < 60) return s + " s";
    var reste = s % 60;
    return Math.floor(s / 60) + " min" + (reste ? " " + (reste < 10 ? "0" : "") + reste : "");
  }

  // « Code couleur — la couleur est la direction » : devant le tiret, ce que
  // le patient lit de loin ; derrière, la précision utile au kiné.
  function nomCourt(nom) { return String(nom).split(" — ")[0].trim() || String(nom); }
  function precision(nom) { return String(nom).split(" — ").slice(1).join(" — ").trim(); }

  // Compte à rebours de l'annonce. Le temps lui est donné (comme au moteur),
  // ce qui le rend testable et juste après un arrêt.
  function compteARebours(dureeMs) {
    var origine = null, arret = null, decalage = 0, signale = dureeMs <= PREAVIS;
    function restant(t) {
      if (origine === null) origine = t;
      return Math.max(0, dureeMs - ((arret === null ? t : arret) - origine - decalage));
    }
    return {
      restant: restant,
      arreter: function (t) { restant(t); if (arret === null) arret = t; },
      reprendre: function (t) { if (arret !== null) { decalage += t - arret; arret = null; } },
      arrete: function () { return arret !== null; },
      // Vrai une seule fois, trois secondes avant la fin.
      signal: function (t) {
        if (signale || arret !== null || restant(t) > PREAVIS) return false;
        signale = true;
        return true;
      }
    };
  }

  var Enchainement = {
    REPOS_MIN: REPOS_MIN, REPOS_MAX: REPOS_MAX, SERIES_MAX: SERIES_MAX, INTRO: INTRO,
    defaut: defaut, valider: valider, resoudre: resoudre, nbManquants: nbManquants, utilisant: utilisant,
    dureeExercice: dureeExercice, duree: duree, texteDuree: texteDuree, texteSecondes: texteSecondes,
    nomCourt: nomCourt, precision: precision, compteARebours: compteARebours
  };
  if (typeof module !== "undefined" && module.exports) module.exports = Enchainement;
  else global.Enchainement = Enchainement;
})(typeof globalThis !== "undefined" ? globalThis : this);
