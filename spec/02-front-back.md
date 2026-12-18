# 02 — Front ou back ?

- **Front** : le code tourne dans le navigateur du joueur. C'est le cas du JavaScript, du CSS et du `localStorage`.
- **Back** : le code tourne sur un serveur, par exemple une base de données, l'envoi d'e-mails, un paiement ou des comptes en ligne.

## Verdict : Blink est 100 % front

Aucune feature n'a besoin d'un serveur applicatif.

- **Les données** restent dans le `localStorage` du navigateur. Si on change de navigateur ou d'appareil, on repart de zéro. Si on vide les données du site, on perd tout.
- **Le défi du jour** est le même pour tout le monde sans serveur : il est calculé à partir de la date.
- **Il n'y a rien de tout ça** : ni base de données, ni comptes, ni mots de passe, ni e-mail, ni paiement.
- **Un seul appel réseau** : le chargement des polices Syne et Inter depuis Google Fonts (`@import` en haut de `style.css`). C'est un fichier tiers lu par le navigateur, pas un back à nous. Sans connexion, le site marche quand même avec les polices de secours.
- **Le seul serveur** est `python3 -m http.server`. C'est un serveur de fichiers **statiques** : il envoie les fichiers tels quels, sans calcul ni stockage. Il n'existe que parce que les modules ES refusent de se charger en `file://`. N'importe quel hébergement statique gratuit ferait l'affaire (GitHub Pages, Netlify…).

## Tableau par feature

Légende du stockage :
- **—** : rien n'est stocké ;
- **LS** : `localStorage` ;
- **Mémoire** : variables JS, perdues à la fermeture de l'onglet.

| # | Feature | Où ça tourne | Stockage |
|---|---|---|---|
| F01 | Page unique | Front | — |
| F02 | Modules ES | Front (fichiers servis en statique) | — |
| F03 | Sauvegarde locale | Front | LS `blink:v1` |
| F04 | Migration des anciennes données | Front | LS (`pulse:v2`, `pulse:best`) |
| F05 | Saisie rapide | Front | — |
| F06 | Zéro son | Front | — |
| F07 | Routage interne | Front | Mémoire |
| F08 | Retour rapide | Front | — |
| F09 | Barre de navigation | Front | lit LS |
| F10 | Menu joueur | Front | lit/écrit LS (profil actif) |
| F11 | Titre de l'onglet | Front | — |
| F12 | Transition 3D | Front (CSS) | — |
| F13 | Création de profil | Front | LS |
| F14 | Plusieurs profils | Front | LS |
| F15 | Modifier son profil | Front | LS |
| F16 | Supprimer un profil | Front | LS |
| F17 | Perso bonbon | Front (CSS) | lit LS (teinte) |
| F18 | Yeux vivants | Front | — |
| F19 | Yeux personnalisables | Front | LS |
| F20 | Gadgets | Front (SVG) | LS |
| F21 | Éditeur de perso | Front | — (écrit via F13/F15) |
| F22 | Réflexes | Front | Mémoire pendant la partie |
| F23 | Aim Trainer | Front | Mémoire pendant la partie |
| F24 | Mémoire | Front | Mémoire pendant la partie |
| F25 | Barre de jeu | Front | lit LS |
| F26 | Records | Front | LS |
| F27 | XP | Front | LS |
| F28 | Niveaux et titres | Front (calcul) | — (dérivé de l'XP) |
| F29 | Succès | Front | LS |
| F30 | Défi du jour | Front (calcul à partir de la date) | — |
| F31 | Série | Front | LS |
| F32 | Compte à rebours | Front (horloge de l'appareil) | — |
| F33 | Écran de résultat | Front | — |
| F34 | Nouveau record | Front | — |
| F35 | Carte XP | Front | — |
| F36 | Notifications (toasts) | Front | — |
| F37 | Rejouer / Accueil | Front | — |
| F38 | Accueil | Front | lit LS |
| F39 | Tableau de bord | Front | lit LS |
| F40 | Stats par jeu | Front | lit LS (historique, 500 parties max) |
| F41 | Grille des succès et historique | Front | lit LS |
| F42 | Design et responsive | Front (CSS + polices Google Fonts) | — |

**Total : 42 front, 0 back.**

## Limites du tout-front

| Limite | Conséquence |
|---|---|
| Données liées au navigateur | Pas de synchro entre ordinateur et téléphone. |
| Pas de vérification côté serveur | Un joueur peut modifier ses scores dans les outils du navigateur. Sans enjeu tant qu'il n'y a pas de classement partagé. |
| Horloge de l'appareil | Changer la date du téléphone change le défi du jour et peut fausser la série. |

## Si un jour on ajoute du back (non construit)

Ces features **n'existent pas**. Elles sont listées pour savoir ce qui demanderait un serveur :

| Idée | Ce qu'il faudrait côté serveur |
|---|---|
| Comptes en ligne / connexion | Base de données des utilisateurs, mots de passe hachés ou connexion Google, sessions. |
| Synchro multi-appareils | API qui sauvegarde et renvoie les profils. |
| Classement mondial | Base des scores et validation anti-triche côté serveur. |
| Défi du jour « officiel » | Date et défi fournis par le serveur, pas par l'horloge du téléphone. |
| Mot de passe oublié / rappel de série par e-mail | Service d'envoi d'e-mails. |
| Gadgets payants | Paiement (Stripe…) et gestion des achats. |
