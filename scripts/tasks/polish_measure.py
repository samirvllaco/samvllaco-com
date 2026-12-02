#!/usr/bin/env python3
"""Measure a web page against the /polish rules and print only the problems.
  python3 scripts/tasks/polish_measure.py URL [URL ...] [--widths 1440,820,390]
Checks at each width: padding and gap off the 4pt grid, nested corners that are not concentric,
touch targets under 44 on phone widths, and how many font weights are in use."""
import json, sys
from playwright.sync_api import sync_playwright
JS = r"""() => {
const vis=e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>2&&r.height>2&&s.visibility!=='hidden'&&s.display!=='none'&&r.bottom>0?[r,s]:null};
const name=e=>(e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+'.'+String(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className||'').trim().split(/\s+/).slice(0,2).join('.')).replace(/\.$/,'');
const off=v=>v>0.01&&Math.abs(v-Math.round(v/4)*4)>0.05;const px=v=>parseFloat(v)||0;
const grid={},corners=[],targets={},weights={};const phone=innerWidth<=480;
for(const e of document.querySelectorAll('body *')){const m=vis(e);if(!m)continue;const[r,s]=m;if(/^(script|style|svg|path|br|option)$/i.test(e.tagName)||e.closest('svg'))continue;
 if(s.display!=='inline'){const vals={pt:px(s.paddingTop),pr:px(s.paddingRight),pb:px(s.paddingBottom),pl:px(s.paddingLeft)};if(/flex|grid/.test(s.display)){vals.rowGap=px(s.rowGap);vals.colGap=px(s.columnGap);}
  for(const[k,v]of Object.entries(vals))if(off(v)){const key=name(e)+' '+k+' '+(+v.toFixed(2));grid[key]=(grid[key]||0)+1;}
  const R=px(s.borderTopLeftRadius);if(R>0&&R<Math.min(r.width,r.height)/2){const g=Math.min(px(s.paddingTop)+px(s.borderTopWidth),px(s.paddingLeft)+px(s.borderLeftWidth),px(s.paddingRight)+px(s.borderRightWidth),px(s.paddingBottom)+px(s.borderBottomWidth));
   if(g>0&&g<R)for(const c of e.children){const n=vis(c);if(!n)continue;const[cr,cs]=n;const q=px(cs.borderTopLeftRadius);if(q<=0||q>=Math.min(cr.width,cr.height)/2)continue;const flush=(Math.abs(cr.left-r.left-g)<1.5?1:0)+(Math.abs(cr.top-r.top-g)<1.5?1:0)+(Math.abs(r.right-cr.right-g)<1.5?1:0)+(Math.abs(r.bottom-cr.bottom-g)<1.5?1:0);const want=Math.max(R-g,R/2);if(flush>=2&&Math.abs(q-want)>1&&corners.length<40)corners.push(name(e)+' > '+name(c)+': outer '+R+' gap '+(+g.toFixed(1))+' inner '+q+' want '+(+want.toFixed(1)));}}}
 if(phone&&/^(a|button|input|select|textarea)$/i.test(e.tagName)||phone&&e.getAttribute('role')==='button'){if(s.display!=='inline'&&e.type!=='hidden'&&r.height<43.5){const key=name(e)+' '+Math.round(r.height)+'px';targets[key]=(targets[key]||0)+1;}}
 if([...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))weights[s.fontWeight]=(weights[s.fontWeight]||0)+1;}
const top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,40).map(([k,n])=>n>1?k+' x'+n:k);
return {grid:top(grid),corners,targets:top(targets),weights};}"""
def main():
    a = sys.argv[1:]; widths = [1440, 820, 390]
    if "--widths" in a:
        i = a.index("--widths"); widths = [int(x) for x in a[i + 1].split(",")]; del a[i:i + 2]
    if not a: sys.exit(__doc__)
    bad = 0
    with sync_playwright() as p:
        b = p.chromium.launch()
        for url in a:
            for w in widths:
                pg = b.new_page(viewport={"width": w, "height": 900})
                try:
                    pg.goto(url, wait_until="load", timeout=45000); pg.wait_for_timeout(600)
                    r = pg.evaluate(JS)
                except Exception as e:
                    print(f"{url} @{w}: could not load ({str(e)[:80]})"); bad += 1; pg.close(); continue
                pg.close()
                n = len(r["grid"]) + len(r["corners"]) + len(r["targets"]); bad += n
                wts = ", ".join(f"{k} x{v}" for k, v in sorted(r["weights"].items()))
                print(f"{url} @{w}: {n} problem(s); font weights: {wts}" + ("  (more than 2)" if len(r["weights"]) > 2 else ""))
                for k in ("grid", "corners", "targets"):
                    for line in r[k]: print(f"  {k}: {line}")
        b.close()
    sys.exit(1 if bad else 0)
if __name__ == "__main__": main()
