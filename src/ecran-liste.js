(function (global) {
  var Modele = global.Modele;
  var Rendu = global.Rendu;
  var Enchainement = global.Enchainement;

  var filtreActif = "tous";

  // Le dernier exercice lancé porte un liseré cuivre (refonte du 01/10/2026).
  // Simple confort : si le stockage refuse, la liste s'affiche sans liseré.
  var CLE_DERNIER = "reactivite.dernier";
  function dernierLance() {
    try { return global.localStorage.getItem(CLE_DERNIER); } catch (e) { return null; }
  }
  function noterLance(id) {
    try { global.localStorage.setItem(CLE_DERNIER, id); } catch (e) { /* sans liseré, tant pis */ }
  }

  // Icônes dessinées, jamais des caractères (✎, 🗑) dont le rendu varie.
  var ICONES = {
    crayon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4"/></svg>',
    poubelle: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>',
    haut: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
    bas: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
    croix: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    jouer: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>',
    voix: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.2 6.3a8 8 0 0 1 0 11.4"/></svg>'
  };

  // Aperçu du stimulus en tête de carte : on reconnaît l'exercice d'un coup
  // d'oeil, avant de lire son nom.
  function apercu(e) {
    var hex = function (c) { return Rendu.fond(c); };
    var quatre = function (avecFleches) {
      return '<div class="apercu quatre">' + e.couleurs.slice(0, 4).map(function (c) {
        var dir = avecFleches && e.code ? e.code[c] : null;
        return '<span style="background:' + hex(c) + '">' + (dir ? Rendu.fleche(dir, "#FFFFFF", 70) : "") + "</span>";
      }).join("") + "</div>";
    };
    // Écran masqué (audio seul) : un haut-parleur plutôt qu'une flèche que
    // le patient ne verra jamais.
    if (e.son && e.son.voix && e.son.audioSeul) return '<div class="apercu voix">' + ICONES.voix + "</div>";
    if (e.mode === "couleurs") return quatre(false);
    if (e.mode === "mixte" && e.regle === "code") return quatre(true);
    var dir = e.directions.indexOf("haut") !== -1 ? (e.directions.length > 4 ? "haut-droite" : "haut") : e.directions[0];
    var couleur = "#F2EFE9";
    if (e.mode === "mixte" && e.regle === "conflit" && e.conflit) { dir = "droite"; couleur = hex(e.conflit.inverser); }
    else if (e.mode === "mixte") { dir = "gauche"; couleur = hex(e.couleurs[e.couleurs.length > 2 ? 2 : 0]); }
    return '<div class="apercu">' + Rendu.fleche(dir, couleur, 62) + "</div>";
  }

  function afficher(racine, app) {
    var exercices, enchainements;
    try {
      exercices = app.stockage.lister();
      enchainements = app.stockage.listerEnchainements();
    } catch (erreur) {
      afficherErreur(racine, erreur, app);
      return;
    }

    racine.innerHTML = "";

    var page = document.createElement("div");
    page.className = "page accueil";

    var entete = document.createElement("div");
    entete.className = "entete";
    // Aux couleurs du cabinet (26/11/2026) : logo et nom de Kiné Sport Tignes au-dessus du titre de l'appli.
    entete.innerHTML = '<img class="logo-cabinet" src="assets/logo-cabinet.png" alt="">' +
      '<div class="titres"><div class="cabinet">Kiné Sport Tignes</div><h1>Réactivité</h1></div>' +
      '<span class="compte"></span><span class="espace"></span>';
    entete.querySelector(".compte").textContent = exercices.length + (exercices.length > 1 ? " exercices" : " exercice");
    var enchainer = document.createElement("button");
    enchainer.className = "bouton fantome";
    enchainer.textContent = "+ Enchaînement";
    enchainer.onclick = function () { app.aller("composer", { enchainement: Enchainement.defaut() }); };
    entete.appendChild(enchainer);
    var plus = document.createElement("button");
    plus.className = "bouton";
    plus.textContent = "+ Nouvel exercice";
    plus.onclick = function () { app.aller("reglages", { exercice: Modele.defaut() }); };
    entete.appendChild(plus);
    page.appendChild(entete);

    // Un exercice écarté au chargement (devenu invalide depuis son dernier
    // enregistrement) n'est pas perdu — voir Stockage.charger() — mais reste
    // invisible tant qu'on ne le dit pas : le kiné doit savoir qu'il existe
    // encore et comment le récupérer, sans quoi il croira l'avoir perdu.
    var nbEcartes = 0;
    try { nbEcartes = app.stockage.nbEcartes(); } catch (erreur) { nbEcartes = 0; }
    if (nbEcartes > 0) page.appendChild(avisEcartes(nbEcartes));

    // Les enchaînements en tête (26/12/2026). Tant qu'il n'y en a aucun,
    // l'accueil reste celui d'avant, titres de section compris.
    var dernier = dernierLance();
    if (enchainements.length) {
      page.appendChild(titreSection("Enchaînements"));
      var suites = document.createElement("div");
      suites.className = "grille-suites";
      enchainements.forEach(function (x) { suites.appendChild(carteEnchainement(x, exercices, racine, app, x.id === dernier)); });
      page.appendChild(suites);
      page.appendChild(titreSection("Exercices", true));
    }

    // Le filtre n'apparaît qu'au-delà de six exercices : en dessous, il occupe
    // de la place sans rien résoudre.
    if (exercices.length > 6) page.appendChild(barreFiltres(racine, app));

    var visibles = exercices.filter(function (e) {
      return filtreActif === "tous" || e.mode === filtreActif;
    });

    if (visibles.length === 0) {
      var vide = document.createElement("p");
      vide.className = "vide";
      // Un filtre actif qui masque tout n'est pas la même situation qu'une
      // bibliothèque vraiment vide : le kiné ne doit pas croire qu'il a tout
      // perdu alors que ses exercices existent toujours, juste filtrés.
      if (filtreActif !== "tous" && exercices.length > 0) {
        vide.textContent = "Aucun exercice pour ce filtre. D'autres exercices existent : touchez « Tous » pour les revoir, ou « + Nouvel exercice » pour en créer un.";
      } else {
        vide.textContent = "Aucun exercice ici. Touchez « + Nouvel exercice » pour en créer un.";
      }
      page.appendChild(vide);
    }

    var grille = document.createElement("div");
    grille.className = "grille-ex";
    visibles.forEach(function (e) { grille.appendChild(carte(e, racine, app, e.id === dernier)); });
    if (visibles.length) page.appendChild(grille);

    page.appendChild(outils(racine, app));
    racine.appendChild(page);
  }

  // Filet de sécurité pour toute lecture du stockage qui échoue : la page ne
  // doit jamais rester blanche, même en dehors du tout premier lancement.
  // Même titre et même bouton de retour que l'écran d'erreur de app.js : le
  // kiné qui voit l'un ou l'autre doit reconnaître la même situation.
  function afficherErreur(racine, erreur, app) {
    racine.innerHTML = "";
    var page = document.createElement("div");
    page.className = "page";
    var titre = document.createElement("h1");
    titre.textContent = "Réactivité a rencontré un problème";
    var message = document.createElement("p");
    message.className = "erreur";
    message.textContent = "La liste des exercices n'a pas pu s'afficher. " +
      "Fermez l'application et relancez-la si le problème persiste.";
    var detail = document.createElement("p");
    detail.style.cssText = "font-size:12px;color:var(--texte-doux);margin-top:4px;";
    detail.textContent = (erreur && erreur.message) ? erreur.message : "Erreur inattendue.";
    var retour = document.createElement("button");
    retour.className = "bouton";
    retour.textContent = "Retour à la liste des exercices";
    retour.onclick = function () { app.aller("liste", {}); };
    page.appendChild(titre);
    page.appendChild(message);
    page.appendChild(detail);
    page.appendChild(retour);
    racine.appendChild(page);
  }

  function avisEcartes(nb) {
    var p = document.createElement("p");
    p.className = "vide";
    p.textContent = (nb === 1
        ? "1 exercice n'a pas pu être chargé (réglages devenus incompatibles)."
        : nb + " exercices n'ont pas pu être chargés (réglages devenus incompatibles).") +
      " Ils sont conservés et restent récupérables via « Exporter ».";
    return p;
  }

  function barreFiltres(racine, app) {
    var barre = document.createElement("div");
    barre.className = "filtres";
    [["tous", "Tous"], ["directions", "Directions"],
     ["couleurs", "Couleurs"], ["mixte", "Mixte"]].forEach(function (f) {
      var b = document.createElement("button");
      b.className = "filtre";
      b.textContent = f[1];
      b.setAttribute("aria-pressed", String(filtreActif === f[0]));
      b.onclick = function () { filtreActif = f[0]; afficher(racine, app); };
      barre.appendChild(b);
    });
    return barre;
  }

  // Une carte par exercice (refonte du 01/10/2026) : l'aperçu du stimulus,
  // le mode en petites capitales cuivre, le nom, le contenu et le rythme, puis
  // la durée et le bouton de lancement. Toucher la carte lance l'exercice ;
  // crayon et poubelle ne la lancent jamais.
  function carte(e, racine, app, recente) {
    var c = document.createElement("div");
    c.className = "carte-ex" + (recente ? " recente" : "");
    c.setAttribute("role", "button");
    c.setAttribute("tabindex", "0");
    c.setAttribute("aria-label", "Lancer " + e.nom);
    var lancer = function () { noterLance(e.id); app.aller("exercice", { exercice: e }); };
    c.onclick = lancer;
    c.onkeydown = function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); lancer(); } };

    var d = Modele.carte(e);
    c.innerHTML =
      '<div class="haut">' + apercu(e) + '<div class="icones"></div></div>' +
      '<span class="mode"><span class="point"></span><span class="texte-mode"></span></span>' +
      '<h2 class="nom"></h2><div class="details"></div>' +
      '<div class="pied"><span class="volume"></span><span class="lancer">' + ICONES.jouer + "</span></div>";
    c.querySelector(".texte-mode").textContent = d.mode;
    c.querySelector(".nom").textContent = e.nom;
    c.querySelector(".details").textContent = (d.contenu ? d.contenu + " · " : "") + d.rythme;
    c.querySelector(".volume").textContent = d.volume;

    var crayon = document.createElement("button");
    crayon.className = "icone";
    crayon.setAttribute("aria-label", "Modifier " + e.nom);
    crayon.innerHTML = ICONES.crayon;
    crayon.onclick = function (ev) { ev.stopPropagation(); app.aller("reglages", { exercice: e }); };

    var poubelle = document.createElement("button");
    poubelle.className = "icone";
    poubelle.setAttribute("aria-label", "Supprimer " + e.nom);
    poubelle.innerHTML = ICONES.poubelle;
    poubelle.onclick = function (ev) {
      ev.stopPropagation();
      if (confirm("Supprimer « " + e.nom + " » ?" + avisEnchainements(app, e.id))) {
        try {
          app.stockage.supprimer(e.id);
          afficher(racine, app);
        } catch (err) {
          // Sans ce filet, l'exception meurt dans le gestionnaire de clic et
          // le kiné croit l'exercice supprimé alors qu'il ne l'est pas.
          alert(err.message);
        }
      }
    };

    var icones = c.querySelector(".icones");
    icones.appendChild(crayon); icones.appendChild(poubelle);
    return c;
  }

  function titreSection(texte, suite) {
    var h = document.createElement("h2");
    h.className = "titre-section" + (suite ? " suite" : "");
    h.textContent = texte;
    return h;
  }

  // Un exercice supprimé reste nommé dans l'enchaînement, qui le saute : le
  // kiné le sait avant de confirmer.
  function avisEnchainements(app, idExercice) {
    var noms = Enchainement.utilisant(app.stockage.listerEnchainements(), idExercice);
    if (!noms.length) return "";
    var liste = noms.map(function (n) { return "« " + n + " »"; }).join(", ");
    return "\n\n" + (noms.length > 1 ? "Les enchaînements " + liste + " l'utilisent : ils se feront sans lui."
                                    : "L'enchaînement " + liste + " l'utilise : il se fera sans lui.");
  }

  // La carte d'un enchaînement : l'étiquette « New » (demandée par Romain le
  // 26/12/2026) la distingue d'un exercice simple. Une touche lance tout.
  function carteEnchainement(x, exercices, racine, app, recente) {
    var prets = Enchainement.resoudre(x, exercices);
    var manquants = Enchainement.nbManquants(x, exercices);
    var c = document.createElement("div");
    c.className = "carte-suite" + (recente ? " recente" : "");
    c.setAttribute("role", "button");
    c.setAttribute("tabindex", "0");
    c.setAttribute("aria-label", (prets.length ? "Lancer l'enchaînement " : "Modifier l'enchaînement ") + x.nom);
    // Plus aucun exercice à lancer : la carte ouvre la composition.
    var lancer = function () {
      if (!prets.length) { app.aller("composer", { enchainement: x }); return; }
      noterLance(x.id);
      app.aller("enchainement", { enchainement: x });
    };
    c.onclick = lancer;
    c.onkeydown = function (ev) {
      if (ev.target === c && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); lancer(); }
    };

    c.innerHTML = '<div class="gauche"><h2 class="nom"><span class="texte-nom"></span> <span class="etiquette">New</span></h2>' +
      '<div class="details"></div><div class="fil">' + prets.map(apercu).join("") + "</div></div>" +
      '<div class="droite"><div class="icones"></div><span class="lancer">' + ICONES.jouer + "</span></div>";
    c.querySelector(".texte-nom").textContent = x.nom;
    c.querySelector(".details").textContent = nbExercices(prets.length) + " · " +
      Enchainement.texteDuree(Enchainement.duree(x, exercices)) + " · " +
      ("repos " + Enchainement.texteSecondes(x.repos)).replace(/ /g, "\u00a0") + // jamais « repos » seul en bout de ligne
      (manquants ? " · " + manquants + (manquants > 1 ? " supprimés" : " supprimé") : "");

    var crayon = document.createElement("button");
    crayon.className = "icone";
    crayon.setAttribute("aria-label", "Modifier " + x.nom);
    crayon.innerHTML = ICONES.crayon;
    crayon.onclick = function (ev) { ev.stopPropagation(); app.aller("composer", { enchainement: x }); };

    var poubelle = document.createElement("button");
    poubelle.className = "icone";
    poubelle.setAttribute("aria-label", "Supprimer " + x.nom);
    poubelle.innerHTML = ICONES.poubelle;
    poubelle.onclick = function (ev) {
      ev.stopPropagation();
      if (!confirm("Supprimer l'enchaînement « " + x.nom + " » ?\n\nSes exercices restent dans la liste.")) return;
      try { app.stockage.supprimerEnchainement(x.id); afficher(racine, app); }
      catch (err) { alert(err.message); }
    };
    var icones = c.querySelector(".icones");
    icones.appendChild(crayon); icones.appendChild(poubelle);
    return c;
  }

  function outils(racine, app) {
    var barre = document.createElement("div");
    barre.className = "outils-bas";

    var exporter = document.createElement("button");
    exporter.className = "bouton fantome";
    exporter.textContent = "Exporter";
    exporter.onclick = function () { exporterSauvegarde(racine, app); };

    var importer = document.createElement("button");
    importer.className = "bouton fantome";
    importer.textContent = "Importer";
    var champ = document.createElement("input");
    champ.type = "file";
    champ.accept = "application/json";
    champ.hidden = true;
    champ.onchange = function () {
      var f = champ.files[0];
      // Vidé tout de suite : sinon réimporter deux fois de suite le même
      // fichier ne redéclenche pas onchange, faute de changement de valeur.
      champ.value = "";
      if (!f) return;
      var lecteur = new FileReader();
      lecteur.onload = function () {
        try {
          // Fichier contrôlé d'abord : un fichier illisible affiche son
          // erreur sans poser de question inutile.
          var nbFichier = app.stockage.verifierImport(lecteur.result);
          var nbActuels = app.stockage.lister().length;
          var suitesFichier = app.stockage.enchainementsImport(lecteur.result);
          var suitesActuelles = app.stockage.listerEnchainements().length;
          if (!confirm(messageImport(nbActuels, nbFichier, suitesActuelles, suitesFichier))) return;
          app.stockage.importer(lecteur.result);
          afficher(racine, app);
        }
        catch (err) { alert(err.message); }
      };
      lecteur.readAsText(f);
    };
    importer.appendChild(champ);
    importer.onclick = function () { champ.click(); };

    var restaurer = document.createElement("button");
    restaurer.className = "bouton fantome";
    restaurer.textContent = "Exercices d'origine";
    restaurer.onclick = function () {
      try {
        app.stockage.restaurerLivres();
        afficher(racine, app);
      } catch (err) {
        // Même filet que pour la suppression : une restauration silencieusement
        // ratée est pire qu'un message d'erreur.
        alert(err.message);
      }
    };

    barre.appendChild(selecteurAffichage(app));
    barre.appendChild(exporter); barre.appendChild(importer); barre.appendChild(restaurer);
    return barre;
  }

  // « Affichage : Auto · Clair · Sombre » (26/11/2026) : préférence de cet
  // appareil seulement, voir apparence.js.
  function selecteurAffichage(app) {
    var bloc = document.createElement("div");
    bloc.className = "affichage";
    var lib = document.createElement("span");
    lib.className = "affichage-lib";
    lib.textContent = "Affichage";
    bloc.appendChild(lib);
    var noms = { auto: "Auto", clair: "Clair", sombre: "Sombre" };
    var actuel = app.apparence.lire();
    app.apparence.CHOIX.forEach(function (c) {
      var b = document.createElement("button");
      b.className = "choix";
      b.textContent = noms[c];
      b.setAttribute("aria-pressed", c === actuel ? "true" : "false");
      b.onclick = function () {
        app.apparence.choisir(c);
        Array.prototype.forEach.call(bloc.querySelectorAll(".choix"), function (x) {
          x.setAttribute("aria-pressed", x === b ? "true" : "false");
        });
      };
      bloc.appendChild(b);
    });
    return bloc;
  }

  function nbExercices(n) { return n + (n > 1 ? " exercices" : " exercice"); }

  function nbSuites(n) { return n + (n > 1 ? " enchaînements" : " enchaînement"); }

  // `suitesFichier` vaut null pour un export d'avant le 26/12/2026 : les
  // enchaînements de l'appareil sont alors gardés, et on le dit.
  function messageImport(nbActuels, nbFichier, suitesActuelles, suitesFichier) {
    var avecSuites = suitesFichier !== null && (suitesActuelles > 0 || suitesFichier > 0);
    return "L'import remplace tous les exercices " + (avecSuites ? "et enchaînements " : "") +
      "de cet appareil par ceux du fichier.\n\n" +
      "Sur cet appareil : " + nbExercices(nbActuels) + (avecSuites ? ", " + nbSuites(suitesActuelles) : "") + "\n" +
      "Dans le fichier : " + nbExercices(nbFichier) + (avecSuites ? ", " + nbSuites(suitesFichier) : "") + "\n\n" +
      "Ce qui a été créé seulement sur cet appareil sera perdu : exportez-le d'abord pour le garder.\n\n" +
      (suitesFichier === null && suitesActuelles > 0 ? "Ce fichier ne contient pas d'enchaînement : ceux de cet appareil sont gardés.\n\n" : "") +
      "Importer quand même ?";
  }

  function autonome() {
    return global.navigator.standalone === true ||
      (typeof global.matchMedia === "function" &&
       global.matchMedia("(display-mode: standalone)").matches);
  }

  // L'export est l'unique sauvegarde d'exercices qui représentent des heures
  // de réglage : on essaie les moyens du plus fiable sur iPad au plus
  // universel, plutôt que de supposer qu'un lien de téléchargement suffit.
  function exporterSauvegarde(racine, app) {
    var contenu = app.stockage.exporter();
    var nomFichier = "reactivite-exercices.json";
    var fichier;
    try {
      fichier = new File([contenu], nomFichier, { type: "application/json" });
    } catch (e) {
      fichier = new Blob([contenu], { type: "application/json" });
    }

    // 1. Le partage natif : le bon geste sur iPad, mais seulement si le
    // navigateur confirme savoir partager CE fichier précis, pas juste texte.
    var partage = global.navigator && typeof global.navigator.share === "function" &&
      typeof global.navigator.canShare === "function" &&
      global.navigator.canShare({ files: [fichier] });

    if (partage) {
      global.navigator.share({ files: [fichier], title: "Exercices Réactivité" }).catch(function (err) {
        // L'utilisateur qui ferme la feuille de partage sans rien choisir
        // n'a commis aucune erreur : rien à lui signaler.
        if (err && err.name === "AbortError") return;
        secoursExport(racine, contenu, nomFichier);
      });
      return;
    }

    // 2. Le téléchargement classique par lien, réservé aux contextes où il a
    // une chance de fonctionner : jamais dans une app installée sur l'écran
    // d'accueil, où ce mécanisme est notoirement silencieux en cas d'échec.
    if (!autonome() && document.createElement("a").download !== undefined) {
      try {
        var a = document.createElement("a");
        var url = URL.createObjectURL(fichier);
        a.href = url;
        a.download = nomFichier;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        // Certains navigateurs traitent le téléchargement de façon différée :
        // on ne libère l'adresse temporaire qu'après un court délai.
        global.setTimeout(function () { URL.revokeObjectURL(url); }, 30000);
        return;
      } catch (e) {
        // On tombe dans le dernier recours ci-dessous.
      }
    }

    // 3. Dernier recours qui ne peut pas échouer : le contenu affiché,
    // sélectionnable, avec un bouton pour le copier dans le presse-papiers.
    secoursExport(racine, contenu, nomFichier);
  }

  function secoursExport(racine, contenu, nomFichier) {
    var voile = document.createElement("div");
    voile.className = "voile";

    var titre = document.createElement("h2");
    titre.textContent = "Sauvegarde de vos exercices";
    voile.appendChild(titre);

    var explication = document.createElement("p");
    explication.className = "bilan";
    explication.textContent = "Le partage et le téléchargement ne sont pas possibles ici. Copiez ce texte et collez-le dans un fichier (" + nomFichier + ") ou un message pour le conserver.";
    voile.appendChild(explication);

    var zone = document.createElement("textarea");
    zone.className = "secours-export";
    zone.value = contenu;
    zone.readOnly = true;
    voile.appendChild(zone);

    var copier = document.createElement("button");
    copier.className = "bouton";
    copier.textContent = "Copier";
    copier.onclick = function () {
      zone.focus();
      zone.select();
      var revenirAuLibelle = function () {
        global.setTimeout(function () { copier.textContent = "Copier"; }, 1500);
      };
      if (global.navigator.clipboard && global.navigator.clipboard.writeText) {
        global.navigator.clipboard.writeText(contenu).then(function () {
          copier.textContent = "Copié";
          revenirAuLibelle();
        }).catch(function () {
          try { document.execCommand("copy"); copier.textContent = "Copié"; revenirAuLibelle(); }
          catch (e) { /* le texte reste sélectionné, le kiné peut copier à la main */ }
        });
      } else {
        try { document.execCommand("copy"); copier.textContent = "Copié"; revenirAuLibelle(); }
        catch (e) { /* le texte reste sélectionné, le kiné peut copier à la main */ }
      }
    };
    voile.appendChild(copier);

    var fermer = document.createElement("button");
    fermer.className = "bouton fantome";
    fermer.textContent = "Fermer";
    fermer.onclick = function () { voile.remove(); };
    voile.appendChild(fermer);

    racine.appendChild(voile);
    zone.focus();
    zone.select();
  }

  global.EcranListe = { afficher: afficher, apercu: apercu, ICONES: ICONES };
})(typeof globalThis !== "undefined" ? globalThis : this);
