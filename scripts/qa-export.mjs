// Check the actual static export, not just selected source files.
// parse5 handles HTML entities, attributes, and fragment identifiers accurately.
import fs from "node:fs";
import path from "node:path";
import { parse } from "parse5";
const root = path.resolve("out"), output = path.resolve("artifacts/technical");
const base = "https://samvllaco.com";
const files = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, {withFileTypes:true})) {
    const full = path.join(dir,entry.name);
    if(entry.isDirectory()) walk(full); else files.push("/"+path.relative(root,full).split(path.sep).join("/"));
  }
}
walk(root);
const existing = new Set(files), pages = new Map(), references = [], findings = [], external = new Set();
const redirects = new Map((fs.existsSync(path.join(root,"_redirects")) ? fs.readFileSync(path.join(root,"_redirects"),"utf8") : "").split(/\r?\n/).filter(l=>l.trim()&&!l.trim().startsWith("#")).map(l=>l.trim().split(/\s+/)).filter(r=>r.length>=2&&!r[0].includes("*")).map(([a,b])=>[a,b]));
const routeFor = p => p.endsWith("/index.html") ? p.slice(0,-10) : p;
for (const file of files.filter(f=>f.endsWith(".html"))) {
  const route=routeFor(file), ids=new Set(), doc=parse(fs.readFileSync(path.join(root,file),"utf8"));
  pages.set(route,ids);
  function scan(node) {
    const a=Object.fromEntries((node.attrs||[]).map(x=>[x.name,x.value]));
    if(a.id) ids.add(a.id);
    if(node.tagName==="a" && a.name) ids.add(a.name);
    const take=(attr,kind)=>{if(a[attr])references.push({route,url:a[attr],kind});};
    if (node.tagName==="a"||node.tagName==="area") take("href","link");
    if (["img","script","video","audio","source","track","iframe","embed"].includes(node.tagName)) take("src","asset");
    if (node.tagName==="video") take("poster","asset");
    if(node.tagName==="link" && /(?:stylesheet|icon|preload|manifest|canonical)/.test(a.rel||"")) take("href",a.rel==="canonical"?"link":"asset");
    if(["image","use"].includes(node.tagName)) take("href","asset");
    if(a.srcset&&!a.srcset.startsWith("data:")) for(const s of a.srcset.split(",")) { const url=s.trim().split(/\s+/)[0]; if(url) references.push({route,url,kind:"asset"}); }
    for(const child of node.childNodes||[]) scan(child);
  }
  scan(doc);
}
const seen=new Set();
function check({route,url,kind}){
  if(!url||/^(?:data:|blob:|mailto:|tel:|sms:|javascript:)/i.test(url))return;
  let u;try{u=new URL(url,base+route);}catch{findings.push({route,url,kind,issue:"invalid URL"});return;}
  if(u.origin!==base){if(/^https?:$/.test(u.protocol))external.add(u.href);return;}
  let p;try{p=decodeURIComponent(u.pathname);}catch{findings.push({route,url,kind,issue:"invalid URL encoding"});return;}
  const key=[route,u.pathname,u.hash,kind].join("|");if(seen.has(key))return;seen.add(key);
  const target=redirects.get(p);
  if(target){const t=new URL(target,base);if(t.origin!==base){external.add(t.href);return;}p=decodeURIComponent(t.pathname);if(!u.hash)u.hash=t.hash;}
  // API endpoints and these server-rendered Cloudflare function routes do not
  // exist in a static export. Record them separately, never call a write endpoint.
  if(/^\/(?:api|building)(?:\/|$)/.test(p)||/^\/slop-score\/r\//.test(p))return;
  const canonical=pages.has(p)?p:pages.has(p+"/")?p+"/":null;
  const present=existing.has(p)||existing.has(p+"/index.html")||existing.has(p+"index.html")||existing.has(p+".html")||!!canonical;
  if(!present){findings.push({route,url,kind,issue:"missing internal target"});return;}
  if(kind==="link"&&u.hash&&u.hash!=="#"&&canonical&&!u.hash.startsWith("#:~:text=")){
    let id;try{id=decodeURIComponent(u.hash.slice(1));}catch{return;}
    if(!pages.get(canonical).has(id)) findings.push({route,url,kind,issue:"fragment not present in exported HTML; may be client-rendered"});
  }
}
references.forEach(check);
const hard=findings.filter(f=>!f.issue.startsWith("fragment"));
fs.mkdirSync(output,{recursive:true});
const result={pages:pages.size,references:references.length,externalLinks:external.size,missingTargets:hard.length,fragmentWarnings:findings.length-hard.length,findings,external:[...external].sort()};
fs.writeFileSync(path.join(output,"links.json"),JSON.stringify(result,null,2));
console.log(JSON.stringify({...result,external:undefined,findings:findings.slice(0,100)},null,2));
if(hard.length)process.exitCode=1;
