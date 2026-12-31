import fs from "node:fs";
const site = JSON.parse(fs.readFileSync("src/site.json"));
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const read = dir => fs.readdirSync(dir).filter(f => f.endsWith(".html")).map(f => {
  const [, meta, body] = fs.readFileSync(`${dir}/${f}`, "utf8").match(/^<!--meta\n([\s\S]*?)\n-->\n([\s\S]*)$/);
  return { ...JSON.parse(meta), body };
});
const posts = read("content/posts").sort((a, b) => b.date.localeCompare(a.date));
const pages = read("content/pages");
const catText = {
  sidehustles: "Side hustle ideas for women that fit your schedule, from weekend work to online jobs you can start with no money.",
  budgeting: "Simple budgeting guides for beginners, including cash stuffing, budgeting apps and budgeting on a low income.",
  financialliteracy: "Easy guides to help you understand your money and improve your credit.",
  moneyhacks: "Everyday ways to save money, from grocery hacks to frugal living tips that really work.",
};
const cats = [["sidehustles", "Side Hustles"], ["budgeting", "Budgeting"], ["financialliteracy", "Financial Literacy"], ["moneyhacks", "Money Hacks"]];
const form = site.signupEmbed || `<p class="note">Email signup is being moved. Check back soon.</p>`;
const signup = `<section class="free band" id="free"><img class="cover" src="/images/ebook-cover.jpg" width="1020" height="1320" alt="Cover of the free ebook, 50 Side Hustles You Can Start This Weekend" loading="lazy"><div><p class="eyebrow">Did someone say free?</p><h2>50 side hustles you can start this weekend</h2><ul><li>A free ebook (worth $19)</li><li>Extra bonus tip found in Side Hustle #33</li><li>A mix of creative, remote and low-cost ideas</li></ul>${form}</div></section>`;
const contact = `<form class="contact" action="/api/contact" method="post"><label>Your name<input name="name" autocomplete="name" maxlength="100" required></label><label>Your email<input name="email" type="email" autocomplete="email" maxlength="254" required></label><label>Message<textarea name="message" rows="7" maxlength="5000" required></textarea></label><label class="trap" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label><button class="button">Send message</button><p class="status" role="status"></p></form>
<script>document.querySelector("form.contact").addEventListener("submit",async e=>{e.preventDefault();const f=e.target,b=f.querySelector("button"),s=f.querySelector(".status");b.disabled=true;s.textContent="Sending...";try{const r=await fetch(f.action,{method:"POST",body:new FormData(f)}),d=await r.json();s.textContent=d.message;if(d.ok)f.reset()}catch{s.textContent="Sorry, your message couldn't be sent. Please try again later."}b.disabled=false})</script>`;
const forms = h => h.replace(/<div data-form="(\d+)"><\/div>/g, (_, id) => id === "691" ? contact : signup);
const offer = `<aside class="offer" id="free"><p class="eyebrow">Free ebook</p><h2>50 side hustles you can start this weekend</h2><p>Tell me where to send it and I'll email you a copy.</p>${form}</aside>`;
// Puts the signup box before the heading nearest the middle of a post, never between two headings in a row.
const withOffer = h => {
  const near = tag => [...h.matchAll(tag)].map(m => m.index).filter(i => i > h.length * .25 && i < h.length * .75 && !/<\/h[1-6]>\s*$/.test(h.slice(0, i)));
  const h2 = near(/<h2[\s>]/g), at = h2.length ? h2 : near(/<h3[\s>]/g);
  if (!at.length) return h + offer;
  const i = at.reduce((a, b) => Math.abs(b - h.length / 2) < Math.abs(a - h.length / 2) ? b : a);
  return h.slice(0, i) + offer + h.slice(i);
};
const thumb = p => fs.existsSync(`public/images/cards/${p.slug}.jpg`) ? `/images/cards/${p.slug}.jpg` : p.image;
const urls = [];
function write(path, title, main, { description = "", image = "" } = {}) {
  const headerNav = `<a href="/">Home</a><div class="menu"><a href="/blog/">Blog</a><button type="button" aria-expanded="false" aria-controls="blog-menu" aria-label="Show blog categories"></button><div id="blog-menu">${cats.map(([s, n]) => `<a href="/category/${s}/">${n}</a>`).join("")}</div></div><a href="/about/">About</a><a href="/contact/">Contact</a>`;
  fs.mkdirSync(`dist${path}`, { recursive: true });
  fs.writeFileSync(`dist${path}index.html`, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${site.url}${path}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${site.url}${path}"><meta property="og:site_name" content="${site.name}"><meta property="og:image" content="${site.url}${image || "/images/share.jpg"}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/favicon.png" type="image/png" sizes="192x192"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="stylesheet" href="/style.css"></head><body>
<header><div class="wrap"><a class="logo" href="/">The Side Hustle <em>Lady</em></a><nav>${headerNav}</nav></div></header>
<script>{const m=document.querySelector(".menu"),b=m.querySelector("button"),set=o=>{m.classList.toggle("open",o);b.setAttribute("aria-expanded",o)};b.onclick=()=>set(!m.classList.contains("open"));document.addEventListener("click",e=>m.contains(e.target)||set(false));m.addEventListener("keydown",e=>{if(e.key==="Escape"){set(false);b.focus()}});m.addEventListener("focusout",e=>m.contains(e.relatedTarget)||set(false))}</script><main>${main}</main>
<footer class="site"><div class="cols"><div class="about"><a class="logo" href="/">The Side Hustle <em>Lady</em></a><p>Real side hustles and money tips for women building something better.</p><a class="pin" href="${site.pinterest}">Follow me on Pinterest</a></div>
<nav aria-labelledby="f1"><h2 id="f1">Explore</h2><a href="/">Home</a><a href="/blog/">Blog</a><a href="/about/">About</a><a href="/contact/">Contact</a></nav>
<nav aria-labelledby="f2"><h2 id="f2">Topics</h2>${cats.map(([s, n]) => `<a href="/category/${s}/">${n}</a>`).join("")}</nav>
<div class="freebie"><h2>Free ebook</h2><p>50 side hustles you can start this weekend.</p><a class="button" href="/#free">Get the ebook</a></div></div>
<div class="fine"><p>I'm not a certified financial advisor. Everything I share comes from my own experience and research.</p><p><a href="/privacy-policy/">Privacy Policy</a> &nbsp; &copy; ${new Date().getFullYear()} The Side Hustle Lady</p></div></footer></body></html>`);
  urls.push(path);
}
const cards = list => `<div class="grid">${list.map(p => `<a class="card" href="/${p.slug}/">${p.image ? `<img src="${thumb(p)}" alt="${esc(p.imageAlt)}" loading="lazy">` : ""}<span class="tag">${esc(p.categories[0]?.name || "")}</span><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p></a>`).join("")}</div>`;
const day = d => new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
const byline = p => `<p class="byline">By <a href="/about/">Ebony</a> &middot; ${p.updated ? `Updated <time datetime="${p.updated}">${day(p.updated)}</time>` : `<time datetime="${p.date}">${day(p.date)}</time>`}</p>`;
const related = p => {
  const list = (p.related || []).map(s => posts.find(x => x.slug === s)).filter(Boolean);
  return list.length ? `<section class="related"><h2>Keep reading</h2>${cards(list)}</section>` : "";
};
fs.rmSync("dist", { recursive: true, force: true });
fs.cpSync("public", "dist", { recursive: true });
for (const p of posts) write(`/${p.slug}/`, p.seoTitle && !p.seoTitle.includes("%%") ? p.seoTitle : p.title,
  `<article><h1>${esc(p.title)}</h1>${byline(p)}${p.image ? `<img src="${p.image}" alt="${esc(p.imageAlt)}">` : ""}${withOffer(forms(p.body))}</article>${related(p)}<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description: p.description, image: p.image ? site.url + p.image : undefined, datePublished: p.date, dateModified: p.updated || p.date, mainEntityOfPage: `${site.url}/${p.slug}/`, author: { "@type": "Person", name: "Ebony", url: `${site.url}/about/` }, publisher: { "@type": "Organization", name: site.name, url: site.url } }).replace(/</g, "\\u003c")}</script>`, p);
for (const p of pages.filter(p => !["home", "blog"].includes(p.slug)))
  write(`/${p.slug}/`, `${p.title} - ${site.name}`, p.slug === "about" ? forms(p.body) : `<article><h1>${esc(p.title)}</h1>${forms(p.body.replace(/<h1[\s\S]*?<\/h1>/g, ""))}</article>`, p);
write("/", site.name, fs.readFileSync("src/home.html", "utf8").replace("{{signup}}", () => signup).replace("{{posts}}", () => cards(posts.slice(0, 6))),
  { description: pages.find(p => p.slug === "home")?.description });
write("/blog/", `Blog - ${site.name}`, `<h1>Blog</h1><input id="q" type="search" placeholder="Search posts" aria-label="Search posts">${cards(posts)}
<script>q.oninput=()=>document.querySelectorAll(".card").forEach(c=>c.hidden=!c.textContent.toLowerCase().includes(q.value.toLowerCase()))</script>`, { description: "Practical posts on side hustles, budgeting, credit and saving money, written for women who want more from their money." });
for (const [slug, name] of cats) write(`/category/${slug}/`, `${name} - ${site.name}`, `<h1>${name}</h1>${cards(posts.filter(p => p.categories.some(c => c.slug === slug)))}`, { description: catText[slug] });
fs.writeFileSync("dist/sitemap.xml", `<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u => `<url><loc>${site.url}${u}</loc></url>`).join("")}</urlset>`);
fs.writeFileSync("dist/robots.txt", `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);
fs.writeFileSync("dist/404.html", `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/style.css"><main><h1>Page not found</h1><p><a href="/">Go to the home page</a></p></main>`);
console.log(`Built ${urls.length} pages`);
