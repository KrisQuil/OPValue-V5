# Site OPValue+ V5

Préproduction du nouveau site. Le site en ligne (V4) est dans un autre dépôt.

- `src/contenus/` : les textes, dans des fichiers séparés du code
- `src/gabarits.mjs` : la structure des pages
- `src/statique/` : styles, scripts, images, police
- `docs/` : le site généré, publié par GitHub Pages. Ne pas modifier à la main.

Générer le site : `node src/generer.mjs`. La commande signale les liens cassés et les pages sans H1 unique.

Avant la mise en ligne, passer `preprod` à `false` dans `src/contenus/site.json` : la balise qui bloque l'indexation est retirée et l'adresse canonique ajoutée. Le formulaire d'envoi `src/serveur/contact.php` est alors copié dans le site. Le sitemap et la mesure d'audience restent à ajouter.

## Ajouter un cas client ou un article
- Cas client : une entrée dans `src/contenus/missions.json`. `adresse` donne l'adresse de la page (`cas-client-<adresse>.html`), à ne plus changer une fois partagée. `client` donne le nom du client quand il accepte d'être cité ; sans cette ligne, la fiche affiche « Confidentiel ».
- Article : une entrée dans `src/contenus/publications.json`.
- Image de partage LinkedIn : `python3 src/outils/images-partage.py`. Sans image dédiée, la page utilise l'image générale du site.
