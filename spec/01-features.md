# 01 — Liste des features

Toutes les fonctionnalités du site Blink, telles qu'elles existent dans le code actuel. Chaque feature a un numéro (`F01`…) repris dans les autres fichiers.

Fichier principal indiqué entre parenthèses.

---

## A. Socle technique

| # | Feature | Description |
|---|---|---|
| F01 | Page unique | `index.html` ne contient qu'un `<body>` vide. Tout le DOM est créé en JavaScript avec le helper `el()` (`ui.js`). |
| F02 | Modules ES | Un fichier par jeu (`reflex.js`, `aim.js`, `memory.js`), importés par `main.js`. Aucun framework, aucune librairie, aucun build. |
| F03 | Sauvegarde locale | Toutes les données des joueurs sont dans le `localStorage`, clé `blink:v1` (`store.js`). |
| F04 | Migration des anciennes données | Reprend les profils de l'ancienne clé `pulse:v2` et les records de la toute première version (`pulse:best`), versés dans le premier profil créé. |
| F05 | Saisie rapide | Les jeux réagissent au `pointerdown` (pas au `click`) et mesurent le temps avec `e.timeStamp`. Les boutons marchent aussi au clavier (`press()`), les cartes au toucher sans déclencher pendant un scroll (`tap()`). |
| F06 | Zéro son | Aucun son nulle part (contrainte : utilisable en cours). |

## B. Navigation

| # | Feature | Description |
|---|---|---|
| F07 | Routage interne | 4 écrans : création de profil, accueil, profil, jeu (`main.js` → `navigate()`). Sans profil actif, on est renvoyé vers la création de profil. |
| F08 | Retour rapide | La touche Échap ferme le menu ouvert, sinon ramène à l'accueil. Bouton « retour » dans la barre de jeu. |
| F09 | Barre de navigation | Logo « Blink » animé, liens Jeux / Profil, puce joueur (avatar, pseudo, mini-barre d'XP, niveau). |
| F10 | Menu joueur | Liste des profils pour changer de joueur, accès à « Mon profil », bouton « Nouveau joueur ». Se ferme au clic dehors ou avec Échap. |
| F11 | Titre de l'onglet | Le titre change selon l'écran : `Blink — Mini-jeux de réflexes`, `Pseudo — Blink`, `Réflexes — Blink`… |
| F12 | Transition 3D | Changement d'écran façon lanceur de jeu : l'écran plonge en avant (vers un jeu) ou remonte (retour), avec un effet « hyperespace » (rayons, faisceau, flash) à la couleur du jeu. |

## C. Profils joueurs

| # | Feature | Description |
|---|---|---|
| F13 | Création de profil | Écran d'accueil au premier lancement : pseudo + personnalisation du perso. Le pseudo vide fait trembler le champ. |
| F14 | Plusieurs profils | Plusieurs joueurs sur le même navigateur ; on passe de l'un à l'autre via le menu joueur. Chacun a ses records, son XP, ses succès et sa série. |
| F15 | Modifier son profil | Bouton « Modifier » sur la page profil : pseudo, couleur, yeux, gadget. |
| F16 | Supprimer un profil | Zone « danger » en bas de la page profil, avec confirmation en deux temps. |

## D. Avatars (persos)

| # | Feature | Description |
|---|---|---|
| F17 | Perso bonbon | Boule colorée claire et brillante, glow interne et externe. Pas de bouche, pas de joues. 8 teintes au choix. |
| F18 | Yeux vivants | Les yeux suivent le curseur partout sur la page et clignent à intervalle propre à chaque perso. |
| F19 | Yeux personnalisables | Un œil ou deux yeux ; 7 humeurs (Normal, Joyeux, Énervé, Endormi, Surpris, Triste, Méfiant). |
| F20 | Gadgets | Un seul gadget par perso parmi 11 : aucun, haut-de-forme, casquette, couronne, chapeau de cowboy, hélice (tourne), bandeau (flotte), casque audio, blaster, fusil, baguette (scintille). |
| F21 | Éditeur de perso | Formulaire commun création / modification, avec aperçu en grand mis à jour en direct et miniatures pour chaque choix. Valeurs par défaut aléatoires. |

## E. Jeux

| # | Feature | Description |
|---|---|---|
| F22 | Réflexes | Écran rouge, puis vert après 1,5 à 5 s : toucher le plus vite possible. Toucher trop tôt est signalé. 5 essais, score = moyenne en ms, message selon le score. (`reflex.js`) |
| F23 | Aim Trainer | 20 cibles à toucher une par une. Score = temps moyen par cible en ms, plus la précision (cibles manquées). (`aim.js`) |
| F24 | Mémoire | Grille 3×3 : une séquence s'allume, il faut la refaire. Elle s'allonge d'une case à chaque niveau. Score = niveau atteint. (`memory.js`) |
| F25 | Barre de jeu | En haut de chaque jeu : retour, nom du jeu, record actuel. |
| F26 | Records | Meilleur score par jeu et par profil. Plus bas = mieux pour Réflexes et Aim, plus haut = mieux pour Mémoire. |

## F. Progression

| # | Feature | Description |
|---|---|---|
| F27 | XP | Chaque partie rapporte de l'XP : partie jouée 20, performance 0 à 80 (0 à 120 en Mémoire), nouveau record 50, défi du jour 100, succès 30 / 60 / 120 selon bronze / argent / or. (`progress.js`) |
| F28 | Niveaux et titres | XP cumulée pour le niveau L : `50 × (L−1) × L`. Titres : Novice, Réactif, Affûté, Fulgurant, Pilote, Cyborg, Légende. |
| F29 | Succès | 18 succès en bronze / argent / or : première partie, les 3 jeux, paliers de score par jeu, 100 % de précision, 25 et 100 parties, défis, séries de 3 et 7, niveaux 5 et 10. |
| F30 | Défi du jour | Un défi par jour, le même pour tout le monde ce jour-là (tirage calculé à partir de la date). 5 modèles : score aux Réflexes, à l'Aim, niveau en Mémoire, jouer aux 3 jeux, finir 5 parties. Les jeux concernés portent un tag « Défi du jour ». |
| F31 | Série | Nombre de jours d'affilée avec le défi réussi. Remise à zéro si un jour est sauté. Meilleure série gardée. |
| F32 | Compte à rebours | Temps restant avant le prochain défi (minuit). |

## G. Résultats et retours

| # | Feature | Description |
|---|---|---|
| F33 | Écran de résultat | Score qui défile jusqu'à sa valeur, message selon la performance, détails de la partie, record actuel. |
| F34 | Nouveau record | Badge « Nouveau record ! » avec des étincelles. |
| F35 | Carte XP | XP gagnée animée, barre de niveau qui se remplit, passage de niveau fêté, détail des gains par ligne. |
| F36 | Notifications (toasts) | Défi réussi, série, succès débloqué, niveau gagné, profil mis à jour… 3 au maximum à l'écran ; un clic les ferme. |
| F37 | Rejouer / Accueil | Deux boutons en fin de partie. |

## H. Accueil, tableau de bord et design

| # | Feature | Description |
|---|---|---|
| F38 | Accueil | Grand titre « Blink », sous-titre, panneau joueur (niveau, XP), panneau défi du jour, 3 cartes de jeu qui apparaissent l'une après l'autre avec un effet au survol. |
| F39 | Tableau de bord | Page profil : avatar, titre, XP restante, stats (parties, XP totale, succès, meilleure série). |
| F40 | Stats par jeu | Pour chaque jeu : record, nombre de parties, moyenne des 10 dernières, tendance, graphique d'évolution. |
| F41 | Grille des succès et historique | Tous les succès (débloqués avec leur date, verrouillés avec l'XP à gagner) et la liste des dernières parties. |
| F42 | Design et responsive | Thème sombre avec dégradé animé et grain, une couleur néon par jeu, polices Syne + Inter, gros chiffres, micro-animations. Adapté au mobile (375 px) ; animations réduites si le système le demande. |
