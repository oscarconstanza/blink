# Blink — règles communes aux agents

Ce fichier est lu par toutes les sessions Claude Code ouvertes dans ce dossier, celle du développeur comme celle du testeur.

## Le projet
- Blink : plateforme de mini-jeux de réflexes. Vanilla JS en modules ES, sans framework, sans librairie, sans build, sans son.
- La spec est dans `spec/` :
  - `01-features.md` : les features F01 à F42 ;
  - `02-front-back.md` : ce qui tourne en front ou en back ;
  - `03-lots.md` : les lots et leurs critères à cocher ;
  - `retours.md` : les problèmes signalés par le testeur.
- Les rôles sont décrits dans `agents/DEVELOPPEUR.md` et `agents/TESTEUR.md`. Chaque session lit le fichier de son rôle et s'y tient.

## Lancer le site en local
```bash
python3 -m http.server 5174
```
Puis ouvrir http://localhost:5174. En `file://`, la page reste blanche.

## Pilotage
- Dépôt : https://github.com/oscarconstanza/blink
- Le travail est piloté par **le ticket GitHub #1** : https://github.com/oscarconstanza/blink/issues/1
- L'outil `gh` est installé dans `~/.local/bin/gh`. S'il n'est pas trouvé, lancer d'abord `export PATH="$HOME/.local/bin:$PATH"`.
- Lire le ticket : `gh issue view 1 --comments`.
- Ne jamais écrire `@quelquechose` dans un commentaire GitHub : ça notifie un vrai compte. Écrire « Agent développeur » ou « Agent testeur ».
- Une branche et une Pull Request par lot : `lot-1-socle`, `lot-2-jeux`…
- Vercel publie un aperçu pour chaque PR, puis redéploie le site en production à chaque merge sur `main`.
- Site en production (public) : https://blink-swart-mu.vercel.app (projet Vercel `blink`, équipe `oscar-463c`).
- Les liens d’aperçu des PR sont protégés par une connexion Vercel : les ouvrir dans un navigateur où le compte Vercel du propriétaire est connecté.

## Interdits
- Ne jamais écrire le nom « Pulse » dans l'interface : c'est l'ancien nom.
- Ne jamais committer de secrets (`.env`, tokens) ni `.claude/settings.local.json`.
