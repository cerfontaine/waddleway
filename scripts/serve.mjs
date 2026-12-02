// Petit serveur local pour prévisualiser dist/ : npm run preview
// (http://localhost:8080). Aucune dépendance.

import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "dist");
const PORT = Number(process.env.PORT) || 8080;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

http
  .createServer(async (req, res) => {
    const urlPath = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    let file = path.join(DIST, urlPath);
    if (!file.startsWith(DIST)) {
      res.writeHead(403).end();
      return;
    }
    try {
      if ((await stat(file)).isDirectory()) {
        if (!urlPath.endsWith("/")) {
          res.writeHead(301, { Location: urlPath + "/" }).end();
          return;
        }
        file = path.join(file, "index.html");
      }
      const data = await readFile(file);
      res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
      res.end(data);
    } catch {
      const page = await readFile(path.join(DIST, "404.html")).catch(() => "Page introuvable");
      res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
      res.end(page);
    }
  })
  .listen(PORT, () => console.log(`Aperçu : http://localhost:${PORT}  (Ctrl+C pour arrêter)`));
