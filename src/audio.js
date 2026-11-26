(function (global) {
  var FREQUENCE_BIP = 880;              // bip standard, chaque changement de cible
  var DUREE_BIP = 0.07;
  var VOLUME_BIP = 0.25;

  var FREQUENCE_REPRISE = 660;          // signal de reprise après une pause, plus grave que le bip
  var DUREE_REPRISE = 0.18;
  var VOLUME_REPRISE = 0.30;

  // La rampe exponentielle du navigateur lève une exception si on lui demande
  // d'atteindre zéro : on vise donc une valeur minuscule plutôt que le silence exact.
  var VOLUME_PLANCHER_EXTINCTION = 0.0001;

  // Voix de synthèse, désormais simple solution de repli (26/11/2026) : à
  // 1,15 elle sonnait hachée sur iPad. La vitesse normale reste vive sur iOS.
  var VITESSE_ELOCUTION = 1.0;

  // Mots enregistrés (voir voix.js) : volume de lecture, et fondu appliqué
  // quand un nouveau stimulus coupe le mot précédent (un arrêt net claque).
  var VOLUME_VOIX = 1.0;
  var FONDU_COUPURE = 0.015;

  // Un son demandé pendant que le contexte audio est encore suspendu (juste
  // après debloquer(), avant que la reprise asynchrone n'aboutisse) est
  // rejoué dès la reprise, mais seulement s'il n'est pas trop vieux : un bip
  // qui sonnerait après le stimulus suivant serait plus trompeur que son
  // absence, donc au-delà de ce délai on l'abandonne plutôt que de le jouer
  // en retard.
  var DELAI_MAX_RATTRAPAGE_SON = 150;

  // cancel() suivi aussitôt de speak() fait perdre l'énoncé sur Safari/iOS :
  // le moteur vocal est encore occupé à traiter l'annulation quand la
  // nouvelle demande arrive, et celle-ci est abandonnée sans erreur. On
  // laisse donc ce court délai au moteur pour reprendre la main avant de
  // parler à nouveau.
  var DELAI_REPRISE_APRES_ANNULATION = 120;

  function creer() {
    var Voix = global.Voix;
    var contexte = null;
    var voixFr = null;
    var syntheseVocaleDeverrouillee = false;
    var idAnnonceEnAttente = null;
    var mots = {};              // clé du stimulus -> AudioBuffer décodé
    var motsDemandes = false;   // le chargement n'est lancé qu'une fois
    var motEnCours = null;      // { source, gain } du mot enregistré qui sonne

    // iOS n'autorise le son qu'après un geste de l'utilisateur : on saisit
    // l'appui qui lance l'exercice pour ouvrir le contexte audio.
    function debloquer() {
      if (!contexte) {
        var C = global.AudioContext || global.webkitAudioContext;
        if (C) contexte = new C();
      }
      if (contexte && contexte.state === "suspended") contexte.resume();
      chargerMots();
      choisirVoix();
      deverrouillerSyntheseVocale();
    }

    // Les mots enregistrés sont chargés et décodés une seule fois, au
    // premier lancement d'exercice : le décompte 3-2-1 laisse largement le
    // temps. Un mot absent ou illisible n'empêche rien : ce mot-là passera
    // par la voix de synthèse.
    function chargerMots() {
      if (motsDemandes || !contexte || !Voix || !Voix.ENREGISTREE || typeof global.fetch !== "function") return;
      motsDemandes = true;
      Voix.ORDRE.forEach(function (cle) {
        global.fetch(Voix.fichier(cle)).then(function (r) {
          if (!r.ok) throw new Error("absent");
          return r.arrayBuffer();
        }).then(function (donnees) {
          // Forme à fonctions de rappel : la forme à promesse manque aux
          // iPad restés sur un ancien iOS.
          contexte.decodeAudioData(donnees, function (tampon) { mots[cle] = tampon; }, function () {});
        }).catch(function () {});
      });
    }

    function jouerMot(tampon) {
      couperMot();
      if (global.speechSynthesis && global.speechSynthesis.speaking) global.speechSynthesis.cancel();
      var source = contexte.createBufferSource(), g = contexte.createGain();
      source.buffer = tampon;
      g.gain.value = VOLUME_VOIX;
      source.connect(g); g.connect(contexte.destination);
      source.start();
      var ce = { source: source, gain: g };
      motEnCours = ce;
      source.onended = function () { if (motEnCours === ce) motEnCours = null; };
    }

    function couperMot() {
      if (!motEnCours) return;
      var m = motEnCours, t = contexte.currentTime;
      motEnCours = null;
      try {
        m.gain.gain.setValueAtTime(m.gain.gain.value, t);
        m.gain.gain.linearRampToValueAtTime(0, t + FONDU_COUPURE);
        m.source.stop(t + FONDU_COUPURE);
      } catch (e) {
        // Déjà arrêté : rien à couper.
      }
    }

    // iOS n'exécute une demande de synthèse vocale que si le tout premier
    // speak() de la page entière a eu lieu pendant un geste utilisateur ;
    // sinon toutes les demandes suivantes, y compris celles émises depuis la
    // boucle d'animation (l'exercice "Audio seul" en dépend entièrement),
    // sont silencieusement ignorées. On consomme donc ce quota ici, une
    // seule fois par instance, avec une énonciation inaudible : rien ne doit
    // se faire entendre au kiné à cet instant.
    function deverrouillerSyntheseVocale() {
      if (syntheseVocaleDeverrouillee || !global.speechSynthesis) return;
      syntheseVocaleDeverrouillee = true;
      var u = new global.SpeechSynthesisUtterance(" ");
      u.volume = 0;
      u.lang = "fr-FR";
      global.speechSynthesis.speak(u);
    }

    // Avant le 26/11/2026, la première voix française de la liste était
    // prise telle quelle : selon l'iPad, une voix canadienne, une voix
    // compacte, voire une voix « fantaisie » robotique (Eddy, Grandma...).
    // On note désormais chaque voix et on garde la meilleure.
    var VOIX_FANTAISIE = /eloquence|\b(eddy|flo|grandma|grandpa|grand-m[eè]re|grand-p[eè]re|reed|rocko|sandy|shelley)\b/i;

    function noteVoix(v) {
      var lang = String(v.lang || "").replace("_", "-").toLowerCase();
      if (lang.indexOf("fr") !== 0) return -1;
      var nom = String(v.name || "") + " " + String(v.voiceURI || "");
      if (VOIX_FANTAISIE.test(nom)) return 0;
      var note = 1;
      if (lang === "fr-fr") note += 10;
      if (/premium/i.test(nom)) note += 6;
      else if (/enhanced|am[ée]lior[ée]/i.test(nom)) note += 4;
      if (v["default"]) note += 2;
      if (v.localService) note += 1;
      return note;
    }

    function choisirVoix() {
      if (!global.speechSynthesis) return;
      var voix = global.speechSynthesis.getVoices() || [];
      var meilleure = null, meilleureNote = 0;
      for (var i = 0; i < voix.length; i++) {
        var n = noteVoix(voix[i]);
        if (n > meilleureNote) { meilleure = voix[i]; meilleureNote = n; }
      }
      if (meilleure) voixFr = meilleure;
    }

    function ton(frequence, duree, volume) {
      if (!contexte) return;
      if (contexte.state === "suspended") {
        // La reprise du contexte (déclenchée par debloquer()) est
        // asynchrone : un bip demandé avant qu'elle n'aboutisse serait
        // perdu en silence si on l'ignorait ici. On le rejoue dès la
        // reprise, borné dans le temps pour ne pas sonner après le
        // stimulus suivant (voir DELAI_MAX_RATTRAPAGE_SON).
        var demande = Date.now();
        contexte.resume().then(function () {
          if (Date.now() - demande > DELAI_MAX_RATTRAPAGE_SON) return;
          jouer(frequence, duree, volume);
        });
        return;
      }
      jouer(frequence, duree, volume);
    }

    function jouer(frequence, duree, volume) {
      var o = contexte.createOscillator(), g = contexte.createGain();
      o.type = "sine";
      o.frequency.value = frequence;
      g.gain.setValueAtTime(volume, contexte.currentTime);
      // Extinction exponentielle : un arrêt net produit un claquement audible.
      g.gain.exponentialRampToValueAtTime(VOLUME_PLANCHER_EXTINCTION, contexte.currentTime + duree);
      o.connect(g); g.connect(contexte.destination);
      o.start(); o.stop(contexte.currentTime + duree);
    }

    function bip()           { ton(FREQUENCE_BIP, DUREE_BIP, VOLUME_BIP); }
    function signalReprise() { ton(FREQUENCE_REPRISE, DUREE_REPRISE, VOLUME_REPRISE); }

    // cle : direction, nom de couleur ou "stop" (voir voix.js). Le mot
    // enregistré part tout de suite s'il est prêt ; sinon la voix de
    // synthèse dit le même mot.
    function annoncer(cle) {
      var tampon = mots[cle];
      if (tampon && contexte && contexte.state === "running") { jouerMot(tampon); return; }
      var texte = (Voix && Voix.mot(cle)) || cle;
      annoncerSynthese(texte);
    }

    function annoncerSynthese(texte) {
      if (!global.speechSynthesis) return;
      if (!voixFr) choisirVoix();

      // Une annonce déjà programmée n'a plus d'intérêt face à ce nouveau
      // stimulus : on l'écarte plutôt que de la laisser s'empiler avec
      // celle-ci ou retarder son départ.
      if (idAnnonceEnAttente !== null) {
        global.clearTimeout(idAnnonceEnAttente);
        idAnnonceEnAttente = null;
      }

      function parler() {
        idAnnonceEnAttente = null;
        var u = new global.SpeechSynthesisUtterance(texte);
        u.lang = "fr-FR";
        u.rate = VITESSE_ELOCUTION;
        if (voixFr) u.voice = voixFr;
        global.speechSynthesis.speak(u);
      }

      // On n'annule que s'il y a réellement une annonce en cours ou en
      // attente : annuler à vide n'apporte rien et retarderait ce nouvel
      // énoncé pour rien. Quand il y a bien quelque chose à annuler, on
      // laisse le moteur reprendre la main avant de parler, sinon
      // Safari/iOS abandonne la nouvelle demande sans erreur.
      if (global.speechSynthesis.speaking || global.speechSynthesis.pending) {
        global.speechSynthesis.cancel();
        idAnnonceEnAttente = global.setTimeout(parler, DELAI_REPRISE_APRES_ANNULATION);
      } else {
        parler();
      }
    }

    function silence() {
      couperMot();
      if (idAnnonceEnAttente !== null) {
        global.clearTimeout(idAnnonceEnAttente);
        idAnnonceEnAttente = null;
      }
      if (global.speechSynthesis) global.speechSynthesis.cancel();
    }

    // La liste des voix se charge de façon asynchrone sur iOS : au tout
    // premier appel elle est souvent vide. On se branche sur l'événement qui
    // signale sa disponibilité pour choisir la voix dès que possible, plutôt
    // que d'attendre la première annonce.
    if (global.speechSynthesis && global.speechSynthesis.addEventListener) {
      global.speechSynthesis.addEventListener("voiceschanged", choisirVoix);
    }

    return {
      debloquer: debloquer, bip: bip, signalReprise: signalReprise,
      annoncer: annoncer, silence: silence
    };
  }

  var Audio = { creer: creer };
  if (typeof module !== "undefined" && module.exports) module.exports = Audio;
  else global.AudioReactivite = Audio;
})(typeof globalThis !== "undefined" ? globalThis : this);
