#!/usr/bin/env python3
"""UX writing check (docs/UX_WRITING.md, owner 4 Dec 2026). Reads the built pages in out/ and lists copy that breaks
the rules a script can check. Usage: python3 scripts/ux-copy.py [page paths...] [--all] [--json]
Without paths it checks every page except articles and glossary bodies (pass --all to include them).
Client voice is skipped: blockquotes, reviews, pains written as the client ("We raised..."), FAQ questions."""
import json, re, sys
from pathlib import Path
from bs4 import BeautifulSoup

OUT = Path(__file__).resolve().parent.parent / "out"
args = [a for a in sys.argv[1:] if not a.startswith("--")]
ALL, AS_JSON = "--all" in sys.argv, "--json" in sys.argv

HYPE = r"revolutionary|game[- ]chang\w*|world[- ]class|cutting[- ]edge|next[- ]level|best[- ]in[- ]class|state[- ]of[- ]the[- ]art|unparalleled|supercharg\w*|skyrocket\w*"
CORP = r"leverag\w*|utiliz\w*|empower\w*|elevat\w*|unlock(?!ed)(?! for \$)(?! the full)(?! \d)|synerg\w*|streamlin\w*|robust|seamless\w*|facilitat\w*|commence\w*|holistic"
FILLER = r"\b(simply|just|really|very|actually|basically|truly)\b"
THROAT = r"in today's (world|market|landscape)|when it comes to|it's important to note|it is important to note|at the end of the day|needless to say"
VAGUE_BTN = {"submit", "click here", "learn more", "read more", "go", "ok", "here", "more", "click", "continue reading"}
EASY = r"\b(simple|simply|easy|easily|obvious|obviously)\b"
SMALL = {"a", "an", "and", "as", "at", "but", "by", "for", "in", "of", "on", "or", "the", "to", "vs", "with", "from", "your", "my", "is"}
PROPER = re.compile(r"^(UI|UX|UI/UX|AI|SEO|SaaS|B2B|YC|HIPAA|PCI|KYC|iOS|Android|Figma|Next\.js|Webflow|Framer|Cursor|Lovable|v0|Claude|Google|Meta|LinkedIn|X|Stripe|Apple|EAA|WCAG|CRO|MVP|DESIGN\.md|Sam|Sam's|Vllaco|Slop|Score|Prizren|Tirana|Kosovo|Albania|Y|Combinator|Loom|React|Shopify|GPT|ChatGPT|Perplexity|Product|Hunt|US|USD|FAQ|TL;DR|I|I'm|I've|I'll|I'd|Kestrel|Orra|Veyra|Aruma|Lenz|Mining|Greenside)$")

def pages():
    if args:
        for a in args:
            p = OUT / a.strip("/") / "index.html" if a.strip("/") else OUT / "index.html"
            if p.exists(): yield "/" + a.strip("/") + ("/" if a.strip("/") else ""), p
        return
    for p in sorted(OUT.rglob("index.html")):
        rel = "/" + str(p.parent.relative_to(OUT)).replace(".", "") + "/"
        rel = rel.replace("//", "/")
        if any(rel.startswith(x) for x in ("/admin", "/lab", "/testimonials-preview", "/_newsletter")): continue
        yield rel, p

def client_voice(el):
    if el.get("aria-hidden") == "true": return True
    for a in el.parents:
        if a.name == "summary" or a.get("aria-hidden") == "true": return True
        if a.name in ("blockquote", "q", "figure") or (a.get("class") and any(c in " ".join(a.get("class")) for c in ("tm-", "rv-", "fap-q", "pain", "sv-pain", "rw-", "review", "ask-", "dsp-", "fx-tip", "ft2-", "hx", "dp", "bp", "mock", "wa-", "hw-"))):
            return True
    return False

found = []
def flag(rule, page, text, sev="flag"):
    found.append({"rule": rule, "page": page, "text": text[:160], "sev": sev})

def title_case(t):
    w = [x for x in re.findall(r"[A-Za-z][\w'./-]*", t)]
    if len(w) < 3: return False
    cand = [x for x in w[1:] if x.lower() not in SMALL and not PROPER.match(x)]
    caps = [x for x in cand if x[0].isupper()]
    return len(cand) >= 2 and len(caps) / len(cand) > 0.6

for page, path in pages():
    article = page.startswith(("/writing/", "/glossary/")) and page not in ("/writing/", "/glossary/")
    if article and not ALL: body_scope = False
    else: body_scope = True
    soup = BeautifulSoup(path.read_text(encoding="utf8"), "html.parser")
    for s in soup(["script", "style", "noscript", "svg"]): s.decompose()
    t = soup.title.string.strip() if soup.title and soup.title.string else ""
    if len(t) > 72: flag("98 page title over 70 characters", page, t)
    md = soup.find("meta", attrs={"name": "description"})
    if md:
        d = md.get("content", "")
        if len(d) > 165 or len(d) < 90: flag("97 meta description outside 90 to 165 characters", page, f"({len(d)}) {d}")
    h1s = soup.find_all("h1")
    if len(h1s) != 1: flag("55 one H1 per page", page, f"{len(h1s)} H1s")
    main = soup.find("main") or soup
    for h in main.find_all(["h1", "h2", "h3"]):
        if client_voice(h) or h.find_parent(["footer"]) : continue
        tx = " ".join(h.get_text(" ", strip=True).split())
        if not tx: continue
        if title_case(tx): flag("52 heading in sentence case", page, tx)
        if tx.endswith(".") and not tx.endswith("..."): flag("53 no full stop on a heading", page, tx)
        if h.name == "h1" and len(tx) > 60 and not article: flag("54 H1 over 60 characters", page, tx)
        if re.search(r"^welcome to", tx, re.I): flag("28 no Welcome to", page, tx)
        if re.search(FILLER, tx, re.I): flag("6 filler word in a title", page, tx)
    for b in main.find_all(["a", "button"]):
        if client_voice(b): continue
        tx = " ".join(b.get_text(" ", strip=True).split()).strip(" →↗")
        if tx.lower() in VAGUE_BTN: flag("36 button or link names what happens", page, tx, "fail")
        if re.search(r"\bclick here\b|\bhere\b$", tx, re.I) and len(tx) < 30 and not tx.endswith("You are here"): flag("42 link text says where it goes", page, tx)
        cls = " ".join(b.get("class") or [])
        if ("btn" in cls) and title_case(tx): flag("38 button in sentence case", page, tx)
        if ("btn" in cls) and re.search(FILLER, tx, re.I): flag("6 filler word in a button", page, tx)
    if not body_scope: continue
    for el in main.find_all(["p", "li", "dd", "figcaption", "label", "h1", "h2", "h3", "a", "button", "span"]):
        if el.find(["p", "li", "div"]) or client_voice(el): continue
        if el.name == "span" and el.find_parent(["p", "li", "h1", "h2", "h3", "a", "button"]): continue
        tx = " ".join(el.get_text(" ", strip=True).split())
        if len(tx) < 3 or re.search(r"(\d ){8,}", tx): continue  # rolling digit strips
        if "—" in tx: flag("CLAUDE.md no em dash", page, tx, "fail")
        if "!" in tx and not re.search(r"!=|!\w", tx): flag("4 no exclamation marks", page, tx)
        if re.search(rf"\b({HYPE})\b", tx, re.I): flag("5 hype word", page, tx, "fail")
        if re.search(rf"\b({CORP})\b", tx, re.I): flag("7 corporate verb", page, tx)
        if re.search(THROAT, tx, re.I): flag("27 throat-clearing opener", page, tx)
        if re.search(r"\betc\b\.?|\band more\b", tx, re.I): flag("24 no etc. or and more", page, tx)
        if re.search(EASY, tx, re.I): flag("73 avoid simple, easy, obvious", page, tx)
        if re.search(r"\b(we|our|us|we're|we've|ours)\b", tx, re.I) and not re.search(r"\bUS\b", tx): flag("1 Sam speaks as I", page, tx)
        if el.name in ("p", "li", "dd"):
            words = len(tx.split())
            if words > 60 and not article: flag("70 paragraph over 60 words", page, f"({words}) {tx}")
            for snt in re.split(r"(?<=[.?!])\s+", tx):
                n = len(snt.split())
                if n > 35: flag("12 sentence over 35 words", page, f"({n}) {snt}", "fail")
                elif n > 25 and not article: flag("12 sentence over 25 words", page, f"({n}) {snt}")

# de-duplicate the same text on many pages (shared components)
seen, uniq = {}, []
for f in found:
    k = (f["rule"], f["text"])
    if k in seen: seen[k]["pages"] += 1; continue
    f["pages"] = 1; seen[k] = f; uniq.append(f)
if AS_JSON: print(json.dumps(uniq, indent=1)); sys.exit(0)
from collections import Counter
c = Counter(f["rule"] for f in uniq)
for rule, n in sorted(c.items(), key=lambda x: -x[1]):
    print(f"\n## {rule}: {n}")
    for f in [x for x in uniq if x["rule"] == rule][:12]:
        print(f"  {f['page']}{' (+%d pages)' % (f['pages']-1) if f['pages']>1 else ''}: {f['text']}")
fails = sum(1 for f in uniq if f["sev"] == "fail")
print(f"\n{len(uniq)} copy flags, {fails} failures")
sys.exit(1 if fails else 0)
