// Construit le site dans dist/ :
//   1. copie site/ tel quel
//   2. transforme chaque content/blog/*.md en page /blog/<slug>/
//   3. génère la liste /blog/, le flux /blog/feed.xml et le sitemap
//   4. injecte les derniers articles dans l'accueil
//
// Utilisation : npm run build

import { readFile, writeFile, mkdir, readdir, cp, rm, access } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Marked } from "marked";
import { SITE, GAMES } from "./config.mjs";
import { esc, blogIndexPage, postPage, homeNews } from "./templates.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "site");
const CONTENT = path.join(ROOT, "content", "blog");
const DIST = path.join(ROOT, "dist");

const exists = (p) => access(p).then(() => true, () => false);
const fail = (msg) => {
  console.error(`\n✖ ${msg}\n`);
  process.exit(1);
};

/* ---------- Front matter (YAML simplifié : une clé par ligne) ---------- */

function parseFrontMatter(raw, file) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) fail(`${file} : l'en-tête « --- » est absent en haut du fichier.`);
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const kv = line.match(/^([A-Za-z][\w-]*)\s*:\s*(.*)$/);
    if (!kv) fail(`${file} : ligne d'en-tête illisible : « ${line} »`);
    let v = kv[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    if (v === "true") v = true;
    else if (v === "false") v = false;
    data[kv[1]] = v;
  }
  return { data, body: m[2] };
}

/* ---------- Markdown ---------- */

const slugify = (s) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&[a-z]+;/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const decode = (s) =>
  s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

function renderMarkdown(md) {
  const toc = [];
  const used = new Set();
  const marked = new Marked({ gfm: true });

  marked.use({
    renderer: {
      heading({ tokens, depth }) {
        const level = Math.min(Math.max(depth, 2), 4); // le titre de l'article est le seul h1
        const inner = this.parser.parseInline(tokens);
        const text = decode(inner.replace(/<[^>]+>/g, "")).trim();
        let base = slugify(text) || "section";
        if (/^\d/.test(base)) base = `s-${base}`; // un id doit commencer par une lettre
        let id = base;
        for (let i = 2; used.has(id); i++) id = `${base}-${i}`;
        used.add(id);
        if (level === 2) toc.push({ id, text, children: [] });
        else if (level === 3) {
          const parent = toc[toc.length - 1];
          parent ? parent.children.push({ id, text }) : toc.push({ id, text, children: [] });
        }
        return `<h${level} id="${id}">${inner}</h${level}>\n`;
      },
      image({ href, title, text }) {
        const t = title ? ` title="${esc(title)}"` : "";
        return `<img src="${esc(href)}" alt="${esc(text)}"${t} loading="lazy" decoding="async">`;
      },
    },
  });

  let html = marked.parse(md);

  // Les tableaux défilent horizontalement sur petit écran. Chaque zone défilante
  // porte un nom unique, tiré du titre qui la précède.
  const seen = {};
  let lastHeading = "Tableau";
  html = html.replace(/<h[2-4] id="[^"]*">([\s\S]*?)<\/h[2-4]>|<table>/g, (match, heading) => {
    if (heading !== undefined) {
      lastHeading = decode(heading.replace(/<[^>]+>/g, "")).trim();
      return match;
    }
    seen[lastHeading] = (seen[lastHeading] || 0) + 1;
    const n = seen[lastHeading] > 1 ? ` (${seen[lastHeading]})` : "";
    return `<section class="table-wrap" tabindex="0" aria-label="Tableau : ${esc(lastHeading)}${n}"><table>`;
  });
  html = html
    .replace(/<\/table>/g, "</table></section>")
    .replace(/<th(\s|>)/g, '<th scope="col"$1');

  const words = md.replace(/[|#*_>`-]/g, " ").split(/\s+/).filter(Boolean).length;
  return { html, toc, words };
}

/* ---------- Lecture des articles ---------- */

async function loadPosts() {
  if (!(await exists(CONTENT))) return [];
  const files = (await readdir(CONTENT)).filter((f) => f.endsWith(".md")).sort();
  const posts = [];
  const slugs = new Set();

  for (const file of files) {
    const raw = await readFile(path.join(CONTENT, file), "utf8");
    const { data, body } = parseFrontMatter(raw, file);
    if (data.draft === true) {
      console.log(`  · ${file} : brouillon, ignoré`);
      continue;
    }
    for (const key of ["title", "description", "date"]) {
      if (!data[key]) fail(`${file} : le champ « ${key} » est obligatoire.`);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date)) fail(`${file} : la date doit être au format AAAA-MM-JJ.`);
    if (data.time && !/^\d{2}:\d{2}$/.test(data.time)) fail(`${file} : l'heure doit être au format HH:MM (ex. 14:30).`);
    if (data.updated && !/^\d{4}-\d{2}-\d{2}$/.test(data.updated))
      fail(`${file} : « updated » doit être au format AAAA-MM-JJ.`);
    if (data.game && !GAMES[data.game])
      fail(`${file} : jeu « ${data.game} » inconnu. Choix possibles : ${Object.keys(GAMES).join(", ")}.`);

    const slug = data.slug || slugify(file.replace(/\.md$/, "").replace(/^\d{4}-\d{2}-\d{2}-/, ""));
    if (slugs.has(slug)) fail(`${file} : l'adresse /blog/${slug}/ est déjà utilisée par un autre article.`);
    slugs.add(slug);

    const { html, toc, words } = renderMarkdown(body);

    // Image de couverture : celle de l'article, sinon la capture du jeu
    let cover = null;
    if (data.cover) {
      cover = { small: data.cover, large: data.coverLarge || data.cover };
    } else if (data.game && (await exists(path.join(SRC, `assets/img/games/${data.game}-1200.webp`)))) {
      cover = {
        small: `/assets/img/games/${data.game}-720.webp`,
        large: `/assets/img/games/${data.game}-1200.webp`,
      };
    }
    let ogImage = data.ogImage || SITE.defaultImage;
    if (!data.ogImage && data.game && (await exists(path.join(SRC, `assets/img/og/${data.game}.jpg`)))) {
      ogImage = `/assets/img/og/${data.game}.jpg`;
    }

    posts.push({
      ...data,
      author: data.author || "L'équipe WaddleWay",
      slug,
      path: `${SITE.blog.path}${slug}/`,
      html,
      toc,
      words,
      minutes: Math.max(1, Math.round(words / 200)),
      cover,
      coverAlt: data.coverAlt || (data.game ? `Capture d'écran de ${GAMES[data.game].name}` : ""),
      ogImage,
    });
  }

  // Du plus récent au plus ancien. Le même jour, l'heure (champ « time ») départage.
  const key = (p) => `${p.date}T${p.time || "00:00"}`;
  return posts.sort((a, b) => (key(a) < key(b) ? 1 : key(a) > key(b) ? -1 : a.slug.localeCompare(b.slug)));
}

/* ---------- Heure de publication (fuseau de Bruxelles) ---------- */

const TIMEZONE = "Europe/Brussels";

// Date de publication complète : date + heure locale (08:00 par défaut), convertie en UTC.
function publishedAt(p) {
  const local = `${p.date}T${p.time || "08:00"}:00`;
  const guess = new Date(local + "Z");
  const name = new Intl.DateTimeFormat("en-US", { timeZone: TIMEZONE, timeZoneName: "shortOffset" })
    .formatToParts(guess)
    .find((part) => part.type === "timeZoneName").value; // ex. « GMT+1 »
  const m = name.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
  const offsetMin = m ? (m[1] === "-" ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] || 0)) : 0;
  return new Date(guess.getTime() - offsetMin * 60000);
}

/* ---------- Flux RSS ---------- */

function rss(posts) {
  const items = posts
    .map(
      (p) => `    <item>
      <title>${esc(p.title)}</title>
      <link>${SITE.url}${p.path}</link>
      <guid isPermaLink="true">${SITE.url}${p.path}</guid>
      <pubDate>${publishedAt(p).toUTCString()}</pubDate>
      <description>${esc(p.description)}</description>
      <content:encoded><![CDATA[${p.html.replace(/]]>/g, "]]]]><![CDATA[>")}]]></content:encoded>
    </item>`
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>Blog WaddleWay</title>
    <link>${SITE.url}${SITE.blog.path}</link>
    <description>${esc(SITE.blog.description)}</description>
    <language>fr</language>
    <atom:link href="${SITE.url}${SITE.blog.path}feed.xml" rel="self" type="application/rss+xml"/>
${posts[0] ? `    <lastBuildDate>${publishedAt(posts[0]).toUTCString()}</lastBuildDate>\n` : ""}${items}
  </channel>
</rss>
`;
}

/* ---------- Sitemap ---------- */

function sitemap(posts) {
  const latest = posts[0]?.updated || posts[0]?.date || SITE.homeLastmod;
  const max = (a, b) => (a > b ? a : b);
  const gameImages = Object.keys(GAMES)
    .map((k) => `    <image:image><image:loc>${SITE.url}/assets/img/games/${k}-1200.webp</image:loc></image:image>`)
    .join("\n");
  const urls = [
    `  <url>
    <loc>${SITE.url}/</loc>
    <lastmod>${max(SITE.homeLastmod, latest)}</lastmod>
${gameImages}
  </url>`,
    `  <url>
    <loc>${SITE.url}${SITE.blog.path}</loc>
    <lastmod>${latest}</lastmod>
  </url>`,
    ...posts.map(
      (p) => `  <url>
    <loc>${SITE.url}${p.path}</loc>
    <lastmod>${p.updated || p.date}</lastmod>
    <image:image><image:loc>${SITE.url}${p.ogImage}</image:loc></image:image>
  </url>`
    ),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.join("\n")}
</urlset>
`;
}

/* ---------- Versions du CSS et du JS ---------- */
// Ajoute ?v=<empreinte> aux liens vers style.css et main.js dans toutes les pages :
// après une modification, les navigateurs téléchargent la nouvelle version au lieu
// de garder l'ancienne en cache.

async function htmlFiles(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await htmlFiles(full)));
    else if (entry.name.endsWith(".html")) out.push(full);
  }
  return out;
}

async function fingerprint() {
  const assets = ["/assets/css/style.css", "/assets/js/main.js"];
  const versions = {};
  for (const a of assets) {
    const content = await readFile(path.join(DIST, a));
    versions[a] = createHash("sha256").update(content).digest("hex").slice(0, 10);
  }
  for (const file of await htmlFiles(DIST)) {
    let html = await readFile(file, "utf8");
    for (const a of assets) html = html.split(`"${a}"`).join(`"${a}?v=${versions[a]}"`);
    await writeFile(file, html);
  }
}

/* ---------- Construction ---------- */

async function write(rel, content) {
  const file = path.join(DIST, rel);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, content);
}

async function build() {
  const t0 = Date.now();
  console.log("WaddleWay : construction du site…");

  await rm(DIST, { recursive: true, force: true });
  await cp(SRC, DIST, {
    recursive: true,
    filter: (src) => !/(^|[\\/])\.DS_Store$|Thumbs\.db$/.test(src),
  });

  const posts = await loadPosts();

  for (const post of posts) {
    const others = posts.filter((p) => p !== post).slice(0, 3);
    await write(`blog/${post.slug}/index.html`, postPage(post, others));
    console.log(`  ✓ /blog/${post.slug}/`);
  }
  await write("blog/index.html", blogIndexPage(posts));
  await write("blog/feed.xml", rss(posts));
  await write("sitemap.xml", sitemap(posts));

  // Derniers articles sur l'accueil
  const indexFile = path.join(DIST, "index.html");
  const home = await readFile(indexFile, "utf8");
  const re = /<!-- blog:latest -->[\s\S]*?<!-- \/blog:latest -->/;
  if (!re.test(home)) fail("site/index.html : les repères <!-- blog:latest --> … <!-- /blog:latest --> sont introuvables.");
  await writeFile(
    indexFile,
    home.replace(re, `<!-- blog:latest -->\n    ${homeNews(posts.slice(0, SITE.latestOnHome))}\n    <!-- /blog:latest -->`)
  );

  await fingerprint();

  console.log(`  ✓ /blog/, flux RSS, sitemap et accueil`);
  console.log(`\n${posts.length} article(s) publié(s) dans dist/ en ${Date.now() - t0} ms.`);
}

build().catch((err) => fail(err.stack || err.message));
