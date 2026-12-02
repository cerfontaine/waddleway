// Réglages du site et liste des jeux.
// Pour un nouveau jeu : ajoute-le ici (il devient utilisable dans le champ `game:` des articles),
// puis ajoute sa carte dans site/index.html et sa palette `.theme--<clé>` dans site/assets/css/style.css.

export const SITE = {
  url: "https://waddleway.com",
  name: "WaddleWay",
  lang: "fr",
  locale: "fr_FR",
  tagline: "Cinq mini-jeux, un seul chemin.",
  defaultImage: "/assets/img/og-image.jpg",
  // Date de dernière modification « manuelle » de l'accueil (pour le sitemap)
  homeLastmod: "2026-12-02",
  // Nombre d'articles affichés sur l'accueil
  latestOnHome: 3,
  blog: {
    path: "/blog/",
    title: "Le blog",
    seoTitle: "Blog WaddleWay : nouveautés et notes de mise à jour des jeux",
    description:
      "Notes de mise à jour, nouveautés et coulisses des jeux WaddleWay : Brightburg, Pingouville, Banco, Fourmis et Objets trouvés.",
    lede: "Notes de mise à jour, nouveautés et coulisses des jeux, du plus récent au plus ancien.",
  },
};

export const GAMES = {
  brightburg: {
    name: "Brightburg",
    url: "https://builder.waddleway.com/",
    kind: "City builder",
    cta: "Jouer à Brightburg",
  },
  pingouville: {
    name: "Pingouville",
    url: "https://penguin.waddleway.com/",
    kind: "Simulation de vie",
    cta: "Jouer à Pingouville",
  },
  banco: {
    name: "Banco",
    url: "https://casino.waddleway.com/",
    kind: "Casino en argent fictif",
    cta: "Jouer à Banco",
  },
  fourmis: {
    name: "Fourmis",
    url: "https://fourmis.waddleway.com/",
    kind: "Stratégie et construction",
    cta: "Jouer à Fourmis",
  },
  "objets-trouves": {
    name: "Objets trouvés",
    url: "https://click.waddleway.com/",
    kind: "Jeu incrémental",
    cta: "Jouer aux Objets trouvés",
  },
};
