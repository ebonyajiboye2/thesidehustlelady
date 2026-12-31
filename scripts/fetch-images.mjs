// Copies every referenced image from the old site into public/, keeping the same paths. Failed downloads are listed in the log.
import fs from "node:fs";
import path from "node:path";
const text = ["content/posts", "content/pages"].flatMap(d => fs.readdirSync(d).map(f => fs.readFileSync(`${d}/${f}`, "utf8"))).join("\n");
const found = [...new Set(text.match(/\/wp-content\/uploads\/[^"'\s<>)\\?]+/g))];
let failed = 0;
for (const p of found) {
  const dest = path.join("public", decodeURI(p));
  if (fs.existsSync(dest)) continue;
  const res = await fetch("https://thesidehustlelady.com" + p).catch(() => null);
  if (!res?.ok || res.headers.get("content-type")?.startsWith("text/html")) { console.log("FAILED", res?.status ?? "no response", res?.headers.get("content-type") ?? "", p); failed++; continue; }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
}
console.log(`${found.length} referenced, ${failed} failed`);
