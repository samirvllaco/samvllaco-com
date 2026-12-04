"use client";
import { useEffect, useRef } from "react";
import { loadGsap } from "../lib/gsapLoad";

// The Ask Sam's AI glow as live light (owner, 4 Dec 2026: "the gradient should have a creative ripple effect made with
// GSAP or any three.js component, whatever makes it most realistic"). One small WebGL fragment shader: a sunrise of
// flowing light (domain-warped noise) rising from the panel foot, rings rippling out from the send point, a white
// core; brand blue, ice and rose read from the CSS tokens. GSAP eases its strength in when the AI starts thinking
// and lifts it away when the answer lands; each start sends a fresh ripple. Draws only while visible; reduced motion
// and no WebGL keep the CSS lights. The canvas runs past the panel edges so the light blooms out.
const VS = "attribute vec2 p;varying vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
const FS = `precision mediump float;varying vec2 uv;uniform float t,k,lift,age,asp;uniform vec3 c1,c2,c3;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
  vec2 p=vec2(uv.x*asp,uv.y);
  vec2 q=vec2(fbm(p*1.4+vec2(0.,-t*.12)),fbm(p*1.4+vec2(5.2,1.3)-t*.09));
  float w=fbm(p*1.8+q*1.6+vec2(t*.05,-t*.18));
  float y=uv.y-lift;
  float rise=exp(-max(y,0.)*3.2)*smoothstep(-.15,.08,y+.1);
  vec2 src=vec2(.5*asp,-.06);float r=distance(p,src);
  float ring=sin(r*22.-t*3.2)*.5+.5;ring=pow(ring,6.)*exp(-r*2.2);
  float burst=smoothstep(.0,.02,age)*exp(-age*.9);float wave=exp(-pow((r-age*.55)*9.,2.))*burst;
  float core=exp(-r*5.5);
  vec3 col=mix(c1,c2,smoothstep(.25,.85,w));
  col=mix(col,c3,smoothstep(.45,.9,fbm(p*1.1+vec2(t*.07,0.)))*.55*(1.-uv.y));
  col+=vec3(1.)*(core*.55+wave*.5+ring*.25);
  float a=clamp(rise*(.55+.65*w)+ring*.35*rise+wave*.6+core*.5,0.,1.);
  vec2 e=min(uv,1.-uv);a*=smoothstep(0.,.12,e.x)*smoothstep(0.,.10,1.-uv.y);
  a*=k;gl_FragColor=vec4(col*a,a);
}`;

const rgb = (v) => {
  const m = String(v).trim().match(/^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})/i);
  return m ? [1, 2, 3].map((i) => parseInt(m[i], 16) / 255) : [0.4, 0.6, 1];
};

export default function RippleGlow({ state }) {
  const cv = useRef(null);
  const api = useRef(null);
  useEffect(() => {
    const c = cv.current;
    if (!c || matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const gl = c.getContext("webgl", { premultipliedAlpha: true, antialias: false, alpha: true });
    if (!gl) return undefined;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return undefined;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const U = Object.fromEntries(["t", "k", "lift", "age", "asp", "c1", "c2", "c3"].map((x) => [x, gl.getUniformLocation(pr, x)]));
    const css = getComputedStyle(document.documentElement);
    gl.uniform3fv(U.c1, rgb(css.getPropertyValue("--blue-500")));
    gl.uniform3fv(U.c2, rgb(css.getPropertyValue("--blue-300")));
    gl.uniform3fv(U.c3, rgb(css.getPropertyValue("--rose-400")));
    const s = { k: 0, lift: -0.3, born: performance.now() };
    let raf = 0, w = 1, h = 1;
    const size = () => {
      const r = c.getBoundingClientRect(), d = Math.min(1.5, devicePixelRatio || 1);
      w = Math.max(1, Math.round(r.width * d)); h = Math.max(1, Math.round(r.height * d));
      c.width = w; c.height = h; gl.viewport(0, 0, w, h);
    };
    const ro = new ResizeObserver(size); ro.observe(c); size();
    const t0 = performance.now();
    const frame = (now) => {
      raf = 0;
      gl.uniform1f(U.t, (now - t0) / 1000); gl.uniform1f(U.k, s.k); gl.uniform1f(U.lift, s.lift);
      gl.uniform1f(U.age, (now - s.born) / 1000); gl.uniform1f(U.asp, w / h);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (s.k > 0.001 && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const go = () => { if (!raf) raf = requestAnimationFrame(frame); };
    let g = null;
    loadGsap().then((x) => { g = x; if (api.current && api.current.pending) api.current.set(api.current.pending); });
    api.current = {
      set(st) {
        if (!g) { this.pending = st; return; }
        g.killTweensOf(s);
        if (st === "in") { s.born = performance.now(); go(); g.fromTo(s, { lift: -0.3 }, { lift: 0, k: 1, duration: 1.1, ease: "power3.out", onUpdate: go }); }
        else if (st === "out") { g.to(s, { lift: 0.45, k: 0, duration: 0.8, ease: "power2.in", onUpdate: go }); }
      },
    };
    c.dataset.on = "1"; // React rewrites the parent class on every state change, so the flag lives on the canvas
    return () => { cancelAnimationFrame(raf); ro.disconnect(); api.current = null; delete c.dataset.on; };
  }, []);
  useEffect(() => {
    if (!api.current) return;
    if (state === " is-in") api.current.set("in");
    else if (state === " is-out") api.current.set("out");
  }, [state]);
  return <canvas ref={cv} className="ask-gl" aria-hidden="true" />;
}
