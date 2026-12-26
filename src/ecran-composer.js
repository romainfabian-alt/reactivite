(function (global) {
  var Enchainement = global.Enchainement;

  // Composer un enchaînement (26/12/2026) : choisir des exercices, les ranger,
  // régler leurs séries et le repos. L'ordre se change avec des flèches plutôt
  // qu'en glissant : plus sûr au doigt, et sans conflit avec le défilement.
  function afficher(racine, app, enchainement) {
    var x = JSON.parse(JSON.stringify(enchainement)); // brouillon : rien n'est écrit avant Enregistrer
    var exercices = app.stockage.lister();
    var message = "";          // erreur affichée au-dessus des boutons
    var ICONES = global.EcranListe.ICONES, apercu = global.EcranListe.apercu;

    function trouver(id) {
      for (var i = 0; i < exercices.length; i++) if (exercices[i].id === id) return exercices[i];
      return null;
    }

    function changer(action) { action(); message = ""; redessiner(); }

    function redessiner() {
      var defilement = racine.scrollTop; // la page est refaite : elle ne doit pas sauter sous le doigt
      racine.innerHTML = "";
      var page = div("page composer");

      var entete = div("entete");
      var retour = document.createElement("button");
      retour.className = "retour";
      retour.textContent = "‹";
      retour.setAttribute("aria-label", "Retour");
      retour.onclick = function () { app.aller("liste", {}); };
      var titre = document.createElement("h1");
      titre.textContent = x.id ? "Modifier l'enchaînement" : "Nouvel enchaînement";
      entete.appendChild(retour); entete.appendChild(titre);
      page.appendChild(entete);

      page.appendChild(champNom());

      var colonnes = div("deux");
      var gauche = div("");
      gauche.appendChild(titreSection("Dans l'ordre"));
      gauche.appendChild(etapes());
      gauche.appendChild(reglages());
      var droite = div("");
      droite.appendChild(titreSection("Ajouter un exercice"));
      droite.appendChild(catalogue());
      colonnes.appendChild(gauche); colonnes.appendChild(droite);
      page.appendChild(colonnes);

      var erreurs = div("erreur");
      erreurs.setAttribute("role", "status");
      erreurs.textContent = message;

      var barre = div("barre-bas");
      barre.appendChild(bouton("Tester", "fantome", function () {
        var pbs = Enchainement.valider(x);
        if (!pbs.length && !Enchainement.resoudre(x, exercices).length) pbs = ["Aucun de ces exercices n'existe encore."];
        if (pbs.length) { message = pbs[0]; redessiner(); return; }
        // Le brouillon repart avec l'essai : quitter ramène ici, sans rien perdre.
        app.aller("enchainement", { enchainement: x, brouillon: true });
      }));
      barre.appendChild(bouton("Enregistrer", "", function () {
        var pbs = Enchainement.valider(x).slice();
        if (!x.nom.trim()) pbs.push("Donnez un nom à l'enchaînement.");
        if (pbs.length) { message = pbs[0]; redessiner(); return; }
        try { app.stockage.enregistrerEnchainement(x); }
        catch (e) { message = (e && e.message) || "Enregistrement impossible."; redessiner(); return; }
        app.aller("liste", {});
      }));
      var bas = div("bas-fixe");
      bas.appendChild(erreurs); bas.appendChild(barre);
      page.appendChild(bas);

      racine.appendChild(page);
      racine.scrollTop = defilement;
    }

    function champNom() {
      var ligne = div("champ sans-marge");
      var lab = document.createElement("label");
      lab.textContent = "Nom";
      lab.htmlFor = "nom-enchainement";
      var i = document.createElement("input");
      i.type = "text"; i.id = "nom-enchainement"; i.value = x.nom; i.placeholder = "Nom de l'enchaînement";
      i.oninput = function () { x.nom = i.value; };
      ligne.appendChild(lab); ligne.appendChild(i);
      return ligne;
    }

    function etapes() {
      var bloc = div("bloc");
      if (!x.etapes.length) {
        var vide = div("vide-suite");
        vide.textContent = "Aucun exercice pour l'instant. Touchez + à côté d'un exercice pour l'ajouter.";
        bloc.appendChild(vide);
        return bloc;
      }
      x.etapes.forEach(function (etape, i) {
        var e = trouver(etape.exercice);
        var nom = e ? Enchainement.nomCourt(e.nom) : "Exercice supprimé";
        var l = div("etape petit");
        var rang = document.createElement("span");
        rang.className = "rang"; rang.textContent = i + 1;
        l.appendChild(rang);
        l.insertAdjacentHTML("beforeend", e ? apercu(e) : '<div class="apercu"></div>');
        l.appendChild(infos(nom, e ? Enchainement.texteSecondes(Enchainement.dureeExercice(e, etape.series)) : "Il sera sauté"));
        l.appendChild(div("coupe"));
        if (e) {
          l.appendChild(pas(etape.series + (etape.series > 1 ? " séries" : " série"), "série", nom,
            etape.series > 1 && function () { etape.series--; },
            etape.series < Enchainement.SERIES_MAX && function () { etape.series++; }));
        }
        var fleches = div("fleches");
        fleches.appendChild(icone("haut", "Monter " + nom, i > 0 && function () { echanger(i, i - 1); }));
        fleches.appendChild(icone("bas", "Descendre " + nom, i < x.etapes.length - 1 && function () { echanger(i, i + 1); }));
        l.appendChild(fleches);
        var oter = icone("croix", "Retirer " + nom, function () { x.etapes.splice(i, 1); });
        oter.classList.add("oter");
        l.appendChild(oter);
        bloc.appendChild(l);
      });
      return bloc;
    }

    function echanger(i, j) { var t = x.etapes[i]; x.etapes[i] = x.etapes[j]; x.etapes[j] = t; }

    function reglages() {
      var bloc = div("bloc bas-composer");
      var repos = div("champ");
      repos.appendChild(libelle("Repos entre deux exercices"));
      repos.appendChild(pas(Enchainement.texteSecondes(x.repos), "repos", "",
        x.repos > Enchainement.REPOS_MIN && function () { x.repos = Math.max(Enchainement.REPOS_MIN, x.repos - (x.repos > 60 ? 15 : 5)); },
        x.repos < Enchainement.REPOS_MAX && function () { x.repos = Math.min(Enchainement.REPOS_MAX, x.repos + (x.repos >= 60 ? 15 : 5)); }));
      var total = div("champ");
      total.appendChild(libelle("Durée totale"));
      var valeur = document.createElement("span");
      valeur.className = "valeur";
      valeur.textContent = Enchainement.texteDuree(Enchainement.duree(x, exercices));
      total.appendChild(valeur);
      bloc.appendChild(repos); bloc.appendChild(total);
      return bloc;
    }

    function catalogue() {
      var bloc = div("bloc");
      exercices.forEach(function (e) {
        var l = div("ajout petit");
        l.innerHTML = apercu(e);
        l.appendChild(infos(Enchainement.nomCourt(e.nom), majuscule(Enchainement.precision(e.nom)) || global.Modele.carte(e).volume));
        l.appendChild(icone("plus", "Ajouter " + e.nom, function () {
          x.etapes.push({ exercice: e.id, series: Math.min(Enchainement.SERIES_MAX, Math.max(1, Math.round(e.series))) });
        }));
        bloc.appendChild(l);
      });
      return bloc;
    }

    // Une action `false` donne un bouton éteint : la place ne bouge pas.
    function icone(nom, label, action) {
      var b = document.createElement("button");
      b.className = "icone";
      b.innerHTML = ICONES[nom];
      b.setAttribute("aria-label", label);
      b.disabled = !action;
      if (action) b.onclick = function () { changer(action); };
      return b;
    }

    function pas(texte, quoi, nom, moins, plus) {
      var s = document.createElement("span");
      s.className = "pas";
      var signe = function (caractere, label, action) {
        var b = document.createElement("button");
        b.textContent = caractere;
        b.setAttribute("aria-label", label + " de " + quoi + (nom ? ", " + nom : ""));
        b.disabled = !action;
        if (action) b.onclick = function () { changer(action); };
        return b;
      };
      var o = document.createElement("output");
      o.textContent = texte;
      s.appendChild(signe("−", "Moins", moins)); s.appendChild(o); s.appendChild(signe("+", "Plus", plus));
      return s;
    }

    redessiner();
  }

  function majuscule(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function div(classe) {
    var d = document.createElement("div");
    if (classe) d.className = classe;
    return d;
  }

  function titreSection(texte) {
    var h = document.createElement("h2");
    h.className = "titre-section"; h.textContent = texte;
    return h;
  }

  function libelle(texte) {
    var l = document.createElement("label");
    l.textContent = texte;
    return l;
  }

  // textContent partout : ces noms sont saisis par le kiné.
  function infos(nom, detail) {
    var d = div("infos"), b = document.createElement("b"), s = document.createElement("span");
    b.textContent = nom; s.textContent = detail;
    d.appendChild(b); d.appendChild(s);
    return d;
  }

  function bouton(texte, classe, onClick) {
    var b = document.createElement("button");
    b.className = "bouton " + classe;
    b.textContent = texte;
    b.onclick = onClick;
    return b;
  }

  global.EcranComposer = { afficher: afficher };
})(typeof globalThis !== "undefined" ? globalThis : this);
