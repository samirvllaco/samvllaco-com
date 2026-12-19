/*
 * Liquid metal on the Sam wordmark (owner, 18 Dec 2026, reference framer.com/m/LiquidMetal-7nNZ.js).
 *
 * The fragment shader is the `liquidMetalFragmentShader` from @paper-design/shaders v0.0.84, Apache-2.0,
 * copyright Paper Design. Full licence and the reason this source was used instead of the owner's reference
 * file are in scripts/liquidmetal/NOTICE.md. Keep that attribution with any build of this.
 *
 * Everything below the shader is ours: a small WebGL2 mount, and a texture built from live text rather than a
 * picture, so the mark always matches the display font at whatever size and pixel ratio it is drawn at.
 *
 * The shader wants one texture: R is a gradient that falls away from the shape's edge, G is the shape itself.
 * Paper Design make R with a Poisson solve; at wordmark sizes a two-pass chamfer distance transform gives the
 * same read for a fraction of the work, which matters because this has to be cheap enough to sit in a header.
 */

const VERT = `#version 300 es
precision mediump float;
in vec2 a_pos;
uniform vec2 u_resolution;
uniform float u_imageAspectRatio;
out vec2 v_imageUV;
out vec2 v_objectUV;
out vec2 v_responsiveUV;
out vec2 v_responsiveBoxGivenSize;
void main() {
  gl_Position = vec4(a_pos, 0., 1.);
  vec2 uv = a_pos * .5 + .5;
  // Contain the mark in the canvas, so a wide wordmark keeps its proportions at any canvas shape.
  float canvasAspect = u_resolution.x / max(u_resolution.y, 1.);
  vec2 scale = canvasAspect > u_imageAspectRatio
    ? vec2(canvasAspect / u_imageAspectRatio, 1.)
    : vec2(1., u_imageAspectRatio / canvasAspect);
  vec2 centred = (uv - .5) * scale;
  v_imageUV = centred + .5;
  v_imageUV.y = 1. - v_imageUV.y;
  v_objectUV = centred;
  v_responsiveUV = centred;
  v_responsiveBoxGivenSize = u_resolution;
}`;

// R = distance in from the edge, G = the shape. Both 0 to 255, premultiplied by nothing.
function textureFrom(draw, w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d", { willReadFrequently: true });
  draw(g, w, h);
  const src = g.getImageData(0, 0, w, h);
  const a = src.data;

  // Two-pass chamfer distance transform over the alpha channel. Outside the shape stays 0.
  const n = w * h;
  const dist = new Float32Array(n);
  const BIG = 1e9;
  for (let i = 0; i < n; i++) dist[i] = a[i * 4 + 3] > 127 ? BIG : 0;
  const D1 = 1, D2 = 1.41421356;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (dist[i] === 0) continue;
      let m = dist[i];
      if (x > 0) m = Math.min(m, dist[i - 1] + D1);
      if (y > 0) m = Math.min(m, dist[i - w] + D1);
      if (x > 0 && y > 0) m = Math.min(m, dist[i - w - 1] + D2);
      if (x < w - 1 && y > 0) m = Math.min(m, dist[i - w + 1] + D2);
      dist[i] = m;
    }
  }
  let max = 0;
  for (let y = h - 1; y >= 0; y--) {
    for (let x = w - 1; x >= 0; x--) {
      const i = y * w + x;
      if (dist[i] === 0) continue;
      let m = dist[i];
      if (x < w - 1) m = Math.min(m, dist[i + 1] + D1);
      if (y < h - 1) m = Math.min(m, dist[i + w] + D1);
      if (x < w - 1 && y < h - 1) m = Math.min(m, dist[i + w + 1] + D2);
      if (x > 0 && y < h - 1) m = Math.min(m, dist[i + w - 1] + D2);
      dist[i] = m;
      if (m > max) max = m;
    }
  }

  // The falloff is over a fixed band from the edge, not the whole shape: a thick letter should not read as a
  // flat slab in the middle, and a thin one should not read as all edge.
  const band = Math.max(6, Math.min(max, Math.round(Math.min(w, h) * 0.16)));
  const out = new Uint8ClampedArray(n * 4);
  for (let i = 0; i < n; i++) {
    const alpha = a[i * 4 + 3];
    const d = Math.min(dist[i] / band, 1);
    out[i * 4] = Math.round(d * 255);
    out[i * 4 + 1] = alpha;
    out[i * 4 + 2] = 0;
    out[i * 4 + 3] = 255;
  }
  return { data: new ImageData(out, w, h), aspect: w / h };
}

function compile(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error(log || "shader failed to compile");
  }
  return sh;
}

const rgba = (hex, alpha = 1) => {
  const h = hex.replace("#", "");
  const v = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  return [parseInt(v.slice(0, 2), 16) / 255, parseInt(v.slice(2, 4), 16) / 255, parseInt(v.slice(4, 6), 16) / 255, alpha];
};

/**
 * mount(canvas, { frag, draw, width, height, ...params }) -> { render(timeSeconds), resize(), destroy() }
 * `draw(ctx, w, h)` paints the mark in solid white on transparent; everything else is the shader's job.
 */
export function mount(canvas, opts) {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: false, antialias: false, powerPreference: "low-power" });
  if (!gl) return null;

  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, opts.frag));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || "link failed");
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "a_pos");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const u = (name) => gl.getUniformLocation(prog, name);
  const U = {
    image: u("u_image"), resolution: u("u_resolution"), time: u("u_time"), aspect: u("u_imageAspectRatio"),
    colorBack: u("u_colorBack"), colorTint: u("u_colorTint"), softness: u("u_softness"),
    repetition: u("u_repetition"), shiftRed: u("u_shiftRed"), shiftBlue: u("u_shiftBlue"),
    distortion: u("u_distortion"), contour: u("u_contour"), angle: u("u_angle"),
    shape: u("u_shape"), isImage: u("u_isImage"),
  };

  const tex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  let aspect = 1;
  function build() {
    const w = Math.max(2, canvas.width), h = Math.max(2, canvas.height);
    const t = textureFrom(opts.draw, w, h);
    aspect = t.aspect;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, t.data);
  }

  function setParams() {
    gl.uniform1i(U.image, 0);
    gl.uniform4fv(U.colorBack, rgba(opts.colorBack || "#000000", 0));
    gl.uniform4fv(U.colorTint, rgba(opts.colorTint || "#ffffff", 1));
    gl.uniform1f(U.softness, opts.softness ?? 0.3);
    gl.uniform1f(U.repetition, opts.repetition ?? 4);
    gl.uniform1f(U.shiftRed, opts.shiftRed ?? 0.3);
    gl.uniform1f(U.shiftBlue, opts.shiftBlue ?? -0.3);
    gl.uniform1f(U.distortion, opts.distortion ?? 0.12);
    gl.uniform1f(U.contour, opts.contour ?? 0.85);
    gl.uniform1f(U.angle, opts.angle ?? 0);
    gl.uniform1f(U.shape, 0);
    gl.uniform1i(U.isImage, 1);
  }

  function resize() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(2, Math.round(r.width * dpr)), h = Math.max(2, Math.round(r.height * dpr));
    if (canvas.width === w && canvas.height === h) return;
    canvas.width = w;
    canvas.height = h;
    build();
  }

  resize();
  setParams();

  return {
    // Rebuild the texture from the draw callback. resize() cannot do this: it returns early when the size has not
    // changed, and after a webfont finishes loading the size is the same but the glyphs are not.
    repaint() { build(); },
    render(seconds) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(U.resolution, canvas.width, canvas.height);
      gl.uniform1f(U.aspect, aspect);
      gl.uniform1f(U.time, seconds);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    resize,
    destroy() {
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

// Paint a host's own wordmark into the shader's texture. Shared so the React component and the intro boot script
// paint identically; the owner's mark is live text, never a picture, so it follows the display font at any size.
export function textDraw(host, text) {
  return (g, w, h) => {
    const t = host.querySelector(".lqm-t");
    const styled = t?.firstElementChild || t || host;
    const cs = getComputedStyle(styled);
    g.clearRect(0, 0, w, h);
    // Not a design colour: this canvas is the shader's mask, where only the alpha channel is read.
    g.fillStyle = "rgb(255 255 255)";

    const dpr = w / Math.max(host.getBoundingClientRect().width, 1);
    g.font = `${cs.fontWeight} ${parseFloat(cs.fontSize) * dpr}px ${cs.fontFamily}`;
    g.letterSpacing = cs.letterSpacing;

    // Place the text on its real baseline, so the square can sit on the same baseline the CSS uses.
    const m = g.measureText(text);
    const asc = m.fontBoundingBoxAscent, desc = m.fontBoundingBoxDescent;
    const lh = cs.lineHeight === "normal" ? asc + desc : parseFloat(cs.lineHeight) * dpr;
    const baseline = (lh - (asc + desc)) / 2 + asc + (h - lh) / 2;

    // Left-aligned at x=0: the box also holds the square, so centring the word would shift it right.
    g.textAlign = "left";
    g.textBaseline = "alphabetic";
    g.fillText(text, 0, baseline);

    // The square after the word goes into the same texture, so it takes the same metal as the letters. Every value
    // is read from the ::after rule, so the two stay in step if the CSS changes.
    const sq = styled !== host ? getComputedStyle(styled, "::after") : null;
    const sw = sq ? parseFloat(sq.width) * dpr : 0;
    if (sw > 0) {
      const sh = parseFloat(sq.height) * dpr;
      const gap = parseFloat(sq.marginInlineStart || sq.marginLeft || 0) * dpr;
      const r = Math.min(parseFloat(sq.borderTopLeftRadius) * dpr || 0, sw / 2, sh / 2);
      const rise = parseFloat(sq.verticalAlign) * dpr || 0;
      const x = m.width + gap, y = baseline - rise - sh;
      g.beginPath();
      if (g.roundRect) g.roundRect(x, y, sw, sh, r);
      else g.rect(x, y, sw, sh);
      g.fill();
    }
  };
}

// A filled pill as the mask, for the nav's New badge (owner, 19 Dec 2026, reference metal-fx MetalBadge). The metal
// is the badge's background and the word sits on top as ordinary DOM text, so it stays selectable, crisp at any zoom
// and readable to a screen reader. Only alpha is read here, as in textDraw, so the fill colour carries no meaning.
//
// Built on this engine rather than the metal-fx package: both run the same Paper Design liquidMetal shader, this one
// is already vendored at 8 kB gzipped against metal-fx's 40 kB, and the home page's own JS budget is near 10 kB
// (speed.md). A second engine in the header would also drift from the Sam mark beside it.
export function pillDraw(host, { ring = 0 } = {}) {
  return (g, w, h) => {
    g.clearRect(0, 0, w, h);
    // Not a design colour: this canvas is the shader's mask, where only the alpha channel is read.
    g.fillStyle = "rgb(255 255 255)";
    g.strokeStyle = "rgb(255 255 255)";
    // Inset by a hair so the shader's own edge softening has somewhere to land instead of being clipped flat.
    const dpr = w / Math.max(host.getBoundingClientRect().width, 1);
    const line = ring * dpr;
    const pad = Math.min(1 * dpr, h / 8) + line / 2;
    const x = pad, y = pad, bw = Math.max(w - pad * 2, 1), bh = Math.max(h - pad * 2, 1);
    const r = bh / 2;
    g.beginPath();
    if (g.roundRect) g.roundRect(x, y, bw, bh, r);
    else {
      // Safari below 16 has no roundRect: trace the pill by hand rather than ship a square badge.
      g.moveTo(x + r, y);
      g.lineTo(x + bw - r, y);
      g.arcTo(x + bw, y, x + bw, y + r, r);
      g.lineTo(x + bw, y + bh - r);
      g.arcTo(x + bw, y + bh, x + bw - r, y + bh, r);
      g.lineTo(x + r, y + bh);
      g.arcTo(x, y + bh, x, y + bh - r, r);
      g.lineTo(x, y + r);
      g.arcTo(x, y, x + r, y, r);
    }
    g.closePath();
    // A ring, not a fill, wherever the shape sits behind text. The metal is a moving band pattern: measured over one
    // cycle on the New badge, a filled pill ran all the way from near-black to near-white, so the ground under the word
    // swings from near-black to near-white every couple of seconds and no fixed ink colour stays readable. As a ring
    // the word sits on a solid face instead, which is how the AI keys already wear this material.
    if (line > 0) { g.lineWidth = line; g.stroke(); } else g.fill();
  };
}

// Mount on the first-visit intro mark straight from the boot script, without waiting for React. Hydration lands at
// about 1.4s, which is the whole length of the intro, so a React-mounted intro mark showed plain text throughout and
// the metal only flashed as it faded out. Mounting here costs the intro no time (measured 18 Dec 2026: the exit
// begins at the same moment with the module blocked).
export function mountIntro(params) {
  const root = document.documentElement;
  let api = null, raf = 0, t0 = 0;

  const go = () => {
    const host = document.querySelector(".intro-lqm");
    if (root.classList.contains("no-intro")) return;
    if (!host) { raf = requestAnimationFrame(go); return; }
    // Only ever touch what is inside .lqm-in: that subtree is handed to React as raw HTML, so React does not
    // reconcile it. Adding the canvas or a class to the host itself is a pre-hydration mismatch and React throws
    // the subtree away.
    const inner = host.querySelector(".lqm-in");
    const label = host.querySelector(".lqm-t");
    if (!inner || !label) return;
    const canvas = document.createElement("canvas");
    canvas.className = "lqm-c";
    canvas.setAttribute("aria-hidden", "true");
    inner.appendChild(canvas);
    api = mount(canvas, { frag: FRAG, draw: textDraw(host, label.textContent.trim()), ...params });
    if (!api) { canvas.remove(); return; }
    label.classList.add("is-metal");
    document.fonts?.ready.then(() => api && api.repaint());
    t0 = performance.now();
    const frame = () => {
      if (!api || root.classList.contains("no-intro")) return stop();
      api.render((performance.now() - t0) / 1000 + 2.4);
      raf = requestAnimationFrame(frame);
    };
    frame();
  };

  const stop = () => {
    cancelAnimationFrame(raf);
    api?.destroy();
    api = null;
  };

  go();
  return stop;
}
