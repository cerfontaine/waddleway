# WaddleWay : waddleway.com

Site vitrine et blog de WaddleWay. Tout est statique : pas de CMS, pas de base de données. Les articles sont des fichiers Markdown, transformés en vraies pages HTML au moment du build. C'est la meilleure option pour le référencement : Google, Discord ou Facebook reçoivent directement le texte, le titre et l'image de chaque article, sans dépendre de JavaScript.

## Mettre en ligne

Le dossier **`dist/`** contient le site prêt à l'emploi. Copie son contenu à la racine de `waddleway.com` (le fichier `.htaccess` est utile sur un hébergement Apache : OVH, o2switch, Hostinger…).

Sur Netlify, Vercel ou Cloudflare Pages, tu peux aussi brancher le dépôt Git : commande de build `npm run build`, dossier publié `dist`.

## Écrire un article

1. Crée un fichier dans `content/blog/`, nommé `AAAA-MM-JJ-titre-court.md`. La partie après la date devient l'adresse : `content/blog/2026-12-15-pingouville-v1-1.md` → `waddleway.com/blog/pingouville-v1-1/`.
2. Commence le fichier par cet en-tête :

   ```markdown
   ---
   title: "Pingouville — Notes de mise à jour v1.1"
   seoTitle: "Pingouville v1.1 : notes de mise à jour"
   description: "Une ou deux phrases qui résument l'article (environ 150 caractères)."
   date: 2026-12-15
   author: "@Do"
   game: pingouville
   ---
   ```

   | Champ | Obligatoire | Rôle |
   | --- | --- | --- |
   | `title` | oui | Titre affiché sur la page |
   | `description` | oui | Résumé affiché dans la liste et dans Google |
   | `date` | oui | Date de publication, format AAAA-MM-JJ |
   | `seoTitle` | non | Titre plus court pour Google et le fil d'Ariane |
   | `author` | non | Signature |
   | `game` | non | `brightburg`, `pingouville`, `banco`, `fourmis` ou `objets-trouves` : couleurs, étiquette, image et bouton « Jouer » |
   | `updated` | non | Date de mise à jour, si tu modifies l'article plus tard |
   | `cover`, `coverAlt` | non | Image de couverture (par défaut : la capture du jeu) |
   | `ogImage` | non | Image de partage 1200 × 630 (par défaut : `assets/img/og/<jeu>.jpg`) |
   | `draft` | non | `true` pour ne pas publier l'article |

3. Écris le texte en Markdown : `##` pour les grandes parties, `###` pour les sous-parties (le sommaire se construit tout seul), listes avec `-`, tableaux, **gras**, liens, images (à ranger dans `site/assets/img/blog/` et à appeler avec `/assets/img/blog/mon-image.webp`).
4. Lance `npm run build`, puis mets `dist/` en ligne.

Le build génère :

- `/blog/` : tous les articles, du plus récent au plus ancien ;
- `/blog/<slug>/` : chaque article (sommaire, temps de lecture, bouton pour jouer, articles liés) ;
- `/blog/feed.xml` : le flux RSS ;
- `/sitemap.xml` : mis à jour avec chaque article ;
- la section « Du côté du blog » de l'accueil, avec les 3 derniers articles.

## Commandes

Il faut [Node.js](https://nodejs.org) 18 ou plus récent.

```bash
npm install       # une seule fois
npm run build     # construit dist/
npm run preview   # aperçu sur http://localhost:8080
npm start         # build + aperçu
```

## Organisation

| Dossier ou fichier | Rôle |
| --- | --- |
| `site/` | Les fichiers écrits à la main : accueil, 404, styles, script, images, icônes. Tout est copié tel quel dans `dist/`. |
| `content/blog/` | Les articles en Markdown |
| `scripts/config.mjs` | Adresse du site, textes du blog et liste des jeux |
| `scripts/templates.mjs` | Gabarits HTML des pages du blog |
| `scripts/build.mjs` | Le build |
| `scripts/serve.mjs` | Le serveur d'aperçu local |
| `dist/` | Le site généré, à mettre en ligne (ne pas modifier à la main) |

## Ajouter un jeu

1. Ajoute-le dans `scripts/config.mjs` (`GAMES`).
2. Ajoute sa carte dans `site/index.html`, dans les données structurées (JSON-LD) en haut de la page, et dans le pied de page.
3. Crée sa palette `.theme--<clé>` dans `site/assets/css/style.css`.
4. Ajoute ses captures `site/assets/img/games/<clé>-720.webp`, `<clé>-1200.webp` et son image de partage `site/assets/img/og/<clé>.jpg`.

L'en-tête et le pied de page existent en deux exemplaires : dans `site/index.html` et dans `scripts/templates.mjs`. Si tu modifies l'un, modifie aussi l'autre.

## Après la mise en ligne

1. Ajoute `waddleway.com` dans Google Search Console et envoie `https://waddleway.com/sitemap.xml`.
2. Vérifie les données structurées d'un article sur https://search.google.com/test/rich-results.
3. Teste l'aperçu de partage en collant le lien d'un article dans Discord.

## Easter egg

Certains pingouins préfèrent les montagnes. Les indices sont dans `site/assets/js/main.js`, fonction `setupWhy`.
