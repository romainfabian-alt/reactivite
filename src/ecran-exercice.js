(function (global) {
  var Rendu   = global.Rendu;
  var Moteur  = global.Moteur;
  var Modele  = global.Modele;
  var Legende = global.Legende;

  // La légende de l'exercice (refonte du 01/10/2026) : en code couleur ou en
  // conflit, le patient voit ce que veut dire chaque couleur pendant le 3-2-1
  // et pendant le repos, au lieu de retenir une consigne orale. Chaque tuile
  // montre le stimulus tel qu'il apparaîtra. Les textes viennent de
  // legende.js (constantes) ; les couleurs passent par Rendu, qui les valide.
  function legendeHTML(legende, compacte) {
    if (!legende) return "";
    var tuiles = legende.tuiles.map(function (t) {
      var hex = Rendu.fond(t.couleur), carre, dessous = "";
      if (t.type === "code") {
        carre = '<div class="carre" style="background:' + hex + '">' + Rendu.fleche(t.direction, "#FFFFFF", 66) + "</div>";
      } else if (t.type === "suivre" || t.type === "inverser") {
        carre = '<div class="carre sombre">' + Rendu.fleche("droite", hex, 66) + "</div>";
        dessous = '<div class="reponse">' + Rendu.fleche(t.reponse, "#F2EFE9", 100) + "</div>";
      } else if (t.forme === "couleur") {
        carre = '<div class="carre" style="background:' + hex + '"></div>';
      } else {
        carre = '<div class="carre sombre">' + Rendu.stop(hex, 66) + "</div>";
      }
      return '<div class="tuile-legende">' + carre + '<div class="mot">' + t.mot + "</div>" + dessous + "</div>";
    }).join("");
    return '<div class="legende' + (compacte ? " compacte" : "") + '">' +
      // Sans tuile, le titre EST la consigne (« Suis l'écran, pas la voix ») :
      // il passe en grand, lisible à 3 mètres comme les tuiles.
      (legende.titre ? '<div class="legende-titre' + (tuiles ? "" : " seule") + '">' + legende.titre + "</div>" : "") +
      (legende.voix ? '<div class="haut-parleur">' + global.EcranListe.ICONES.voix + "</div>" : "") +
      (tuiles ? '<div class="legende-tuiles">' + tuiles + "</div>" : "") + "</div>";
  }

  // `suite` : présent quand l'exercice fait partie d'un enchaînement (voir
  // ecran-enchainement.js). Il dit quoi faire à la fin et porte les boutons de
  // la pause ; le verrou de veille lui appartient, repos compris.
  // `brouillon` : essai lancé depuis les réglages (« Tester »). On y revient en
  // quittant, sinon les changements pas encore enregistrés seraient perdus.
  function afficher(racine, app, exercice, suite, brouillon) {
    var moteur = Moteur.creer(exercice, Date.now() % 100000);
    var legende = Legende.pour(exercice);
    var scene, zone, voile = null, boucle = null, origine = null, termine = false;
    var idAffiche = null; // identifiant du stimulus actuellement affiché, pour valider les "effacer"

    app.audio.debloquer();   // le geste de lancement est notre seule fenêtre sur iOS
    app.veille.prendre();

    scene = document.createElement("div");
    scene.className = "scene";
    zone = document.createElement("div");
    zone.className = "stimulus";
    scene.appendChild(zone);
    scene.onclick = basculerPause;
    racine.appendChild(scene);

    function relancer() { app.aller("exercice", { exercice: exercice, brouillon: brouillon }); }
    function sortir() {
      if (brouillon) app.aller("reglages", { exercice: exercice });
      else app.aller("liste", {});
    }
    var texteSortie = brouillon ? "Retour aux réglages" : "Retour à la liste";

    function poser(html) { zone.innerHTML = html; }
    function fondEcran(couleur) { scene.style.backgroundColor = Rendu.fond(couleur); }

    function appliquer(ev) {
      if (ev.type === "decompte") {
        fondEcran(null);
        poser('<div class="avant-depart"><div class="decompte">' + ev.valeur + "</div>" + legendeHTML(legende, false) + "</div>");
        if (exercice.son.bip) app.audio.bip();
        return;
      }
      if (ev.type === "debut-serie") { fondEcran(null); poser(""); return; }

      if (ev.type === "stimulus") {
        var s = ev.stimulus;
        idAffiche = ev.idStimulus;
        if (exercice.son.bip) app.audio.bip();
        if (exercice.son.voix) app.audio.annoncer(annonce(s));

        if (exercice.son.audioSeul) { fondEcran(null); poser(""); return; }

        if (s.stop) {
          if (exercice.stop.type === "couleur") { fondEcran(exercice.stop.couleur); poser(""); }
          else { fondEcran(null); poser(Rendu.stop(Rendu.fond(exercice.stop.couleur), exercice.taille)); }
          return;
        }

        if (Modele.utiliseDirections(exercice)) {
          fondEcran(null);
          poser(Rendu.fleche(s.direction, Rendu.fond(s.couleur) === "#000000" ? "#FFFFFF" : Rendu.fond(s.couleur), exercice.taille));
        } else {
          fondEcran(s.couleur);
          poser("");
        }
        return;
      }

      if (ev.type === "effacer") {
        // Le moteur peut émettre un effacement périmé, arrivé après le
        // stimulus suivant : ne rien faire évite d'effacer à tort un
        // stimulus déjà à l'écran, faute de correspondance d'identifiant.
        if (ev.idStimulus !== idAffiche) return;
        idAffiche = null;
        fondEcran(null);
        poser("");
        return;
      }

      if (ev.type === "repos") {
        fondEcran(null);
        poser('<div class="repos"><div class="suite">Série ' + ev.suivante + " sur " + exercice.series + " dans</div>" +
              '<div class="restant"></div>' + legendeHTML(legende, true) + "</div>");
        return;
      }

      if (ev.type === "signal-reprise") {
        if (exercice.son.signalReprise) app.audio.signalReprise();
        return;
      }

      if (ev.type === "fin") { terminer(ev); }
    }

    // Le stimulus, pas la réponse : annoncer la réponse en règle conflit
    // supprimerait tout le travail d'inhibition. Rend la clé du mot
    // (direction, couleur ou "stop") ; voix.js dit quel mot prononcer
    // (« avant », « arrière »... comme à l'écran depuis le 26/11/2026).
    function annonce(s) {
      if (s.annonce) return s.annonce;   // conflit voix-écran (generateur.js)
      if (s.stop) return "stop";
      if (s.direction) return s.direction;
      return s.couleur;
    }

    function tourner(horloge) {
      // Sans ce filet, une exception levée en traitant un événement saute la
      // dernière ligne (la replanification) : la boucle s'arrête pour de bon
      // et l'exercice reste figé sur son dernier stimulus, sans le moindre
      // message pour le kinésithérapeute.
      try {
        if (origine === null) origine = horloge;
        var t = horloge - origine;

        var evts = moteur.evenementsJusqua(t);
        for (var i = 0; i < evts.length; i++) appliquer(evts[i]);

        var etat = moteur.etat(t);
        if (etat.phase === "repos") {
          var champ = zone.querySelector(".restant");
          if (champ) champ.textContent = etat.restant;
        }

        if (!termine) boucle = requestAnimationFrame(tourner);
      } catch (erreur) {
        interrompre();
      }
    }

    function interrompre() {
      // On réutilise le démontage normal (mêmes libérations qu'une sortie
      // propre), puis on affiche un écran explicite : mieux vaut un exercice
      // qui s'arrête en le disant qu'un exercice qui fait semblant de
      // continuer. Chaque étape est protégée pour qu'une seconde exception,
      // ici, ne relance jamais la boucle et ne reste jamais silencieuse.
      try {
        nettoyer();
      } catch (erreurNettoyage) {
        // Le ménage a déjà fait de son mieux ; on continue vers l'affichage
        // du message quoi qu'il arrive.
      }
      try {
        var ecran = document.createElement("div");
        ecran.className = "voile";
        var titre = document.createElement("h2");
        titre.textContent = "Exercice interrompu";
        var message = document.createElement("div");
        message.className = "bilan";
        message.textContent = "Une erreur inattendue a arrêté l'exercice.";
        ecran.appendChild(titre);
        ecran.appendChild(message);
        ecran.appendChild(bouton(texteSortie, sortir, "fantome"));
        racine.appendChild(ecran);
      } catch (erreurAffichage) {
        // Rien de plus à tenter : la boucle est déjà arrêtée, on ne la
        // relance pas et on ne propage pas cette seconde exception.
      }
    }

    function basculerPause() {
      if (termine) return;
      // Aucune image encore rendue : origine n'est posée qu'à la première
      // frame de tourner(). Un appui plus rapide que ça n'arrive jamais avec
      // un doigt humain, mais la garde ne coûte rien et évite un calcul sur
      // une référence absente.
      if (origine === null) return;
      var maintenant = performance.now() - origine;
      if (moteur.enPause()) return; // le voile porte les boutons, pas la scène
      moteur.pause(maintenant);
      app.audio.silence();
      voile = document.createElement("div");
      voile.className = "voile";
      if (suite) enteteSuite(voile, maintenant);
      voile.appendChild(bouton("Reprendre", function () {
        fermerVoile();
        moteur.reprendre(performance.now() - origine);
      }));
      if (suite) {
        voile.appendChild(bouton("Refaire cet exercice", suite.surRefaire, "fantome"));
        voile.appendChild(bouton(suite.rang < suite.total ? "Passer au suivant" : "Terminer ici", suite.surPasser, "fantome"));
        voile.appendChild(bouton("Quitter l'enchaînement", suite.surQuitter, "fantome"));
        racine.appendChild(voile);
        return;
      }
      voile.appendChild(bouton("Recommencer", relancer));
      voile.appendChild(bouton(brouillon ? texteSortie : "Quitter", sortir, "fantome"));
      racine.appendChild(voile);
    }

    // « Exercice 3 sur 4 · Code couleur · série 1 sur 2 » : où on en est, pour
    // le kiné qui décide de passer ou de refaire.
    function enteteSuite(voile, maintenant) {
      var etat = moteur.etat(maintenant);
      var serie = etat.phase === "serie" ? etat.serie : Math.min(etat.serie + 1, exercice.series);
      var titre = document.createElement("h2");
      titre.textContent = "Pause";
      var ou = document.createElement("div");
      ou.className = "bilan";
      ou.textContent = "Exercice " + suite.rang + " sur " + suite.total + " · " + global.Enchainement.nomCourt(exercice.nom) +
        " · série " + serie + " sur " + exercice.series;
      voile.appendChild(titre); voile.appendChild(ou);
    }

    function fermerVoile() {
      if (voile) { voile.remove(); voile = null; }
    }

    function terminer(ev) {
      termine = true;
      app.audio.silence();
      if (suite) { suite.surFin(ev); return; }
      app.veille.relacher();
      // La scène et son gestionnaire de clic n'ont plus lieu d'être sous
      // l'écran de fin : ils sont retirés plutôt que juste vidés, pour ne
      // rien laisser traîner qu'une garde doive neutraliser.
      scene.onclick = null;
      scene.remove();
      var fin = document.createElement("div");
      fin.className = "voile";
      var titre = document.createElement("h2");
      titre.textContent = "Terminé";
      var bilan = document.createElement("div");
      bilan.className = "bilan";
      bilan.textContent = ev.series + (ev.series > 1 ? " séries" : " série") +
                          " · " + ev.stimuli + " stimuli";
      fin.appendChild(titre); fin.appendChild(bilan);
      fin.appendChild(bouton("Refaire", relancer));
      fin.appendChild(bouton(texteSortie, sortir, "fantome"));
      racine.appendChild(fin);
    }

    // Fonction de démontage de l'écran : le routeur (app.aller) l'appelle
    // systématiquement avant d'afficher l'écran suivant, quel que soit le
    // chemin de navigation emprunté. Les boutons ci-dessus ne relâchent donc
    // plus rien eux-mêmes : ils naviguent via app.aller et laissent le
    // routeur déclencher ce ménage, qui reste ainsi unique. Sûre à appeler
    // deux fois : chaque relâchement est lui-même sans effet de bord au
    // second appel.
    function nettoyer() {
      termine = true;
      if (boucle) cancelAnimationFrame(boucle);
      if (!suite) app.veille.relacher();
      app.audio.silence();
      racine.innerHTML = "";
    }

    function bouton(texte, onClick, classe) {
      var b = document.createElement("button");
      b.className = "bouton " + (classe || "");
      b.textContent = texte;
      b.onclick = function (ev) { ev.stopPropagation(); onClick(); };
      return b;
    }

    boucle = requestAnimationFrame(tourner);

    return nettoyer; // rendu au routeur, qui l'appellera avant le prochain écran
  }

  global.EcranExercice = { afficher: afficher, legendeHTML: legendeHTML };
})(typeof globalThis !== "undefined" ? globalThis : this);
