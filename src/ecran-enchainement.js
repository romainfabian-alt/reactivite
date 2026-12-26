(function (global) {
  var Enchainement = global.Enchainement;
  var Legende = global.Legende;

  // Le déroulé d'un enchaînement (26/12/2026) : annonce, exercice, annonce,
  // exercice... L'exercice lui-même reste celui de ecran-exercice.js ; cet
  // écran n'ajoute que ce qu'il y a entre deux, et la fin. Rien n'est écrit
  // sur l'appareil : quitté, l'enchaînement repart du début.
  // `brouillon` : essai lancé depuis la composition, on y revient en quittant.
  function afficher(racine, app, enchainement, brouillon) {
    var etapes = Enchainement.resoudre(enchainement, app.stockage.lister());
    if (!etapes.length) throw new Error("Cet enchaînement ne contient plus aucun exercice.");
    var total = etapes.length;
    var faits = {};              // rang -> séries faites, pour le bilan affiché à la fin seulement
    var commence = false;        // un exercice a démarré : l'annonce suivante est un vrai repos
    var demonter = null;         // ménage de l'étape affichée (annonce ou exercice)

    app.audio.debloquer();       // le geste de lancement est notre seule fenêtre sur iOS
    app.veille.prendre();        // gardé d'un bout à l'autre, repos compris

    function vider() {
      var d = demonter;
      demonter = null;
      if (d) d();
      racine.innerHTML = "";
    }

    function quitter() {
      if (brouillon) app.aller("composer", { enchainement: enchainement });
      else app.aller("liste", {});
    }

    function annoncer(i) {
      vider();
      if (i >= total) { terminer(); return; }
      demonter = annonce(i, (commence ? enchainement.repos : Enchainement.INTRO) * 1000, commence);
    }

    function jouer(i) {
      vider();
      commence = true;
      demonter = global.EcranExercice.afficher(racine, app, etapes[i], {
        rang: i + 1, total: total,
        surFin: function () { faits[i] = etapes[i].series; annoncer(i + 1); },
        surRefaire: function () { jouer(i); },
        surPasser: function () { annoncer(i + 1); },
        surQuitter: quitter
      });
    }

    // Entre deux exercices : le nom du suivant, sa consigne en grand, le temps
    // qui reste. Toucher l'écran arrête le temps et montre les boutons, sans
    // cacher la consigne : le kiné peut l'expliquer.
    function annonce(i, dureeMs, repos) {
      var e = etapes[i], boucle = null, fini = false;
      var compte = Enchainement.compteARebours(dureeMs);
      var consigne = Legende.annonce(e);
      var nom = Enchainement.nomCourt(e.nom);

      var scene = div("scene annonce" + (consigne.tuiles.length > 4 ? " dense" : ""));
      var tete = div("annonce-tete"), rang = div("annonce-rang"), titre = div("annonce-nom" + (nom.length > 18 ? " long" : ""));
      rang.textContent = (i === 0 ? "Pour commencer" : i === total - 1 ? "Pour finir" : "Ensuite") +
        " · exercice " + (i + 1) + " sur " + total;
      titre.textContent = nom;
      tete.appendChild(rang); tete.appendChild(titre);
      scene.appendChild(tete);
      scene.insertAdjacentHTML("beforeend", global.EcranExercice.legendeHTML(consigne, false));

      var dans = div("annonce-dans"), mots = document.createElement("span"), chiffre = document.createElement("b");
      mots.textContent = "Départ dans";
      dans.appendChild(mots); dans.appendChild(chiffre);
      scene.appendChild(dans);

      var commandes = div("commandes");
      commandes.appendChild(bouton(repos ? "Reprendre le repos" : "Reprendre", "", function () {
        compte.reprendre(performance.now());
        scene.classList.remove("figee");
        mots.textContent = "Départ dans";
      }));
      commandes.appendChild(bouton("Partir maintenant", "fantome", function () { jouer(i); }));
      if (i > 0) commandes.appendChild(bouton("Refaire le précédent", "fantome", function () { jouer(i - 1); }));
      commandes.appendChild(bouton(i < total - 1 ? "Passer cet exercice" : "Terminer ici", "fantome", function () { annoncer(i + 1); }));
      commandes.appendChild(bouton("Quitter", "fantome", quitter));
      scene.appendChild(commandes);

      scene.onclick = function () {
        if (compte.arrete()) return; // déjà arrêté : les boutons décident
        compte.arreter(performance.now());
        app.audio.silence();
        scene.classList.add("figee");
        mots.textContent = repos ? "Repos arrêté à" : "Départ arrêté à";
      };
      racine.appendChild(scene);

      function tourner() {
        if (fini) return;
        var t = performance.now(), restant = compte.restant(t);
        chiffre.textContent = Math.ceil(restant / 1000);
        if (compte.signal(t) && e.son.signalReprise) app.audio.signalReprise();
        if (restant <= 0 && !compte.arrete()) {
          // Sans ce filet, un exercice qui échoue à s'ouvrir laisserait
          // l'annonce figée à zéro, sans un mot.
          try { jouer(i); } catch (erreur) { app.echec(erreur); }
          return;
        }
        boucle = requestAnimationFrame(tourner);
      }
      tourner();

      return function () {
        fini = true;
        if (boucle) cancelAnimationFrame(boucle);
        app.audio.silence();
      };
    }

    function terminer() {
      app.veille.relacher();
      var nb = Object.keys(faits).length;
      var series = Object.keys(faits).reduce(function (s, i) { return s + faits[i]; }, 0);
      var fin = div("voile"), titre = document.createElement("h2"), bilan = div("bilan");
      titre.textContent = "Terminé";
      bilan.textContent = nb + (nb > 1 ? " exercices" : " exercice") + (nb < total ? " sur " + total : "") +
        " · " + series + (series > 1 ? " séries" : " série");
      fin.appendChild(titre); fin.appendChild(bilan);
      fin.appendChild(bouton("Refaire l'enchaînement", "", function () {
        app.aller("enchainement", { enchainement: enchainement, brouillon: brouillon });
      }));
      fin.appendChild(bouton(brouillon ? "Retour à la composition" : "Retour à la liste", "fantome", quitter));
      racine.appendChild(fin);
    }

    annoncer(0);

    return function () {
      vider();
      app.veille.relacher();
      app.audio.silence();
    };
  }

  function div(classe) {
    var d = document.createElement("div");
    d.className = classe;
    return d;
  }

  function bouton(texte, classe, onClick) {
    var b = document.createElement("button");
    b.className = "bouton " + classe;
    b.textContent = texte;
    b.onclick = function (ev) { ev.stopPropagation(); onClick(); };
    return b;
  }

  global.EcranEnchainement = { afficher: afficher };
})(typeof globalThis !== "undefined" ? globalThis : this);
