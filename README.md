# Réactivité

Générateur de stimuli visuels (flèches, couleurs, go / no-go) pour le travail
de la réactivité en kinésithérapie du sport. L'app est posée sur l'iPad,
face au patient : c'est lui qui regarde l'écran, pas lui qui le touche.
Elle ne conserve **aucune donnée patient et aucun historique de séance**,
seuls les exercices et les enchaînements (leurs réglages) sont mémorisés.

## Installer sur l'iPad

1. Ouvrir l'adresse de l'app dans Safari.
2. Appuyer sur le bouton Partager (le carré avec la flèche vers le haut).
3. Choisir « Sur l'écran d'accueil ».

Une icône « Réactivité » apparaît alors sur l'écran d'accueil, à côté des
autres apps. En l'ouvrant depuis cette icône, l'app se lance en plein écran,
sans barre d'adresse Safari, et continue de fonctionner même en **mode
avion**. C'est ce qui compte au cabinet : la connexion Wi-Fi n'est pas
toujours fiable, et une séance ne doit jamais dépendre d'elle.

## Sauvegarder ses exercices

Les exercices que vous créez ou réglez ne sont pas stockés en ligne : ils
vivent uniquement dans la mémoire de l'iPad, via l'app installée. Cela veut
dire qu'ils **disparaîtraient** si :

- l'icône de l'app est supprimée de l'écran d'accueil,
- les données de Safari sont effacées (Réglages, une remise à zéro, etc.),
- l'iPad est restauré ou changé.

Le temps passé à régler un exercice (directions, couleurs, durées, règles du
mode mixte...) serait alors perdu. C'est pour ça qu'il faut sauvegarder de
temps en temps :

- Le bouton **Exporter**, sur l'écran d'accueil de l'app, tente d'abord le
  partage natif d'iOS : la feuille de partage s'ouvre, et vous pouvez
  enregistrer le fichier dans l'app Fichiers (par exemple dans iCloud Drive)
  ou l'envoyer par un autre moyen (mail, AirDrop...). C'est le geste à
  privilégier. Rangez le fichier obtenu (`reactivite-exercices.json`)
  quelque part où vous le retrouverez, par exemple dans un dossier
  « Réactivité » sur iCloud Drive.
- Le bouton **Importer** recharge un fichier de ce type et restitue la
  bibliothèque d'exercices à l'identique. Il **remplace** tous les exercices
  de l'appareil par ceux du fichier : avant, l'app annonce combien
  d'exercices sont sur l'appareil et dans le fichier, et demande
  confirmation.

Le fichier contient aussi les enchaînements. Un fichier exporté avant leur
arrivée (décembre 2026) s'importe toujours : il remplace les exercices, et les
enchaînements de l'appareil sont gardés.

Faites un export après chaque séance de réglage un peu longue.

Les mises à jour de l'app ne touchent pas aux exercices : elles remplacent
les fichiers de l'app, jamais sa mémoire.

## Reprendre ses exercices sur un iPhone ou un autre iPad

L'app fonctionne aussi sur iPhone (accueil sur une seule colonne) et sur les
iPad plus petits, en paysage comme en portrait. Chaque appareil garde sa
propre liste d'exercices : il n'y a pas de synchronisation automatique.

1. Sur l'iPad, toucher **Exporter** et enregistrer le fichier dans Fichiers
   (iCloud Drive) ou l'envoyer par AirDrop.
2. Sur l'autre appareil, installer l'app (Safari, Partager, « Sur l'écran
   d'accueil »), puis l'ouvrir depuis son icône.
3. Toucher **Importer** et choisir le fichier.

Le plus sûr est de garder l'iPad comme appareil principal : créer et régler
les exercices dessus, puis refaire l'export et l'import après chaque
changement. Un exercice créé seulement sur l'iPhone serait perdu au prochain
import : l'exporter d'abord pour le garder.

## L'écran d'accueil et la légende

Chaque exercice est une carte : un aperçu du stimulus, son mode, son nom, son
rythme et sa durée. Toucher la carte lance l'exercice ; le crayon ouvre ses
réglages, la poubelle le supprime. Le dernier exercice lancé porte un liseré
orange.

Dans les réglages, **Tester** lance l'exercice sans l'enregistrer. En sortir
ramène aux réglages, avec les changements en cours : il reste à toucher
**Enregistrer** pour les garder.

En code couleur, en conflit, en distracteur ou avec un stop, la **légende**
s'affiche en grand pendant le décompte 3-2-1 et pendant le repos entre deux
séries : ce que veut dire chaque couleur, avec les mots du patient (avant,
arrière, gauche, droite). Il n'a plus à retenir une consigne orale.

## Enchaîner plusieurs exercices

**+ Enchaînement**, en haut de l'accueil, range plusieurs exercices à la suite
pour les lancer d'une seule touche. Vous lui donnez un nom, vous ajoutez au
moins deux exercices, vous les rangez avec les flèches. Le nombre de séries se
règle ici sans rien changer à l'exercice d'origine. Un seul repos vaut pour
tout l'enchaînement : 30 s au départ, de 10 s à 3 min. **Tester** le lance sans
l'enregistrer.

Les enchaînements sont rangés en haut de l'accueil, avec l'étiquette
« New » à côté de leur nom.

Pendant l'enchaînement :

- avant chaque exercice, l'écran annonce en grand son nom, sa consigne et le
  temps qui reste (10 s avant le premier, le repos choisi avant les suivants) ;
- l'exercice suivant part tout seul, avec un signal sonore trois secondes
  avant ;
- toucher l'écran pendant l'annonce arrête le temps et garde la consigne
  affichée : reprendre, partir maintenant, refaire le précédent, passer cet
  exercice ou quitter ;
- toucher l'écran pendant un exercice le met en pause : reprendre, refaire cet
  exercice, passer au suivant ou quitter.

Un enchaînement quitté repart du début : l'appli ne retient pas où le patient
s'est arrêté. Si un exercice utilisé est supprimé, l'appli prévient avant, puis
l'enchaînement se fait sans lui.

## Aux couleurs du cabinet

L'accueil et les réglages portent le logo et le nom de Kiné Sport Tignes, avec
les couleurs et les polices du cabinet (bleu nuit, blanc cassé, orange ; Inter
et Inter Tight). En bas de l'accueil, **Affichage** propose trois choix :

- **Auto** (au départ) : l'appli suit le réglage clair ou sombre de l'iPad ;
- **Clair** : fond blanc cassé ;
- **Sombre** : fond bleu nuit.

Ce choix ne vaut que pour l'appareil où on le fait. L'écran d'exercice reste
noir dans tous les cas : c'est le fond sur lequel les couleurs des stimuli ont
été réglées pour être lues à trois mètres.

## La voix

Quand « Annoncer le stimulus à voix haute » est coché, l'appli dit le
stimulus avec les mots de l'écran : avant, avant droite, droite, arrière
droite, arrière, arrière gauche, gauche, avant gauche, rouge, vert, bleu,
jaune, orange, blanc, stop.

Ces mots sont enregistrés par Romain : chacun est un court fichier son joué
à l'instant exact du stimulus, sans le délai ni les coupures de la voix de
synthèse. Tant qu'un mot n'est pas disponible, l'appli retombe sur la
meilleure voix française installée sur l'iPad.

### Quand la voix dit autre chose que l'écran

En mode Directions ou Couleurs, une fois la voix cochée, la case « La voix
dit une autre direction (couleur) que l'écran » crée un conflit : l'écran
montre une flèche vers la gauche, la voix dit « droite ». Deux réglages
l'accompagnent :

- **Le patient suit** : l'écran (la voix est un piège) ou la voix (l'écran
  est un piège). La consigne s'affiche en grand pendant le décompte et le
  repos : « Suis l'écran, pas la voix ».
- **Voix et écran d'accord** : jamais, 1 fois sur 4 ou 1 fois sur 2. Quand
  la voix dit parfois la même chose que l'écran, le patient ne peut pas
  prévoir le conflit et doit rester attentif à chaque stimulus.

Ce réglage et « Masquer l'écran » s'excluent : sans écran, pas de conflit.

## Les neuf exercices livrés

L'app arrive avec neuf exercices déjà prêts, qui couvrent les trois modes,
toutes les règles du mode mixte et le travail à la voix :

- **Découverte — 4 directions** : suivre une flèche parmi haut, bas, gauche,
  droite, à rythme fixe. Pour débuter.
- **Huit directions — rythme libre** : suivre une flèche parmi les huit
  directions (cardinales et diagonales), à intervalle aléatoire.
- **Couleurs — consigne orale** : réagir à une couleur affichée, la consigne
  (que faire de chaque couleur) est donnée à l'oral par le kiné.
- **Code couleur — la couleur est la direction** : la couleur remplace la
  flèche et code elle-même la direction à suivre (règle C du mode mixte).
- **Distracteur — ignorer la couleur** : suivre la flèche affichée sans se
  laisser distraire par sa couleur, qui n'a aucun sens ici (règle B du mode
  mixte).
- **Conflit + stop — montée en intensité** : une couleur dit s'il faut suivre
  la flèche ou faire l'inverse (règle A), avec en plus un signal d'arrêt
  (go / no-go) et un rythme qui s'accélère au fil de la série.
- **Directions à la voix — écran masqué** : l'écran reste noir, la voix
  annonce la direction (avant, arrière, gauche, droite) toutes les 1,5 à
  2,5 s. Le patient réagit à l'oreille, sans regarder l'iPad. Pour voir
  aussi la flèche, décocher « Masquer l'écran » dans ses réglages.
- **Couleurs — la voix dit une autre couleur** : l'écran montre une
  couleur, la voix en dit une autre (la même une fois sur quatre). Le
  patient réagit à la couleur de l'écran, selon la consigne orale du kiné.
- **Directions — la voix dit une autre direction** : même principe avec
  les flèches avant, arrière, gauche, droite. Le patient suit la flèche.
  Pour qu'il suive la voix à la place, le changer dans « Le patient suit ».

Pour mémoire, les trois règles du mode mixte que ces exercices illustrent :
la couleur qui dit s'il faut suivre la flèche ou faire l'inverse, la couleur
qui ne sert que de distracteur (elle n'a pas de sens, elle teste la
concentration), et la couleur qui remplace la flèche en codant elle-même la
direction.

Si un ou plusieurs de ces exercices ont été supprimés ou modifiés par erreur,
le bouton **« Exercices d'origine »** les restaure sans toucher à vos propres
exercices.

Un exercice d'origine ajouté par une mise à jour (comme ceux à la voix, le
26/11/2026) n'apparaît pas tout seul sur un iPad déjà utilisé :
toucher **« Exercices d'origine »** pour l'ajouter. Ce bouton remet aussi
les exercices d'origine supprimés, sans toucher aux autres.

## Accès guidé

Pendant une séance, il est utile de verrouiller l'iPad sur l'app pour éviter
qu'un appui accidentel n'en sorte. iOS propose cette fonction sous le nom
**Accès guidé**, dans Réglages > Accessibilité > Accès guidé. Une fois
activée, un triple-clic sur le bouton latéral (ou Accueil) verrouille l'app
au premier plan.

## Développer

- `bash lancer-tests.command` (ou `node --test`) lance la suite de tests :
  elle doit être entièrement verte, dont un test qui vérifie que la liste
  des fichiers mis en cache par le service worker reste cohérente avec le
  reste du projet. Ce test protège le fonctionnement hors ligne d'une
  dérive silencieuse.
- `node ~/.claude/serveur-statique.js . 8123` sert l'app en local, sur
  `http://localhost:8123/`. N'importe quel autre serveur statique fait
  aussi l'affaire, l'app ne dépend d'aucun backend.
- Les règles de modification du projet, notamment l'incrémentation
  obligatoire du numéro de version du cache après toute modification d'un
  fichier servi hors ligne, sont dans `CLAUDE.md`. À lire avant de toucher au
  code.

## Mettre en ligne

L'app doit être hébergée en HTTPS pour fonctionner. **Ce n'est pas
négociable** : sans HTTPS, le navigateur refuse d'activer le service worker
qui met les fichiers en cache, et sans lui, pas de fonctionnement hors ligne.
C'est toute la raison d'être du choix technique de cette app.

Deux hébergements gratuits et simples, tous les deux en HTTPS par défaut :

1. **GitHub Pages** : pousser ce dépôt sur GitHub, puis activer Pages dans
   les réglages du dépôt (Settings > Pages), en pointant sur la branche
   principale. L'adresse est fournie automatiquement par GitHub.
2. **Netlify** : glisser-déposer le dossier du projet sur
   [app.netlify.com/drop](https://app.netlify.com/drop), ou relier le dépôt
   GitHub pour un déploiement automatique à chaque mise à jour.

Ces étapes se font avec vos comptes personnels : ce n'est pas quelque chose
qu'une session d'assistant peut faire à votre place.

Une fois l'app en ligne, c'est cette adresse HTTPS qu'il faut ouvrir dans
Safari sur l'iPad pour l'installer (voir plus haut).

---

## Recette sur l'iPad

À dérouler une fois l'app mise en ligne. Cocher au fur et à mesure.

- [ ] Installer l'app : Partager, puis « Sur l'écran d'accueil ». L'icône
      montre les quatre chevrons cuivre, le libellé est « Réactivité »
- [ ] Activer le mode avion, puis lancer l'app depuis l'icône : elle s'ouvre
      en plein écran, sans barre Safari, et fonctionne normalement
- [ ] Depuis l'ouverture de l'app, lancer un exercice enregistré en deux
      appuis
- [ ] Poser l'iPad à 3 mètres, lancer « Huit directions » : les huit flèches
      sont lisibles à cette distance, avec la même graisse et la même
      longueur, diagonales comme cardinales
- [ ] Laisser tourner un exercice de plusieurs séries sans toucher l'iPad :
      l'écran ne s'éteint jamais pendant l'exercice
- [ ] Lancer les exercices du mode mixte et vérifier chacune des règles :
      la couleur qui dit de suivre la flèche ou de faire l'inverse
      (« Conflit + stop »), la couleur qui ne sert que de distracteur
      (« Distracteur »), la couleur qui remplace la flèche et code
      elle-même la direction (« Code couleur »), et le signal d'arrêt
      go / no-go de « Conflit + stop »
- [ ] Toujours à 3 mètres, lancer « Code couleur » puis « Conflit + stop » :
      le rouge et le vert se distinguent sans hésiter, et le vert ne se
      confond pas avec le jaune. Ces deux couples ont été choisis pour
      rester distinguables par un patient daltonien ; si l'un d'eux hésite
      sur l'écran réel, remplacer une des couleurs de l'exercice concerné
- [ ] Créer un exercice, le dupliquer, le modifier, puis le supprimer
- [ ] Exporter la bibliothèque, supprimer un exercice, réimporter : la
      bibliothèque revient à l'identique
- [ ] Tester le son : bip à chaque changement de cible, voix française sur
      les exercices qui en ont, signal de reprise trois secondes avant la
      fin du repos
- [ ] Lancer « Directions à la voix » : l'écran reste noir, chaque
      direction est dite par la voix enregistrée, assez fort pour être
      entendue à 3 mètres
- [ ] Lancer « Couleurs — la voix dit une autre couleur » puis
      « Directions — la voix dit une autre direction » : la consigne
      « Suis l'écran, pas la voix » s'affiche au décompte, la voix dit le
      plus souvent autre chose que l'écran, parfois la même chose
- [ ] Créer un enchaînement de trois ou quatre exercices, le lancer et le
      laisser aller au bout sans toucher l'iPad : chaque annonce (nom,
      consigne, temps restant) se lit à 3 mètres, et l'écran ne s'éteint pas
- [ ] Le relancer, toucher l'écran pendant une annonce : le temps s'arrête, la
      consigne reste affichée, puis « Reprendre le repos » le fait repartir
- [ ] Verrouiller l'orientation de l'iPad en mode paysage (le rond avec la
      flèche dans le Centre de contrôle) et vérifier que l'app reste bien
      affichée en paysage
- [ ] Activer l'Accès guidé (Réglages, Accessibilité, Accès guidé) et
      vérifier que l'app s'y verrouille
- [ ] Mettre en ligne une nouvelle version de l'app, puis vérifier qu'elle
      finit par arriver sur l'iPad (il peut être nécessaire de rouvrir l'app
      une deuxième fois, le temps que le service worker télécharge la
      nouvelle version en tâche de fond)
