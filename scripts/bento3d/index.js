// 3D for the home bento (owner, 2 Dec 2026: "use three.js to craft more beautiful bentos and animations and materials
// like reference, same colors, material, 3D effects, blob", after grok.com/enterprise). One small scene (the clay characters were removed the same day, owner: "who told you to add these mascots"):
//  - "orb": a glass ball with stars inside, an iridescent rim and highlights from a small built-in studio, turning slowly
//    and leaning toward the pointer.
// Built with `node scripts/bento3d/build.mjs` into public/vendor/bento3d-<n>.js (three is tree-shaken into it).
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Points, SphereGeometry,
  BoxGeometry, BufferGeometry, Float32BufferAttribute, MeshPhysicalMaterial, MeshBasicMaterial, PointsMaterial,
  Color, PMREMGenerator, AdditiveBlending, SRGBColorSpace, NoToneMapping,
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

// mount(el, "orb"): fills el with a canvas; renders only while el is on screen and the tab is visible;
// reduced motion renders one still frame. Returns a function that tears it all down.
export function mount(el, kind) {
  const renderer = makeRenderer(el, { tone: kind === "orb" });
  const sc = orb(el, renderer);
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
