// 3D for the home bento (owner, 2 Dec 2026: "keep 3D material, make it liquid metal like my AI button and animated").
// One scene: a liquid-metal ball in the big cell, the chrome of the Ask Sam's AI key (white, silver, graphite and a touch
// of ice blue, with a faint rose and blue fringe). The surface flows slowly (vertex noise, normals rebuilt in the shader),
// the studio it reflects turns, so light sweeps round it like the key's conic sweep, and it leans toward the pointer.
// Fluid and interactive (owner, 3 Dec 2026: "chrome metal liquid like the AI animation, interactive fluid"): the metal
// swells toward the pointer like a drop drawn to a finger, and a click or tap sends a ripple across it from that point.
// Built with `node scripts/bento3d/build.mjs` into public/vendor/bento3d-<n>.js (three is tree-shaken into it).
import {
  Vector3, WebGLRenderer, Scene, PerspectiveCamera, Mesh, SphereGeometry, BoxGeometry, MeshPhysicalMaterial, MeshBasicMaterial,
  Color, PMREMGenerator, SRGBColorSpace, ACESFilmicToneMapping, Vector2, BackSide, Euler,
} from "three";

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// The studio the metal reflects: a graphite room with soft white strips, a silver bank, one ice-blue and one rose panel.
function studio(renderer) {
  const s = new Scene();
  s.add(new Mesh(new BoxGeometry(10, 10, 10), new MeshBasicMaterial({ color: new Color(0.07, 0.072, 0.08), side: BackSide })));
  const panel = (w, h, c, x, y, z, ry = 0, rx = 0) => {
    const m = new Mesh(new BoxGeometry(w, h, 0.05), new MeshBasicMaterial({ color: c }));
    m.position.set(x, y, z); m.rotation.set(rx, ry, 0); s.add(m);
  };
  panel(9, 5, new Color(1.9, 1.9, 2), 0, 4.9, 0, 0, Math.PI / 2);          // bright ceiling: the silver face
  panel(9, 2.2, new Color(1.0, 1.0, 1.05), 0, 0.6, -4.9);                    // silver horizon behind
  panel(0.7, 7, new Color(6, 6, 6.3), -4.9, 0, 1.6, Math.PI / 2);            // white strip left
  panel(0.4, 7, new Color(4, 4, 4.2), -4.9, 0, -1.6, Math.PI / 2);           // second strip
  panel(3, 5, new Color(1.6, 1.62, 1.7), 4.9, 0.6, 1.0, -Math.PI / 2);      // silver bank right
  panel(1.6, 4, new Color(1.2, 2.4, 4.4), 4.9, 0, -2.6, -Math.PI / 2);      // ice blue
  panel(1.4, 3, new Color(3.4, 1.7, 2.4), -2.2, -0.4, 4.9, Math.PI);         // soft rose in front
  panel(9, 9, new Color(0.05, 0.05, 0.06), 0, -4.9, 0, 0, -Math.PI / 2);     // graphite floor
  const pm = new PMREMGenerator(renderer);
  const env = pm.fromScene(s, 0.02).texture;
  pm.dispose();
  return env;
}

// Liquid surface: a smooth 3D noise (sum of sines) pushes each vertex along its direction; the normal is rebuilt from
// two nearby points so the reflections flow with it.
const NOISE = /* glsl */ `
uniform float uT; uniform float uAmp; uniform vec3 uP; uniform float uPush; uniform vec3 uRP; uniform float uRip; uniform vec3 uJ; uniform float uHot;
float nz(vec3 p){ return sin(p.x*1.9+uT)*sin(p.y*1.5-uT*.7)*.5 + sin(p.y*2.6+p.z*1.3+uT*1.1)*.3 + sin(p.z*3.1-p.x*2.2-uT*.5)*.2; }
vec3 shape(vec3 p){
  vec3 d = normalize(p);
  // hovered, the swell is bigger and broader (a drop reaching for the finger), and the jelly vector stretches the
  // ball along the way the pointer moves, then springs back past rest (liquid wobble)
  float pull = uPush * mix(.085, .16, uHot) * pow(max(dot(d, uP), 0.), mix(7., 3.5, uHot));
  float jel = dot(d, uJ);
  float a = acos(clamp(dot(d, uRP), -1., 1.));
  float rip = .045 * exp(-uRip * 2.4) * sin(a * 13. - uRip * 11.) * smoothstep(uRip * 1.4 + .25, 0., a) * step(0., uRip);
  return d * (1.0 + uAmp * nz(d*1.6) + pull + rip + jel * abs(jel) * 2.4);
}
`;
function liquid(mat, u) {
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

function metal(el, renderer) {
  const scene = new Scene();
  const cam = new PerspectiveCamera(26, 1, 0.1, 50);
  cam.position.set(0, 0, 6.4); // room round the ball for the hover swell and wobble (the element is drawn larger to match)
  const env = studio(renderer);
  scene.environment = env;
  const u = { uT: { value: 0 }, uAmp: { value: 0.04 }, uP: { value: new Vector3(0, 0, 1) }, uPush: { value: 0 }, uRP: { value: new Vector3(0, 0, 1) }, uRip: { value: -1 }, uJ: { value: new Vector3() }, uHot: { value: 0 } };
  const mat = liquid(new MeshPhysicalMaterial({
    color: new Color("#f2f3f6"), metalness: 1, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05,
    iridescence: 0.45, iridescenceIOR: 1.6, iridescenceThicknessMinimum: 220, iridescenceThicknessMaximum: 520, envMapIntensity: 1.15,
  }), u);
  const ball = new Mesh(new SphereGeometry(1, 160, 120), mat);
  scene.add(ball);

  const ptr = new Vector2(), want = new Vector2();
  const cell = el.closest("[data-3d-zone]") || el.closest(".bx2-c") || el;
  // where the pointer is, seen from the ball: x and y from its own box, so the swell sits under the pointer
  const dir = new Vector3(), aim = new Vector3(0, 0, 1);
  let push = 0, near = 0, rip = -1, hot = 0, over = 0, ts = 0;
  // jelly: a damped spring driven by the pointer's speed over the ball (owner, 3 Dec 2026: "super interactive shiny and
  // liquid on hover"); j is the stretch, jv its speed
  const j = new Vector3(), jv = new Vector3(), last = new Vector2(), kick = new Vector3();
  let had = false;
  const toBall = (e, v) => { const r = el.getBoundingClientRect(); const x = ((e.clientX - r.left) / r.width) * 2 - 1, y = -(((e.clientY - r.top) / r.height) * 2 - 1); v.set(x * 1.8, y * 1.8, 1).normalize(); return Math.hypot(x, y); };
  const onMove = (e) => {
    const r = cell.getBoundingClientRect(); want.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
    const dist = toBall(e, aim); near = dist < 1.15 ? 1 - Math.max(0, dist - 0.43) : 0; over = dist < 0.83 ? 1 : 0;
    const b = el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
    if (had && over) kick.x += (x - last.x) * 2.2, kick.y -= (y - last.y) * 2.2;
    last.set(x, y); had = true;
  };
  const onLeave = () => { want.set(0, 0); near = 0; over = 0; had = false; };
  const onDown = (e) => { const dist = toBall(e, u.uRP.value); if (dist < 0.9) { rip = 0; cell.dispatchEvent(new CustomEvent("b3d-splash")); } };
  cell.addEventListener("pointermove", onMove); cell.addEventListener("pointerleave", onLeave); cell.addEventListener("pointerdown", onDown);
  const rot = new Euler();

  const size = (w, h) => { cam.aspect = w / h; cam.updateProjectionMatrix(); };
  const tick = (t, dt) => {
    ptr.lerp(want, 1 - Math.pow(0.004, dt));
    // hovered: the surface flows faster and deeper, the metal gets brighter and more iridescent
    hot += (over - hot) * (1 - Math.pow(0.02, dt)); u.uHot.value = hot;
    ts += dt * (0.55 + hot * 1.1); u.uT.value = ts;
    u.uAmp.value = 0.04 + hot * 0.035;
    mat.envMapIntensity = 1.15 + hot * 0.55; mat.iridescence = 0.45 + hot * 0.45;
    el.classList.toggle("is-hot", hot > 0.35);
    // jelly spring: kicked by pointer speed, pulled home, damped so it wobbles two or three times
    kick.clampLength(0, 0.6);
    jv.addScaledVector(kick, 1); kick.set(0, 0, 0);
    // omega 13 rad/s, damping ratio .22: about three visible wobbles over a second
    jv.addScaledVector(j, -169 * dt).multiplyScalar(1 - Math.min(1, 5.7 * dt)); j.addScaledVector(jv, dt);
    if (j.length() > 0.32) j.setLength(0.32); u.uJ.value.copy(j);
    // the swell follows the pointer with a little lag (liquid, not glued) and fades in and out
    dir.lerp(aim, 1 - Math.pow(0.02, dt)).normalize(); u.uP.value.copy(dir);
    push += (near - push) * (1 - Math.pow(0.05, dt)); u.uPush.value = push;
    if (rip >= 0) { rip += dt; if (rip > 2.2) rip = -1; } u.uRip.value = rip;
    // the studio turns, so the light sweeps round the metal like the AI key's chrome
    rot.set(Math.sin(t * 0.23) * 0.35 - ptr.y * 0.4, t * 0.42 + ptr.x * 0.6, 0);
    scene.environmentRotation.copy(rot);
    ball.rotation.set(-ptr.y * 0.25, ptr.x * 0.35, 0);
    renderer.render(scene, cam);
  };
  return { size, tick, dispose: () => { cell.removeEventListener("pointermove", onMove); cell.removeEventListener("pointerleave", onLeave); cell.removeEventListener("pointerdown", onDown); env.dispose(); ball.geometry.dispose(); } };
}

// mount(el): fills el with a canvas; renders only while el is on screen and the tab is visible; reduced motion renders
// one still frame. Returns a function that tears it all down.
export function mount(el) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power", preserveDrawingBuffer: !!window.__b3dShot });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.setAttribute("aria-hidden", "true");
  el.appendChild(renderer.domElement);
  const sc = metal(el, renderer);
  let w = 0, h = 0, raf = 0, last = performance.now(), t = 0, run = false, seen = false;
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
