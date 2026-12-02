// Gabarits HTML des pages générées (blog). L'en-tête et le pied de page
// reprennent ceux de site/index.html : si tu modifies l'un, pense à l'autre.

import { SITE, GAMES } from "./config.mjs";

export const esc = (s = "") =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const abs = (p) => (p.startsWith("http") ? p : SITE.url + p);

const jsonLd = (data) =>
  `<script type="application/ld+json">\n${JSON.stringify(data, null, 2).replace(/</g, "\\u003c")}\n</script>`;

const dateFr = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const formatDate = (iso) => dateFr.format(new Date(iso + "T00:00:00Z"));

const themeClass = (game) => (game && GAMES[game] ? `theme--${game}` : "theme--waddleway");

/* ---------- Morceaux communs ---------- */

const BRAND_MARK = `<svg class="brand__mark" viewBox="0 0 64 64" width="44" height="44" aria-hidden="true" focusable="false">
          <circle cx="32" cy="33" r="30" fill="#23203F"/>
          <path d="M32 22c-4-6-14-7-18 1-3 6-3 15-2 22 1 9 9 15 20 15s19-6 20-15c1-7 1-16-2-22-4-8-14-7-18-1z" fill="#fff"/>
          <circle cx="23.5" cy="34" r="3.6" fill="#23203F"/>
          <circle cx="40.5" cy="34" r="3.6" fill="#23203F"/>
          <path d="M26 41.5c3-3 9-3 12 0-1 4.5-3.5 7-6 7s-5-2.5-6-7z" fill="#FF9B21" stroke="#23203F" stroke-width="2.4" stroke-linejoin="round"/>
        </svg>`;

const WORDMARK = `<span class="wordmark" aria-hidden="true"><span>W</span><span>a</span><span>d</span><span>d</span><span>l</span><span>e</span><span>W</span><span>a</span><span>y</span></span>`;

export const WHY_LINK = `<a class="why" href="https://why.waddleway.com/" aria-label="Mais pourquoi ?">
        <svg viewBox="0 0 64 26" width="64" height="26" aria-hidden="true" focusable="false">
          <g fill="currentColor">
            <ellipse cx="4" cy="22" rx="1.6" ry="2.1" transform="rotate(70 4 22)"/>
            <ellipse cx="10" cy="19" rx="1.6" ry="2.1" transform="rotate(70 10 19)"/>
            <ellipse cx="16" cy="21.5" rx="1.6" ry="2.1" transform="rotate(70 16 21.5)"/>
            <ellipse cx="22" cy="18.5" rx="1.6" ry="2.1" transform="rotate(70 22 18.5)"/>
            <path d="M28 25 41 7l6 8 5-6 12 16z"/>
          </g>
          <path d="M41 7l3.6 5-2-.6-1.8 1.4-1.7-1.6z" fill="#DDF0FF"/>
        </svg>
      </a>`;

function header(current) {
  const cur = (name) => (current === name ? ' aria-current="page"' : "");
  return `<a class="skip" href="#contenu">Aller au contenu</a>

  <header class="top">
    <div class="wrap top__inner">
      <a class="brand" href="/" aria-label="WaddleWay, accueil">
        ${BRAND_MARK}
        ${WORDMARK}
      </a>
      <nav class="nav" aria-label="Navigation principale">
        <a href="/#jeux">Les jeux</a>
        <a href="/blog/"${cur("blog")}>Blog</a>
        <a class="nav__faq" href="/#questions">Questions</a>
      </nav>
    </div>
  </header>`;
}

function footer() {
  const games = Object.values(GAMES)
    .map((g) => `          <li><a href="${g.url}">${esc(g.name)}</a></li>`)
    .join("\n");
  return `<footer class="foot-site">
    <div class="wrap foot-site__inner">
      <div class="foot-site__brand">
        <p class="foot-site__name">WaddleWay</p>
        <p>${esc(SITE.tagline)}</p>
      </div>
      <nav aria-label="Plan du site">
        <ul class="foot-site__links">
${games}
          <li><a href="/blog/">Blog</a></li>
        </ul>
      </nav>
    </div>
    <div class="wrap foot-site__legal">
      <p>© <span data-year>${new Date().getFullYear()}</span> WaddleWay</p>
      <p>Ce site n'utilise ni cookie ni traceur.</p>
      ${WHY_LINK}
    </div>
  </footer>`;
}

function layout({ title, description, path, image, imageAlt, ogType = "website", extraMeta = "", ld, current, body }) {
  const url = abs(path);
  const img = abs(image || SITE.defaultImage);
  return `<!DOCTYPE html>
<html lang="${SITE.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${url}">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <meta name="theme-color" content="#DDF0FF">
  <meta name="color-scheme" content="light">

  <meta property="og:type" content="${ogType}">
  <meta property="og:site_name" content="${SITE.name}">
  <meta property="og:locale" content="${SITE.locale}">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="${img}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(imageAlt || title)}">
${extraMeta}  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${img}">

  <link rel="icon" href="/favicon.ico" sizes="32x32">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="alternate" type="application/rss+xml" title="Blog WaddleWay" href="/blog/feed.xml">

  <link rel="preload" href="/assets/fonts/grandstander-var.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/assets/fonts/atkinson-400.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/assets/css/style.css">
  <script src="/assets/js/main.js" defer></script>

  ${jsonLd(ld)}
</head>
<body>
  ${header(current)}

  <main id="contenu">
${body}
  </main>

  ${footer()}
</body>
</html>
`;
}

/* ---------- Carte d'article (liste du blog, accueil, « À lire aussi ») ---------- */

export function postCard(post, { headingLevel = 2, compact = false, eager = false } = {}) {
  const h = `h${headingLevel}`;
  const game = GAMES[post.game];
  const tag = game ? `<span class="tag">${esc(game.name)}</span>` : "";
  const img = post.cover
    ? `<div class="post-card__img">
          <img src="${post.cover.small}" srcset="${post.cover.small} 720w, ${post.cover.large} 1200w"
               sizes="${compact ? "(min-width: 900px) 360px, 92vw" : "(min-width: 900px) 420px, 92vw"}"
               width="1200" height="750" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" alt="">
        </div>`
    : "";
  return `<article class="post-card ${themeClass(post.game)}${compact ? " post-card--compact" : ""}">
        ${img}
        <div class="post-card__body">
          <p class="post-meta">${tag}<time datetime="${post.date}">${formatDate(post.date)}</time></p>
          <${h} class="post-card__title"><a href="${post.path}">${esc(post.title)}</a></${h}>
          <p class="post-card__desc">${esc(post.description)}</p>
        </div>
      </article>`;
}

/* ---------- Section « Du côté du blog » injectée dans l'accueil ---------- */

export function homeNews(posts) {
  if (!posts.length) return "";
  return `<section class="news" aria-labelledby="news-title">
      <div class="wrap">
        <div class="news__head">
          <h2 id="news-title">Du côté du blog</h2>
          <a class="news__all" href="/blog/">Tous les articles</a>
        </div>
        ${cardGrid(posts)}
      </div>
    </section>`;
}

// Un seul article : grande carte horizontale. Plusieurs : grille de cartes compactes.
function cardGrid(posts) {
  if (posts.length === 1) return `<div class="post-list post-list--flush">${postCard(posts[0], { headingLevel: 3 })}</div>`;
  return `<div class="news__list">
      ${posts.map((p) => postCard(p, { headingLevel: 3, compact: true })).join("\n      ")}
        </div>`;
}

/* ---------- Page liste du blog ---------- */

const ORG_REF = { "@id": `${SITE.url}/#organization` };

export function blogIndexPage(posts) {
  const b = SITE.blog;
  const list = posts.length
    ? posts.map((p, i) => postCard(p, { eager: i === 0 })).join("\n      ")
    : `<p class="empty">Aucun article pour l'instant. Reviens bientôt.</p>`;

  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Blog",
        "@id": `${SITE.url}${b.path}#blog`,
        url: SITE.url + b.path,
        name: "Blog WaddleWay",
        description: b.description,
        inLanguage: SITE.lang,
        publisher: ORG_REF,
        blogPost: posts.map((p) => ({
          "@type": "BlogPosting",
          headline: p.title,
          url: SITE.url + p.path,
          datePublished: p.date,
          dateModified: p.updated || p.date,
        })),
      },
      breadcrumbs([["Accueil", "/"], ["Blog", b.path]]),
    ],
  };

  const body = `    <div class="wrap blog-head">
      <h1>${esc(b.title)}</h1>
      <p class="blog-head__lede">${esc(b.lede)}</p>
      <p class="blog-head__rss"><a href="/blog/feed.xml">S'abonner au flux RSS</a></p>
    </div>

    <div class="wrap post-list">
      ${list}
    </div>`;

  return layout({
    title: b.seoTitle,
    description: b.description,
    path: b.path,
    ld,
    current: "blog",
    body,
  });
}

/* ---------- Page article ---------- */

function breadcrumbs(items) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: SITE.url + path,
    })),
  };
}

function tocHtml(toc) {
  if (toc.length < 3) return "";
  const item = (t) =>
    `<li><a href="#${t.id}">${esc(t.text)}</a>${
      t.children && t.children.length ? `<ol>${t.children.map(item).join("")}</ol>` : ""
    }</li>`;
  return `<details class="toc" data-toc>
          <summary>Sommaire</summary>
          <ol>${toc.map(item).join("")}</ol>
        </details>`;
}

export function postPage(post, others) {
  const game = GAMES[post.game];
  const crumbTitle = post.seoTitle || post.title;
  const toc = tocHtml(post.toc);
  const metaTag = game ? `<a class="tag" href="${game.url}">${esc(game.name)}</a>` : "";
  const updated =
    post.updated && post.updated !== post.date
      ? `<span>Mis à jour le <time datetime="${post.updated}">${formatDate(post.updated)}</time></span>`
      : "";

  const cover = post.cover
    ? `<figure class="post__cover">
        <img src="${post.cover.small}" srcset="${post.cover.small} 720w, ${post.cover.large} 1200w"
             sizes="(min-width: 1180px) 1120px, 92vw" width="1200" height="750" decoding="async" fetchpriority="high"
             alt="${esc(post.coverAlt || "")}">
      </figure>`
    : "";

  const play = game
    ? `<aside class="play-card ${themeClass(post.game)}" aria-label="Jouer à ${esc(game.name)}">
        <div>
          <p class="play-card__title">${esc(game.name)}</p>
          <p>${esc(game.kind)}, à jouer directement dans ton navigateur.</p>
        </div>
        <a class="btn btn--game" href="${game.url}">${esc(game.cta)}</a>
      </aside>`
    : "";

  const more = others.length
    ? `<section class="more" aria-labelledby="more-title">
      <div class="wrap">
        <h2 id="more-title">À lire aussi</h2>
        ${cardGrid(others)}
      </div>
    </section>`
    : "";

  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${SITE.url}${post.path}#article`,
        mainEntityOfPage: SITE.url + post.path,
        headline: crumbTitle,
        name: post.title,
        description: post.description,
        image: [abs(post.ogImage)],
        datePublished: post.date,
        dateModified: post.updated || post.date,
        inLanguage: SITE.lang,
        wordCount: post.words,
        author: { "@type": "Person", name: post.author.replace(/^@/, "") },
        publisher: {
          "@type": "Organization",
          "@id": `${SITE.url}/#organization`,
          name: SITE.name,
          logo: { "@type": "ImageObject", url: `${SITE.url}/icon-512.png` },
        },
        isPartOf: { "@id": `${SITE.url}${SITE.blog.path}#blog` },
        ...(game ? { about: { "@type": "VideoGame", name: game.name, url: game.url } } : {}),
      },
      breadcrumbs([["Accueil", "/"], ["Blog", SITE.blog.path], [crumbTitle, post.path]]),
    ],
  };

  const extraMeta =
    `  <meta property="article:published_time" content="${post.date}">\n` +
    `  <meta property="article:modified_time" content="${post.updated || post.date}">\n` +
    (game ? `  <meta property="article:section" content="${esc(game.name)}">\n` : "");

  const body = `    <article class="post ${themeClass(post.game)}">
      <header class="wrap post__head">
        <nav class="crumbs" aria-label="Fil d'Ariane">
          <ol>
            <li><a href="/">Accueil</a></li>
            <li><a href="/blog/">Blog</a></li>
            <li aria-current="page">${esc(crumbTitle)}</li>
          </ol>
        </nav>
        <h1>${esc(post.title)}</h1>
        <p class="post-meta">${metaTag}<time datetime="${post.date}">${formatDate(post.date)}</time>${updated}<span>${post.minutes} min de lecture</span><span>par ${esc(post.author)}</span></p>
      </header>

      <div class="wrap">
      ${cover}
      </div>

      <div class="wrap post__layout${toc ? "" : " post__layout--solo"}">
        ${toc}
        <div class="post__main">
          <div class="prose">
${post.html}
          </div>
          ${play}
        </div>
      </div>
    </article>${more ? "\n\n    " + more : ""}`;

  return layout({
    title: `${crumbTitle} | ${SITE.name}`,
    description: post.description,
    path: post.path,
    image: post.ogImage,
    imageAlt: post.coverAlt || post.title,
    ogType: "article",
    extraMeta,
    ld,
    current: "blog",
    body,
  });
}
