import fs from "node:fs";import path from "node:path";
const root=process.argv[2];const files=fs.readdirSync(root,{recursive:true}).filter(f=>f.endsWith(".html"));const bad={};
for(const f of files){const h=fs.readFileSync(path.join(root,f),"utf8");for(const m of h.matchAll(/(?:href|src)="([^"]+)"/g)){let u=m[1].replace(/^https?:\/\/(www\.)?thesidehustlelady\.com/,"");if(!u.startsWith("/"))continue;u=decodeURI(u.split(/[?#]/)[0]);const t=path.join(root,u.endsWith("/")?u+"index.html":u);if(!fs.existsSync(t)&&!fs.existsSync(t+"/index.html"))(bad[m[1]]??=[]).push(f)}}
console.log("broken internal links:",JSON.stringify(bad,null,1));
