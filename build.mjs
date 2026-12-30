import fs from "node:fs";
const site = JSON.parse(fs.readFileSync("src/site.json"));
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const read = dir => fs.readdirSync(dir).filter(f => f.endsWith(".html")).map(f => {
  const [, meta, body] = fs.readFileSync(`${dir}/${f}`, "utf8").match(/^<!--meta\n([\s\S]*?)\n-->\n([\s\S]*)$/);
  return { ...JSON.parse(meta), body };
});
const posts = read("content/posts").sort((a, b) => b.date.localeCompare(a.date));
const pages = read("content/pages");
const cats = [["sidehustles", "Side Hustles"], ["budgeting", "Budgeting"], ["financialliteracy", "Financial Literacy"], ["moneyhacks", "Money Hacks"]];
const signup = site.signupEmbed || `<p class="note">Email signup is being moved. Check back soon.</p>`;
const contact = site.contactEmail ? `<p><a class="button" href="mailto:${esc(site.contactEmail)}">Email me</a></p>` : `<p class="note">The contact form is being moved. Check back soon.</p>`;
const forms = h => h.replace(/<div data-form="(\d+)"><\/div>/g, (_, id) => id === "691" ? contact : signup);
const urls = [];
function write(path, title, main, { description = "", image = "" } = {}) {
  const nav = `<a href="/">Home</a><a href="/blog/">Blog</a>${cats.map(([s, n]) => `<a href="/category/${s}/">${n}</a>`).join("")}<a href="/about/">About</a><a href="/contact/">Contact</a>`;
  fs.mkdirSync(`dist${path}`, { recursive: true });
  fs.writeFileSync(`dist${path}index.html`, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${site.url}${path}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">${image ? `<meta property="og:image" content="${site.url}${image}">` : ""}
<link rel="stylesheet" href="/style.css"></head><body>
<header><a class="logo" href="/">${site.name}</a><nav>${nav}</nav></header><main>${main}</main>
<footer><nav>${nav}<a href="${site.pinterest}">Pinterest</a></nav><p>&copy; ${new Date().getFullYear()} TheSideHustleLady.com</p></footer></body></html>`);
  urls.push(path);
}
const cards = list => `<div class="grid">${list.map(p => `<a class="card" href="/${p.slug}/">${p.image ? `<img src="${p.image}" alt="${esc(p.imageAlt)}" loading="lazy">` : ""}<h3>${esc(p.title)}</h3><p>${esc(p.description)}</p></a>`).join("")}</div>`;
fs.rmSync("dist", { recursive: true, force: true });
fs.cpSync("public", "dist", { recursive: true });
for (const p of posts) write(`/${p.slug}/`, p.seoTitle && !p.seoTitle.includes("%%") ? p.seoTitle : `${p.title} - ${site.name}`,
  `<article><h1>${esc(p.title)}</h1>${p.image ? `<img src="${p.image}" alt="${esc(p.imageAlt)}">` : ""}${forms(p.body)}</article>`, p);
for (const p of pages.filter(p => !["home", "blog"].includes(p.slug)))
  write(`/${p.slug}/`, `${p.title} - ${site.name}`, `<article>${forms(p.body)}</article>`, p);
write("/", site.name, fs.readFileSync("src/home.html", "utf8").replace("{{signup}}", signup) + `<h2>Latest posts</h2>${cards(posts.slice(0, 6))}`,
  { description: pages.find(p => p.slug === "home")?.description });
write("/blog/", `Blog - ${site.name}`, `<h1>Blog</h1><input id="q" type="search" placeholder="Search posts" aria-label="Search posts">${cards(posts)}
<script>q.oninput=()=>document.querySelectorAll(".card").forEach(c=>c.hidden=!c.textContent.toLowerCase().includes(q.value.toLowerCase()))</script>`);
for (const [slug, name] of cats) write(`/category/${slug}/`, `${name} - ${site.name}`, `<h1>${name}</h1>${cards(posts.filter(p => p.categories.some(c => c.slug === slug)))}`);
fs.writeFileSync("dist/sitemap.xml", `<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u => `<url><loc>${site.url}${u}</loc></url>`).join("")}</urlset>`);
fs.writeFileSync("dist/robots.txt", `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);
fs.writeFileSync("dist/404.html", `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/style.css"><main><h1>Page not found</h1><p><a href="/">Go to the home page</a></p></main>`);
console.log(`Built ${urls.length} pages`);
