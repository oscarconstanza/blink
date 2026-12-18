# 03 — Lots de livraison

Les 42 features regroupées en 8 lots, dans l'ordre où on les construirait. Un lot est **validé** quand toutes ses cases sont cochées.

Pour chaque lot, tester sur http://localhost:5174 :
- sur ordinateur (au moins 1280 px de large) ;
- en mobile (375 px) ;
- en vérifiant que la console n'affiche aucune erreur.

| Lot | Nom | Features | Dépend de |
|---|---|---|---|
| 1 | Socle technique | F01 – F06 | — |
| 2 | Les 3 jeux | F22 – F26 | 1 |
| 3 | Résultats | F33, F34, F37 | 2 |
| 4 | Profils et navigation | F07 – F11, F13 – F16 | 1 |
| 5 | Avatars | F17 – F21 | 4 |
| 6 | Progression | F27 – F32, F35, F36 | 3, 4 |
| 7 | Accueil et tableau de bord | F38 – F41 | 5, 6 |
| 8 | Design, transition 3D et polish | F12, F42 | tous |

---

## Lot 1 — Socle technique

F01 Page unique · F02 Modules ES · F03 Sauvegarde locale · F04 Migration · F05 Saisie rapide · F06 Zéro son

- [ ] `index.html` ne contient que `<head>` et un `<body>` vide ; tout le contenu est généré en JS.
- [ ] Aucune librairie externe, aucun `package.json`, aucune étape de build (seules les polices Google sont chargées).
- [ ] `reflex.js`, `aim.js` et `memory.js` sont des fichiers séparés importés par `main.js`.
- [ ] Le site s'ouvre via `python3 -m http.server 5174` sans erreur console.
- [ ] Les données sont écrites dans `localStorage['blink:v1']` et relues après un rechargement de page.
- [ ] Un `localStorage` corrompu (JSON invalide) ne fait pas planter le site : il repart de zéro.
- [ ] Un ancien `pulse:best` est versé dans le premier profil créé, puis supprimé.
- [ ] Les actions de jeu se déclenchent au `pointerdown`, pas au relâchement.
- [ ] Les boutons sont utilisables au clavier (Tab + Entrée).
- [ ] Faire défiler une liste de cartes sur mobile n'ouvre pas de carte par erreur.
- [ ] Aucun son n'est joué, nulle part.

## Lot 2 — Les 3 jeux

F22 Réflexes · F23 Aim Trainer · F24 Mémoire · F25 Barre de jeu · F26 Records

**Réflexes**
- [ ] L'écran est rouge, puis passe au vert après un délai aléatoire entre 1,5 et 5 s.
- [ ] Toucher pendant le rouge affiche « trop tôt » et relance l'essai sans le compter.
- [ ] Le temps de chaque essai s'affiche ; après 5 essais, la moyenne en ms est calculée.
- [ ] Le message de fin change selon le score.

**Aim Trainer**
- [ ] 20 cibles apparaissent une par une à des positions aléatoires, toujours entièrement visibles (aussi sur mobile).
- [ ] Le score est le temps moyen par cible en ms ; la précision tient compte des clics à côté.

**Mémoire**
- [ ] La grille fait 3×3 ; la séquence s'allume case par case.
- [ ] Le joueur ne peut pas toucher pendant la démonstration.
- [ ] Une bonne séquence passe au niveau suivant (une case de plus) ; une erreur termine la partie.
- [ ] Le score est le niveau atteint.

**Commun**
- [ ] Chaque jeu affiche en haut : retour, nom du jeu, record actuel.
- [ ] Le record est mis à jour seulement si le score est meilleur (plus bas pour Réflexes et Aim, plus haut pour Mémoire).
- [ ] Quitter un jeu en cours (Échap) arrête tous ses minuteurs : rien ne se déclenche après coup.

## Lot 3 — Résultats

F33 Écran de résultat · F34 Nouveau record · F37 Rejouer / Accueil

- [ ] En fin de partie, l'écran de résultat s'affiche avec le score qui défile jusqu'à sa valeur finale.
- [ ] Le message et les détails de la partie (essais, précision…) sont visibles.
- [ ] Un meilleur score affiche le badge « Nouveau record ! » et des étincelles ; un score moins bon ne l'affiche pas.
- [ ] « Rejouer » relance le même jeu ; « Accueil » ramène à l'accueil.
- [ ] Sur mobile, les petites pastilles de détail ne passent pas sur deux lignes.

## Lot 4 — Profils et navigation

F07 Routage · F08 Retour rapide · F09 Barre de nav · F10 Menu joueur · F11 Titre d'onglet · F13 Création · F14 Plusieurs profils · F15 Modifier · F16 Supprimer

- [ ] Au premier lancement (stockage vide), l'écran « Crée ton profil » s'affiche.
- [ ] Valider avec un pseudo vide fait trembler le champ et ne crée rien.
- [ ] Après création, on arrive sur l'accueil en haut de page, avec un toast de bienvenue.
- [ ] La barre de nav montre l'avatar, le pseudo, la mini-barre d'XP et le niveau du joueur actif.
- [ ] Le menu joueur liste les profils ; en choisir un change le joueur actif partout.
- [ ] « Nouveau joueur » ouvre la création avec un bouton Annuler.
- [ ] Le menu se ferme au clic en dehors et avec Échap.
- [ ] Échap depuis un jeu ou le profil ramène à l'accueil.
- [ ] Le titre de l'onglet change à chaque écran.
- [ ] « Modifier » sur la page profil ouvre le formulaire pré-rempli avec les choix actuels ; enregistrer met tout à jour.
- [ ] Supprimer un profil demande une confirmation ; ensuite on bascule sur un autre profil, ou sur la création s'il n'en reste aucun.
- [ ] Records, XP, succès et série sont séparés d'un profil à l'autre.

## Lot 5 — Avatars

F17 Perso bonbon · F18 Yeux vivants · F19 Yeux personnalisables · F20 Gadgets · F21 Éditeur

- [ ] Le perso est une boule claire et brillante, avec glow interne et externe, dans la teinte choisie.
- [ ] Il n'a ni bouche ni joues roses ; aucune teinte n'est foncée.
- [ ] Les yeux suivent le curseur sur toute la page (et le doigt sur mobile) et clignent régulièrement.
- [ ] On peut choisir un ou deux yeux ; les 7 humeurs ont chacune une forme d'yeux distincte.
- [ ] Les 11 gadgets s'affichent bien placés, sans cacher les yeux ; un seul gadget par perso.
- [ ] L'hélice tourne, le bandeau flotte et la baguette scintille.
- [ ] Dans l'éditeur, l'aperçu change dès qu'on modifie couleur, yeux ou gadget.
- [ ] Chaque option a une miniature ; à la création, les choix de départ sont aléatoires.
- [ ] Un profil créé avant l'ajout des yeux et gadgets garde le même look qu'avant (valeurs déduites du pseudo).
- [ ] Aucun caractère parasite (un « 0 », par exemple) n'apparaît dans un avatar.

## Lot 6 — Progression

F27 XP · F28 Niveaux · F29 Succès · F30 Défi du jour · F31 Série · F32 Compte à rebours · F35 Carte XP · F36 Toasts

- [ ] Une partie donne 20 XP, plus la performance, plus 50 XP pour un record battu (pas pour le tout premier score).
- [ ] Le niveau suit la formule `50 × (L−1) × L` : 100 XP → niveau 2, 300 XP → niveau 3, 600 XP → niveau 4.
- [ ] Le titre correspond au niveau (Novice au niveau 1, Réactif au 3, Affûté au 5…).
- [ ] Les 18 succès existent, chacun se débloque une seule fois et rapporte 30 / 60 / 120 XP selon son rang.
- [ ] Le défi du jour est identique après un rechargement et sur un autre navigateur le même jour.
- [ ] Le défi change le lendemain.
- [ ] Réussir le défi donne 100 XP une seule fois par jour.
- [ ] La série augmente si le défi est réussi deux jours de suite, et retombe à 0 si un jour est sauté.
- [ ] La meilleure série est conservée.
- [ ] Le compte à rebours jusqu'à minuit est affiché et cohérent.
- [ ] La carte XP de l'écran de résultat anime le gain, remplit la barre et détaille chaque ligne (Partie, Performance, Record, Défi, Succès).
- [ ] Un passage de niveau est fêté (étincelles + toast).
- [ ] Les toasts s'affichent pour : défi réussi, succès, niveau.
- [ ] Jamais plus de 3 toasts à la fois ; ils ne cachent pas le score (en bas à droite sur ordinateur).

## Lot 7 — Accueil et tableau de bord

F38 Accueil · F39 Tableau de bord · F40 Stats par jeu · F41 Succès et historique

- [ ] L'accueil affiche le titre « Blink », le sous-titre, le panneau joueur et le panneau défi du jour.
- [ ] Les 3 cartes de jeu apparaissent en décalé et réagissent au survol.
- [ ] La carte du jeu concerné par le défi porte le tag « Défi du jour », qui disparaît une fois le défi réussi.
- [ ] La page profil affiche : avatar, pseudo, niveau, titre, XP restante, parties jouées, XP totale, succès x/18 et meilleure série.
- [ ] Chaque jeu a sa carte : record, nombre de parties, moyenne des 10 dernières, tendance et graphique.
- [ ] Le graphique place les meilleurs scores en haut, y compris quand plus bas = mieux.
- [ ] La grille montre les 18 succès : date pour ceux débloqués, cadenas et XP à gagner pour les autres.
- [ ] L'historique liste les dernières parties avec le jeu, le score, le moment (« il y a 5 min ») et un tag Record.
- [ ] Un profil neuf affiche des états vides propres (« — », message d'historique vide), sans erreur.

## Lot 8 — Design, transition 3D et polish

F12 Transition 3D · F42 Design et responsive

- [ ] Le fond est sombre, avec un dégradé animé et un grain ; chaque jeu a sa couleur néon.
- [ ] Les titres sont en Syne, le texte en Inter ; les scores sont en gros chiffres.
- [ ] Aller vers un jeu : l'écran plonge vers l'avant. Revenir : il remonte. Dans les deux cas, l'effet hyperespace est à la couleur du jeu.
- [ ] Après un aller-retour, il ne reste qu'un seul écran dans la page et aucun calque d'effet.
- [ ] Le nouvel écran s'affiche en haut de page.
- [ ] Rien ne se décale à 375 px, 768 px, 1280 px et 1440 px : pas de scroll horizontal, et les textes ne débordent pas.
- [ ] Les zones à toucher sont assez grandes sur mobile.
- [ ] Avec « réduire les animations » activé dans le système, les animations sont coupées ou fortement réduites.
- [ ] Aucun texte « Pulse » visible (ancien nom).
- [ ] Console vide d'erreurs sur un parcours complet : création de profil, une partie de chaque jeu, profil, changement de joueur.
