// 3D for the home bento (owner, 2 Dec 2026: "use three.js to craft more beautiful bentos and animations and materials
// like reference, same colors, material, 3D effects, blob", after grok.com/enterprise). Two small scenes:
//  - "blobs": three soft clay characters (orange egg, green cloud, purple ball) with eyes that follow the pointer,
//    blink, breathe and hop when the cell is hovered. Shapes wobble in the vertex shader, normals are rebuilt there.
//  - "orb": a glass ball with stars inside, an iridescent rim and highlights from a small built-in studio, turning slowly
//    and leaning toward the pointer.
// Built with `node scripts/bento3d/build.mjs` into public/vendor/bento3d-<n>.js (three is tree-shaken into it).
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Points, SphereGeometry, CapsuleGeometry, TorusGeometry,
  BoxGeometry, BufferGeometry, Float32BufferAttribute, MeshPhysicalMaterial, MeshBasicMaterial, PointsMaterial,
  AmbientLight, DirectionalLight, Color, PMREMGenerator, AdditiveBlending, SRGBColorSpace, NoToneMapping,
  ACESFilmicToneMapping, CanvasTexture, Vector2, MathUtils, BackSide, ShaderMaterial,
} from "three";

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function makeRenderer(el, { tone } = {}) {
  const r = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power", preserveDrawingBuffer: !!window.__b3dShot });
  r.outputColorSpace = SRGBColorSpace;
  r.toneMapping = tone ? ACESFilmicToneMapping : NoToneMapping;
  r.toneMappingExposure = 1.05;
  r.setClearColor(0x000000, 0);
  r.domElement.setAttribute("aria-hidden", "true");
  el.appendChild(r.domElement);
  return r;
}

// A tiny studio for reflections: a dark room with a few soft light panels (like three's RoomEnvironment, trimmed).
function studio(renderer) {
  const s = new Scene();
  const room = new Mesh(new BoxGeometry(10, 10, 10), new MeshBasicMaterial({ color: 0x050507, side: BackSide }));
  s.add(room);
  const panel = (w, h, c, x, y, z, ry = 0, rx = 0) => {
    const m = new Mesh(new BoxGeometry(w, h, 0.05), new MeshBasicMaterial({ color: c }));
    m.position.set(x, y, z); m.rotation.set(rx, ry, 0); s.add(m);
  };
  panel(4, 0.6, new Color(6, 6, 6), 0, 4.6, 0, 0, Math.PI / 2);       // top strip
  panel(1.2, 3.2, new Color(3.2, 2.6, 1.6), -4.6, 0.6, 1, Math.PI / 2); // warm left
  panel(1.0, 2.6, new Color(1.2, 2.2, 3.6), 4.6, -0.4, -1, -Math.PI / 2); // cool right
  panel(2.2, 0.5, new Color(1.6, 3.2, 2.0), 1.2, -4.6, 2, 0, -Math.PI / 2); // green floor bounce
  const pm = new PMREMGenerator(renderer);
  const env = pm.fromScene(s, 0.035).texture;
  pm.dispose();
  return env;
}

// Wobble: a cheap smooth 3D noise (sum of sines) pushes each vertex along its direction; the normal is rebuilt from two
// nearby points, so the lighting follows the moving surface.
const NOISE = /* glsl */ `
uniform float uT; uniform float uAmp; uniform float uFreq; uniform vec3 uScale; uniform float uSquash; uniform float uLobe;
float lobes(vec3 d){ return pow(max(dot(d, normalize(vec3(-.55,.6,.35))),0.),5.) + pow(max(dot(d, normalize(vec3(.5,.7,.3))),0.),5.)
  + pow(max(dot(d, normalize(vec3(-.95,-.1,.3))),0.),6.) + pow(max(dot(d, normalize(vec3(.95,-.05,.25))),0.),6.)
  + .7*pow(max(dot(d, normalize(vec3(.05,.95,-.1))),0.),6.) + .6*pow(max(dot(d, normalize(vec3(.2,-.35,.9))),0.),4.); }
float nz(vec3 p){ return sin(p.x*1.7+uT)*sin(p.y*1.3-uT*.8)*.5 + sin(p.y*2.3+p.z*1.1+uT*1.3)*.3 + sin(p.z*2.9-p.x*1.9-uT*.6)*.2; }
vec3 shape(vec3 p){ vec3 d = normalize(p); float k = 1.0 + uAmp * nz(d*uFreq) + uLobe * lobes(d); vec3 q = d * k * uScale;
  q.y *= uSquash; q.xz *= 1.0 + (1.0 - uSquash) * .6; return q; }
`;
function wobbly(mat, u) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\n" + NOISE)
      .replace("#include <beginnormal_vertex>", `
        vec3 p0 = shape(position);
        vec3 tA = normalize(abs(position.y) < .99 ? cross(position, vec3(0.,1.,0.)) : cross(position, vec3(1.,0.,0.)));
        vec3 tB = normalize(cross(position, tA));
        vec3 pA = shape(normalize(position + tA*.01)); vec3 pB = shape(normalize(position + tB*.01));
        vec3 objectNormal = normalize(cross(pA - p0, pB - p0));
        if (dot(objectNormal, p0) < 0.) objectNormal = -objectNormal;
        #ifdef USE_TANGENT
        vec3 objectTangent = vec3( tangent.xyz );
        #endif`)
      .replace("#include <begin_vertex>", "vec3 transformed = p0;");
  };
  return mat;
}

function clay(hex, env) {
  return new MeshPhysicalMaterial({
    color: new Color(hex), roughness: 0.62, metalness: 0, clearcoat: 0.18, clearcoatRoughness: 0.45,
    sheen: 1, sheenRoughness: 0.6, sheenColor: new Color(hex).offsetHSL(0, 0.05, 0.22), envMap: env, envMapIntensity: 0.32,
  });
}

function blobs(el, renderer) {
  const scene = new Scene();
  const cam = new PerspectiveCamera(30, 2, 0.1, 50);
  cam.position.set(0, 0.3, 8);
  cam.lookAt(0, 0, 0);
  const env = studio(renderer);
  scene.add(new AmbientLight(0xffffff, 1.05));
  const key = new DirectionalLight(0xffffff, 1.35); key.position.set(-3, 4, 5); scene.add(key);
  const rim = new DirectionalLight(0xbfd4ff, 1.2); rim.position.set(3, 2, -4); scene.add(rim);

  const ink = new MeshBasicMaterial({ color: 0x141416 });
  const geo = new SphereGeometry(1, 96, 64);
  const make = (hex, o) => {
    const u = { uT: { value: o.seed }, uAmp: { value: o.amp }, uFreq: { value: o.freq }, uScale: { value: o.scale }, uSquash: { value: 1 }, uLobe: { value: o.lobe || 0 } };
    const m = new Mesh(geo, wobbly(clay(hex, env), u));
    const g = new Group(); g.add(m);
    const eyes = new Group(); g.add(eyes);
    g.position.set(o.x, o.y, 0); g.scale.setScalar(o.size);
    return { g, m, u, eyes, o, hopAt: null, blink: 2 + Math.random() * 3 };
  };
  // Reference colours: a warm orange egg, a big green cloud, a violet ball.
  const A = make("#ff5a1f", { x: -2.25, y: -0.5, size: 0.66, amp: 0.03, freq: 1.2, seed: 0, scale: { x: 0.82, y: 1.08, z: 0.82 }, speed: 0.9 });
  const B = make("#13a24b", { x: -0.2, y: -0.1, size: 0.96, lobe: 0.34, amp: 0.04, freq: 2.2, seed: 2, scale: { x: 1.05, y: 0.9, z: 0.86 }, speed: 0.55 });
  const C = make("#7a5cf5", { x: 2.15, y: -0.28, size: 0.86, amp: 0.025, freq: 1.4, seed: 4, scale: { x: 1, y: 0.96, z: 0.96 }, speed: 0.8 });
  // Eyes: two dark pills, or two smiling arcs on the violet one. Each sits on the moving surface (same shape() as the
  // shader, in JS), so the wobble never swallows or lifts it.
  const pill = (r, h) => new Mesh(new CapsuleGeometry(r, h, 6, 12), ink);
  const eye = (b, m, x, y) => { m.userData.dir = [x, y]; b.eyes.add(m); };
  for (const s of [-1, 1]) eye(A, pill(0.11, 0.22), s * 0.27, 0.06);
  for (const s of [-1, 1]) eye(B, pill(0.085, 0.24), s * 0.21 - 0.04, 0.26);
  for (const s of [-1, 1]) { const arc = new Mesh(new TorusGeometry(0.16, 0.06, 10, 24, Math.PI), ink); eye(C, arc, s * 0.3, 0.14); }
  const all = [A, B, C];
  for (const b of all) scene.add(b.g);

  const ptr = new Vector2(0, 0), want = new Vector2(0, 0);
  const cell = el.closest(".gk") || el;
  const onMove = (e) => { const r = el.getBoundingClientRect(); want.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1)); };
  let clock = 0;
  const onEnter = () => { all.forEach((b, i) => { if (b.hopAt == null) b.hopAt = clock + i * 0.09; }); };
  cell.addEventListener("pointermove", onMove);
  cell.addEventListener("pointerenter", onEnter);

  const nz = (x, y, z, T) => Math.sin(x * 1.7 + T) * Math.sin(y * 1.3 - T * 0.8) * 0.5 + Math.sin(y * 2.3 + z * 1.1 + T * 1.3) * 0.3 + Math.sin(z * 2.9 - x * 1.9 - T * 0.6) * 0.2;
  const LOBES = [[-0.55, 0.6, 0.35, 5, 1], [0.5, 0.7, 0.3, 5, 1], [-0.95, -0.1, 0.3, 6, 1], [0.95, -0.05, 0.25, 6, 1], [0.05, 0.95, -0.1, 6, 0.7], [0.2, -0.35, 0.9, 4, 0.6]]
    .map(([x, y, z, e, w]) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l, e, w]; });
  const lobes = (x, y, z) => LOBES.reduce((a, [lx, ly, lz, e, w]) => a + w * Math.pow(Math.max(x * lx + y * ly + z * lz, 0), e), 0);
  const onSurface = (b, x, y) => {
    const L = Math.hypot(x, y, 1), dx = x / L, dy = y / L, dz = 1 / L, f = b.u.uFreq.value, sq = b.u.uSquash.value;
    const k = 1 + b.u.uAmp.value * nz(dx * f, dy * f, dz * f, b.u.uT.value) + b.u.uLobe.value * lobes(dx, dy, dz), sc = b.u.uScale.value;
    return [dx * k * sc.x * (1 + (1 - sq) * 0.6), dy * k * sc.y * sq, dz * k * sc.z * (1 + (1 - sq) * 0.6)];
  };
  // Keep the three in frame at any width: back the camera off until about 6.8 units fit across.
  const size = (w, h) => { cam.aspect = w / h; cam.position.z = Math.max(7.2, 3.5 / (Math.tan(MathUtils.degToRad(cam.fov / 2)) * cam.aspect)); cam.updateProjectionMatrix(); };
  const tick = (t, dt) => {
    ptr.lerp(want, 1 - Math.pow(0.002, dt));
    clock = t;
    for (const b of all) {
      const sp = b.o.speed;
      b.u.uT.value = b.o.seed + t * sp;
      // breathing, plus a hop with a squash on landing when the cell is first hovered
      let y = Math.sin(t * 1.6 * sp + b.o.seed) * 0.05, sq = 1 + Math.sin(t * 1.6 * sp + b.o.seed + 1.2) * 0.025;
      if (b.hopAt != null) {
        const k = t - b.hopAt;
        if (k > 0 && k < 0.7) { const s = k / 0.7; y += Math.sin(s * Math.PI) * 0.45; sq = s < 0.15 ? 1 - (0.15 - s) * 0.8 : s > 0.85 ? 1 - (s - 0.85) * 0.9 : 1.04; }
        if (k >= 0.7) b.hopAt = null;
      }
      b.g.position.y = b.o.y + y;
      b.u.uSquash.value = sq;
      b.g.rotation.y = ptr.x * 0.22; b.g.rotation.x = -ptr.y * 0.12;
      // blink
      b.blink -= dt;
      const bl = b.blink < 0 ? Math.max(0.08, Math.abs((b.blink + 0.07) / 0.07)) : 1;
      if (b.blink < -0.14) b.blink = 2.5 + Math.random() * 3.5;
      for (const e of b.eyes.children) {
        const [x, y] = e.userData.dir;
        const q = onSurface(b, x + ptr.x * 0.1, y + ptr.y * 0.06);
        e.position.set(q[0], q[1], q[2] - 0.035);
        e.rotation.set(-q[1] * 0.6, q[0] * 0.6, 0);
        e.scale.y = bl;
      }
    }
    renderer.render(scene, cam);
  };
  return { size, tick, dispose: () => { cell.removeEventListener("pointermove", onMove); cell.removeEventListener("pointerenter", onEnter); geo.dispose(); env.dispose(); } };
}

function orb(el, renderer) {
  const scene = new Scene();
  const cam = new PerspectiveCamera(28, 1, 0.1, 50);
  cam.position.set(0, 0, 6.2);
  const env = studio(renderer);
  scene.environment = env;

  const ball = new Group(); scene.add(ball);
  // Stars inside: soft round sprites, brighter warm ones, a few clusters, additive.
  const dot = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const x = c.getContext("2d"); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.25, "rgba(255,255,255,.55)"); g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
  })();
  const starLayer = (n, rMax, size, tint) => {
    const p = [], c = [];
    const col = new Color();
    for (let i = 0; i < n; i++) {
      const clump = Math.random() < 0.35;
      let x, y, z;
      do { x = MathUtils.randFloatSpread(2); y = MathUtils.randFloatSpread(2); z = MathUtils.randFloatSpread(2); } while (x * x + y * y + z * z > 1);
      const r = (clump ? 0.35 + Math.random() * 0.3 : 1) * rMax;
      p.push(x * r, y * r * (clump ? 0.5 : 1), z * r);
      col.set(tint[(Math.random() * tint.length) | 0]).multiplyScalar(0.55 + Math.random() * 0.45);
      c.push(col.r, col.g, col.b);
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(p, 3));
    g.setAttribute("color", new Float32BufferAttribute(c, 3));
    return new Points(g, new PointsMaterial({ size, map: dot, vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending, sizeAttenuation: true }));
  };
  const s1 = starLayer(1600, 0.95, 0.05, ["#ffffff", "#dfe7ff", "#ffe6c2"]);
  const s2 = starLayer(80, 0.9, 0.28, ["#ffffff", "#ffd9a8", "#b9d2ff"]);       // soft bokeh
  const s3 = starLayer(18, 0.75, 0.55, ["#8a7344", "#3e557d", "#4f6a52"]);     // faint nebula puffs
  ball.add(s1, s2, s3);

  // Order: a dark body, the stars, then the glass skin on top (reflections from the studio and an iridescent film),
  // then a rim of light that turns gold, green and blue round the edge. No transmission pass: the stars are drawn
  // inside on purpose, so the ball stays cheap.
  const core = new Mesh(new SphereGeometry(0.985, 48, 32), new MeshBasicMaterial({ color: 0x060609 }));
  core.renderOrder = 0; scene.add(core);
  for (const l of [s1, s2, s3]) { l.renderOrder = 1; l.material.depthTest = false; }
  const glass = new Mesh(new SphereGeometry(1, 96, 64), new MeshPhysicalMaterial({
    color: 0x0a0a0e, metalness: 0, roughness: 0.05, transparent: true, opacity: 0.38, depthWrite: false,
    iridescence: 1, iridescenceIOR: 1.4, iridescenceThicknessMinimum: 160, iridescenceThicknessMaximum: 640,
    clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.7, specularIntensity: 1,
  }));
  glass.renderOrder = 2; scene.add(glass);
  const rimMat = new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { uT: { value: 0 } },
    vertexShader: "varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); vP = position; gl_Position = projectionMatrix*mv; }",
    fragmentShader: "uniform float uT; varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ float f = pow(1.-max(dot(vN,vV),0.), 3.2); float a = atan(vP.y, vP.x) + uT*.15; vec3 gold = vec3(1.,.78,.38), green = vec3(.45,.95,.6), blue = vec3(.45,.62,1.); vec3 c = mix(gold, green, .5+.5*sin(a*1.3)); c = mix(c, blue, smoothstep(.2,.9,vP.y*.5+.5)*.6); float low = smoothstep(.6,-.9,vP.y*.7 - vP.x*.5); gl_FragColor = vec4(c * f * (.35 + 1.1*low), 1.); }",
  });
  const rim = new Mesh(new SphereGeometry(1.002, 96, 64), rimMat);
  rim.renderOrder = 3; scene.add(rim);

  const ptr = new Vector2(), want = new Vector2();
  const cell = el.closest(".gk") || el;
  const onMove = (e) => { const r = cell.getBoundingClientRect(); want.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1)); };
  const onLeave = () => want.set(0, 0);
  cell.addEventListener("pointermove", onMove); cell.addEventListener("pointerleave", onLeave);

  const size = (w, h) => { cam.aspect = w / h; cam.updateProjectionMatrix(); };
  const tick = (t, dt) => {
    ptr.lerp(want, 1 - Math.pow(0.004, dt));
    ball.rotation.y = t * 0.12 + ptr.x * 0.5;
    ball.rotation.x = Math.sin(t * 0.21) * 0.12 - ptr.y * 0.35;
    s3.rotation.z = t * 0.05;
    glass.rotation.y = t * 0.05 + ptr.x * 0.4; glass.rotation.x = -ptr.y * 0.3;
    rimMat.uniforms.uT.value = t;
    renderer.render(scene, cam);
  };
  return { size, tick, dispose: () => { cell.removeEventListener("pointermove", onMove); cell.removeEventListener("pointerleave", onLeave); env.dispose(); dot.dispose(); } };
}

// mount(el, "blobs" | "orb"): fills el with a canvas; renders only while el is on screen and the tab is visible;
// reduced motion renders one still frame. Returns a function that tears it all down.
export function mount(el, kind) {
  const renderer = makeRenderer(el, { tone: kind === "orb" });
  const sc = kind === "orb" ? orb(el, renderer) : blobs(el, renderer);
  let w = 0, h = 0;
  const fit = () => {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || (r.width === w && r.height === h)) return;
    w = r.width; h = r.height;
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setSize(w, h, false);
    sc.size(w, h);
  };
  fit();
  const ro = new ResizeObserver(() => { fit(); if (!run) sc.tick(t, 0); });
  ro.observe(el);
  let raf = 0, last = performance.now(), t = 0, run = false, seen = false;
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
    sc.tick(t, dt);
    raf = requestAnimationFrame(frame);
  };
  const start = () => { if (run || still() || document.hidden || !seen) return; run = true; last = performance.now(); raf = requestAnimationFrame(frame); };
  const stop = () => { run = false; cancelAnimationFrame(raf); };
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) start(); else stop(); });
  io.observe(el);
  const vis = () => (document.hidden ? stop() : start());
  document.addEventListener("visibilitychange", vis);
  sc.tick(still() ? 1.2 : 0, 0);
  el.classList.add("is-3d");
  return () => {
    stop(); io.disconnect(); ro.disconnect(); document.removeEventListener("visibilitychange", vis);
    sc.dispose(); renderer.dispose(); renderer.domElement.remove(); el.classList.remove("is-3d");
  };
}
