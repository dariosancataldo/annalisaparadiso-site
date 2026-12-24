// Prepara dist/: solo i file che il pubblico deve vedere. Documentazione, bozze, agenti e script restano fuori.
const fs = require("fs");
const path = require("path");
const { ROOT, CONTENT_TYPES, markdownToHtml, readCollection } = require("./content-utils");
const { escapeHtml } = require("../templates/page");

const DIST = path.join(ROOT, "dist");
const SITE = "https://annalisaparadiso.com";
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST);

for (const file of ["index.html", "privacy.html", "grazie.html", "404.html"]) {
  fs.copyFileSync(path.join(ROOT, file), path.join(DIST, file));
}
for (const dir of ["assets", "blog", "admin"]) fs.cpSync(path.join(ROOT, dir), path.join(DIST, dir), { recursive: true });
for (const unused of ["assets/site-v2.css", "assets/site-v2.js", "assets/uploads/placeholder.txt"]) {
  fs.rmSync(path.join(DIST, unused), { force: true });
}

// I contenuti pubblicati dal pannello che non hanno già una pagina entrano nel blog e in cima all'archivio.
const template = fs.readFileSync(path.join(ROOT, "templates", "article-v3.html"), "utf8");
const archive = path.join(DIST, "blog", "index.html");
const items = Object.keys(CONTENT_TYPES)
  .flatMap(readCollection)
  .filter((item) => item.status === "published" && /^[a-z0-9-]+$/.test(item.slug))
  .filter((item) => !fs.existsSync(path.join(DIST, "blog", `${item.slug}.html`)))
  .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
let rows = "";
for (const item of items) {
  const values = {
    SLUG: item.slug,
    CAT: escapeHtml(item.category || "Approfondimento"),
    TITLE: escapeHtml(item.title),
    EXC: escapeHtml(item.excerpt || ""),
    SEO: escapeHtml(item.seo_title || item.title),
    DESC: escapeHtml(item.seo_description || item.excerpt || ""),
    BODY: markdownToHtml(item.body || ""),
  };
  fs.writeFileSync(path.join(DIST, "blog", `${item.slug}.html`), template.replace(/@@([A-Z]+)@@/g, (all, key) => values[key] ?? all));
  rows += `<li><a href="${values.SLUG}.html"><h2>${values.TITLE}</h2><p class="meta">${values.CAT}</p></a></li>`;
}
if (rows) fs.writeFileSync(archive, fs.readFileSync(archive, "utf8").replace('<ul class="list">', () => `<ul class="list">${rows}`));

const slugs = fs.readdirSync(path.join(DIST, "blog")).filter((f) => f.endsWith(".html") && f !== "index.html").map((f) => f.slice(0, -5));
const urls = ["/", "/blog/", ...slugs.map((slug) => `/blog/${slug}`), "/privacy"];
fs.writeFileSync(path.join(DIST, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join("\n")}\n</urlset>\n`);
fs.writeFileSync(path.join(DIST, "robots.txt"), `User-agent: *\nDisallow: /admin/\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`dist pronta: ${slugs.length} articoli (${items.length} dal pannello).`);
