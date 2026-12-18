# Blink — Spécifications

Dossier de spec du site **Blink**, une plateforme de mini-jeux de réflexes en Vanilla JS.

| Fichier | Contenu |
|---|---|
| [01-features.md](01-features.md) | Liste de toutes les fonctionnalités du site, numérotées `F01`, `F02`… |
| [02-front-back.md](02-front-back.md) | Pour chaque feature : est-ce qu'elle tourne dans le navigateur (front) ou sur un serveur (back) ? |
| [03-lots.md](03-lots.md) | Les features regroupées en lots, avec des critères à cocher pour valider chaque lot. |

## En bref

- **42 features**, réparties en 8 familles (socle, navigation, profils, avatars, jeux, progression, résultats, design).
- **100 % front** aujourd'hui : tout tourne dans le navigateur. Les données sont dans le `localStorage`. Il n'y a ni base de données, ni comptes en ligne, ni e-mail, ni paiement.
- Le seul « serveur » est un serveur de fichiers statiques (`python3 -m http.server 5174`). Il sert uniquement les fichiers ; il ne fait aucun calcul et ne stocke rien.
- **8 lots**, du socle technique jusqu'au polish final.

## Lancer le site

```bash
cd "/Users/oscarconstanza/Desktop/site jeudi" && python3 -m http.server 5174
```

Puis ouvrir http://localhost:5174. Ouvrir `index.html` en double-clic donne une page blanche : les modules ES ne marchent pas en `file://`.
