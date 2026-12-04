"use client";
import { useEffect, useRef } from "react";
import { onLive, reduced, watch } from "../lib/motion";

// Silk behind the trial week offer (owner, 4 Dec 2026, his chrome silk image; moved from the hero the same night: "this
// bg animation should not be in hero but in the CTA about pricing"): drawn live, not a video, so the loop has
// no seam. Waves travel along the silk in one direction and the highlights glide; every value is a sine of
// t = time / 8 s, so the frame at 8 s is the frame at 0 s exactly (the same math as the approved preview loop).
// Wide screens only; it waits for the first interaction, runs only on screen, and stays away for reduced motion.
const VS = "attribute vec2 p;varying vec2 uv;void main(){uv=p*.5+.5;uv.y=1.-uv.y;gl_Position=vec4(p,0.,1.);}";
const FS = `precision highp float;varying vec2 uv;uniform sampler2D tex;uniform float t;
const vec2 R=vec2(1280.,731.2);const float TAU=6.2831853;
void main(){
  vec2 px=uv*R;vec2 f=normalize(vec2(1.,.45));vec2 n=vec2(-f.y,f.x);float s=dot(px,f);
  float a=7.*sin(TAU*t-TAU*s/520.)+3.*sin(2.*TAU*t-TAU*s/260.+1.3);
  vec3 c=texture2D(tex,(px+a*n)/R).rgb;
  float l=dot(texture2D(tex,uv,3.).rgb,vec3(.299,.587,.114));
  c*=1.+.14*sin(TAU*t-TAU*s/700.+.7)*clamp((l-.25)/.5,0.,1.);
  gl_FragColor=vec4(c,1.);
}`;

export default function SilkLoop({ className = "", min = 1100 }) {
  const box = useRef(null);
  useEffect(() => {
    const el = box.current, cv = el?.querySelector("canvas");
    if (!cv || reduced() || !matchMedia(`(min-width: ${min}px)`).matches) return;
    let gl, prog, uT, raf = 0, seen = false, ready = false, gone = false;
    const t0 = performance.now();
    const frame = (now) => {
      raf = 0;
      if (!seen || gone) return;
      gl.uniform1f(uT, (((now - t0) / 8000) % 1));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = requestAnimationFrame(frame);
    };
    const run = () => { if (ready && seen && !raf) raf = requestAnimationFrame(frame); };
    const start = () => {
      gl = cv.getContext("webgl", { alpha: false, antialias: false, premultipliedAlpha: false });
      if (!gl) return;
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
      prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "p");
      gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      uT = gl.getUniformLocation(prog, "t");
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (gone) return;
        // A power-of-two copy so WebGL 1 can build mipmaps (the soft light map reads a blurred level).
        const pot = document.createElement("canvas"); pot.width = 2048; pot.height = 1024;
        pot.getContext("2d").drawImage(img, 0, 0, 2048, 1024);
        const tx = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tx);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, pot);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
        const dpr = Math.min(1.5, window.devicePixelRatio || 1);
        cv.width = Math.round(cv.clientWidth * dpr); cv.height = Math.round(cv.clientHeight * dpr);
        gl.viewport(0, 0, cv.width, cv.height);
        ready = true;
        gl.uniform1f(uT, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
        el.classList.add("is-on");
        run();
      };
      img.src = "/media/silk.webp?v=1";
    };
    const offSeen = watch(el, (on) => { seen = on; run(); });
    const offLive = onLive(start);
    return () => { gone = true; offSeen(); offLive?.(); if (raf) cancelAnimationFrame(raf); };
  }, []);
  return <div className={`silk ${className}`.trim()} ref={box} aria-hidden="true"><canvas /></div>;
}
