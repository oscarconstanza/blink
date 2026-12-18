Crée **Blink**, une plateforme web de mini-jeux de réflexes, style "Human Benchmark" mais beaucoup plus belle, avec profils joueurs, XP, succès et défi du jour. Tout est en français.

## Contraintes techniques (strictes)
- Vanilla JS uniquement : aucun framework, aucune librairie, aucun build, aucun son.
- `index.html` minimal : juste `<head>` (charset, viewport, title, lien `style.css`, `<script type="module" src="main.js">`) et un `<body>` vide. Tout le DOM est créé en JS.
- Modules ES. Fichiers :
  - `main.js` : routeur, navigation, onboarding, accueil, vue de jeu, écran de résultat.
  - `reflex.js`, `aim.js`, `memory.js` : un fichier par jeu.
  - `ui.js` : helpers DOM, interactions, avatars, toasts, formulaire de profil.
  - `store.js` : données des joueurs (localStorage).
  - `progress.js` : règles d'XP, niveaux, succès, défi du jour (aucun stockage).
  - `dashboard.js` : panneaux joueur / défi et page Profil.
  - `style.css` : tout le design. Polices via `@import` Google Fonts (Syne pour les titres et les gros chiffres, Inter pour le texte).
- Single page : le JS change de vue sans recharger. Touche Échap ou bouton retour = accueil (Échap ferme d'abord un menu ouvert).
- `pointerdown` plutôt que `click` pour la réactivité et le tactile. Fallback clavier : écouter `click` seulement quand `e.detail === 0`. Exception : les cartes de l'accueil se déclenchent au `pointerup` si le pointeur a bougé de moins de 10 px, sinon on lance un jeu en voulant scroller sur mobile.
- Mesurer les temps avec `e.timeStamp` (plus précis que `performance.now()` dans le handler) ; recaler le départ du chrono dans un `requestAnimationFrame` au moment où le vert est peint.
- Données dans localStorage sous la clé `blink:v1`, toujours dans des try/catch.
- Les modules ES ne marchent pas en `file://` : crée `.claude/launch.json` qui sert le dossier avec `python3 -m http.server 5174`, et teste via http://localhost:5174.

## Jeux
Chaque module exporte : `id`, `name`, `description`, `accent`, `accentRgb`, `icon` (SVG inline), `isBetter(a, b)`, `formatScore(v) → { value, unit }`, `start(stage, { el, press, finish })` qui retourne une fonction de nettoyage (timers, listeners). `finish({ score, label, message, details: [{ label, value, highlight }], stats })`.

### 1. Réflexes — accent vert `#3dff8f`
- Écran d'intro "Prêt ?", puis écran rouge "Attends le vert…", puis vert après un délai aléatoire de 1,5 à 5 s. Pas de transition CSS sur le fond : le passage au vert doit être instantané.
- Clic = temps affiché en ms en très gros. Clic trop tôt = écran "Trop tôt !" (ambre) et essai annulé.
- 5 essais avec des points de progression en haut. La barre Espace marche aussi.
- Résultat : moyenne + détail des essais (meilleur mis en valeur) + message selon le score : < 200 "Réflexes de pilote de chasse.", < 250 "Rapide comme l'éclair.", < 300 "Au-dessus de la moyenne.", < 400 "Dans la moyenne.", sinon "T'es réveillé ?".

### 2. Aim Trainer — accent cyan `#22e1ff`
- Une première cible au centre lance le chrono, puis 20 cibles rondes (anneaux concentriques néon) apparaissent une par une à des positions aléatoires, pas trop près de la précédente.
- Toucher la cible = burst animé + le temps en ms qui s'envole ; un clic à côté = petit cercle rouge et compte comme raté.
- Compteur de cibles restantes + barre de progression.
- Résultat : temps moyen par cible, plus rapide, plus lente, précision %, temps total. `stats: { accuracy }`.

### 3. Mémoire — accent violet `#b46bff`
- Grille 3x3, bouton "Commencer". Une séquence de cases s'allume une par une (sans deux fois la même case d'affilée), le joueur la reproduit. La séquence accélère un peu à chaque niveau.
- Chaque niveau réussi ajoute une case. Erreur = case rouge, la bonne case indiquée, la grille tremble, fin de partie.
- Résultat : niveau atteint.

## Plateforme
### Profils (locaux, plusieurs par appareil)
- Premier lancement = onboarding "Crée ton profil" : pseudo (16 car. max, Entrée valide), couleur (8 teintes pastel), yeux (un œil / deux yeux + 7 expressions), gadget. Aperçu du perso en grand, mis à jour en direct ; chaque option montre le perso du joueur avec ce réglage.
- Barre de navigation collante (fond flouté) : logo "Blink", onglets Jeux / Profil, et une puce joueur (avatar, pseudo, mini barre d'XP, niveau) qui ouvre un menu : liste des joueurs pour en changer, "Mon profil", "Nouveau joueur".
- Chaque profil stocke : id, name, hue, eyes, mood, gadget, createdAt, lastSeen, xp, gamesPlayed, bests par jeu, history (500 dernières parties : jeu, score, date, record), achievements (id → date), daily { streak, best, last, done }.

### XP et niveaux
- XP par partie : 20 + bonus de performance (Réflexes `(450 - ms) / 4`, Aim `(750 - ms) / 6`, plafonnés à 80 ; Mémoire `(niveau - 1) × 10`, plafonné à 120) + 50 si record battu + 100 si défi du jour réussi + XP des succès (bronze 30, argent 60, or 120).
- XP cumulée pour atteindre le niveau L = `50 × (L - 1) × L`. Titres : Novice (1), Réactif (3), Affûté (5), Fulgurant (8), Pilote (12), Cyborg (16), Légende (20).

### 18 succès (bronze / argent / or)
Première partie ; avoir joué aux 3 jeux ; Réflexes < 300 / < 250 / < 200 ms ; Aim < 500 / < 400 ms ; Aim 100 % de précision ; Mémoire niveau 5 / 10 / 15 ; 25 / 100 parties ; premier défi du jour ; série de 3 / 7 défis ; niveau joueur 5 / 10.

### Défi du jour
- Le même pour tout le monde le même jour : générateur pseudo-aléatoire déterministe à partir de la date locale. Modèles : moyenne Réflexes sous X ms, Aim sous X ms, Mémoire niveau X, jouer aux 3 jeux aujourd'hui (avec progression x/3), terminer 5 parties aujourd'hui (x/5).
- Série = défis réussis des jours consécutifs (cassée si on saute un jour). Afficher "Nouveau défi dans X h".
- Sur l'accueil, la carte du jeu concerné porte un badge "Défi du jour".

### Écrans
- **Accueil** : grand titre "Blink" en dégradé animé vert→cyan→violet, sous-titre "Trois épreuves. Quelques millisecondes. Zéro excuse." ; un panneau joueur (avatar, "Salut, pseudo", niveau et titre, barre d'XP, parties / succès / série) qui mène au profil ; un panneau défi du jour ; les 3 cartes de jeu (icône, nom, description, ton record), avec apparition en cascade, un projecteur qui suit la souris et un effet au survol.
- **Profil (tableau de bord)** : en-tête (gros avatar, pseudo, "Membre depuis", niveau, barre d'XP, "Encore X XP avant le niveau N", 4 stats) avec bouton "Modifier" (le formulaire reprend les réglages actuels du perso) ; défi du jour ; une carte par jeu (record, courbe des 20 dernières parties en SVG, axe inversé pour les jeux en ms afin que la courbe monte quand on progresse, moyenne des 10 dernières, tendance) ; grille des succès (verrouillés / débloqués avec date) ; historique des 12 dernières parties ; suppression du profil en deux clics.
- **Résultat** : gros score animé (compteur qui monte), unité, badge "Nouveau record !" avec étincelles, message, détails, carte XP (+X XP qui compte, barre qui se remplit, passage de niveau animé, détail des gains), boutons "Rejouer" et "Accueil".
- **Toasts** : succès débloqué, niveau atteint, défi réussi, bienvenue. 3 maximum à l'écran ; en bas à droite sur desktop, en haut sur mobile.

## Avatars (très important)
- Petits persos façon **Polcompball** : une boule parfaitement ronde, style **bonbon brillant**, couleurs **claires/pastel uniquement** (jamais de couleurs foncées), avec **glow interne** (liseré clair à l'intérieur du bord) et **glow externe** (halo de la couleur du perso), plus un reflet en haut à gauche.
- **Pas de bouche, pas de joues.**
- Yeux = ovales blancs cernés, sans pupille. La forme donne l'expression (avec `clip-path`) : normal, joyeux (^ ^, arcs), énervé, endormi, surpris, triste, méfiant (un œil plus fermé). Un ou deux yeux.
- Les yeux suivent le curseur partout sur la page (un seul `pointermove` global, limité à une frame avec `requestAnimationFrame`, qui pose `--px` / `--py` sur chaque avatar) et clignent de temps en temps. Le perso flotte doucement.
- **Un seul gadget par perso**, en SVG dans le même style clair : aucun, haut-de-forme, casquette, couronne, chapeau de cowboy, casquette à hélice (hélice animée), bandeau (pans qui flottent), casque audio, pistolet, fusil à lunette, baguette magique (étoile qui scintille).
- Tailles en `em` (`font-size` = taille de l'avatar) pour que le perso marche de 32 px à 120 px. Un profil sans réglage reçoit des yeux et un gadget dérivés du hash du pseudo.

## Design (le site doit être magnifique)
- Thème sombre (`#07070d`), fond avec des halos colorés animés et un grain subtil (SVG feTurbulence).
- Une couleur d'accent néon par jeu, cohérente sur sa carte, dans le jeu et sur son écran de résultat.
- Gros chiffres pour les scores, hiérarchie visuelle forte, beaucoup d'espace, panneaux en verre dépoli.
- Micro-animations sur toutes les interactions (boutons qui rebondissent, flèches qui glissent, cartes qui se soulèvent).
- **Transition 3D entre les pages, façon lanceur de jeu (Steam / Epic Games)** : perspective sur le conteneur. En avançant (accueil → profil → jeu) l'ancienne page fonce vers la caméra (`translateZ` positif, flou, éclaircie) pendant que la nouvelle arrive du fond, inclinée en 3D ; en revenant, l'inverse. Par-dessus, un overlay "hyperespace" aux couleurs de la destination : traînées lumineuses fines et irrégulières (deux `repeating-conic-gradient` masqués en radial), un faisceau qui balaie en diagonale, un flash central. Moins d'une seconde au total.
- Responsive parfait sur mobile (375 px), `100dvh`, safe areas, pas de scroll horizontal. Respecter `prefers-reduced-motion`.

## Pièges à éviter
- Dans le helper `el()`, ignorer `null`, `undefined` et `false` mais pas `0` : n'utilise que des booléens dans les conditions `cond && el(...)`, sinon un "0" s'affiche dans le DOM.
- Au changement de vue, faire `document.activeElement?.blur()` : un champ resté focus dans l'ancienne vue fait défiler la page.
- Figer l'ancienne vue à sa position (`margin-top: -scrollY`) avant de remonter en haut de page, pour que la transition ne saute pas.
- Les animations d'entrée en `animation-fill-mode: backwards` (pas `both`), sinon elles bloquent les `transform` du survol.

## Vérification
Lance le serveur, ouvre le site dans le navigateur et teste : création de profil, une partie de chaque jeu jusqu'au résultat (XP, passage de niveau, succès), changement de joueur, page Profil, transitions, et le rendu en 375 px, 800 px et 1440 px, sans erreur dans la console.
