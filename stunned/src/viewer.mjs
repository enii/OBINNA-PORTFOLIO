/* STUNNED 3D inspect: shows one drip item (eyewear or kicks) that can be turned and zoomed.
   Built into ../viewer.js with esbuild (see README); lobby.js loads it the first time an item is opened. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, PMREMGenerator, DirectionalLight, HemisphereLight,
  Box3, Vector3, Group, Color, TextureLoader, SRGBColorSpace, ACESFilmicToneMapping, MathUtils
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/* how each model sits on screen: its turn when opened, and how far up the camera looks from */
const POSE = {
  glasses: { yaw: -0.55, pitch: 0.16, fill: 1.0 },
  sneakers: { yaw: 0.62, pitch: 0.36, fill: 0.74, squeeze: 0.68 },  // the pair is modelled feet apart: bring them together
  slides: { yaw: 0.75, pitch: 0.42, fill: 0.86 }       // three-quarter from the front, looking into the footbed
};

/* the model files are glTF JSON with the geometry embedded as base64: pack them back into a binary .glb in memory */
function toGLB(json) {
  const b = json.buffers[0], s = atob(b.uri.slice(b.uri.indexOf(',') + 1)), bin = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) bin[i] = s.charCodeAt(i);
  json = { ...json, buffers: [{ byteLength: bin.length }] };
  const js = new TextEncoder().encode(JSON.stringify(json)), jl = (js.length + 3) & ~3, bl = (bin.length + 3) & ~3;
  const out = new Uint8Array(12 + 8 + jl + 8 + bl), dv = new DataView(out.buffer);
  dv.setUint32(0, 0x46546c67, true); dv.setUint32(4, 2, true); dv.setUint32(8, out.length, true);
  dv.setUint32(12, jl, true); dv.setUint32(16, 0x4e4f534a, true); out.set(js, 20); out.fill(0x20, 20 + js.length, 20 + jl);
  dv.setUint32(20 + jl, bl, true); dv.setUint32(24 + jl, 0x004e4942, true); out.set(bin, 28 + jl);
  return out.buffer;
}

export function createViewer(canvas, { base = '', thumb = false, zoom = thumb ? 1.8 : 1.3, spin = true } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: thumb });
  renderer.setPixelRatio(thumb ? 1 : Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  const hemi = new HemisphereLight(0xdfe6ff, 0x120a24, 0.6);
  const key = new DirectionalLight(0xffffff, 2.2); key.position.set(2.5, 3.2, 3);
  const rim = new DirectionalLight(0xff4785, 3.2); rim.position.set(-3, 1.2, -2.5);
  const under = new DirectionalLight(0x7c95ff, 0.8); under.position.set(0, -2.5, 1.5);
  scene.add(hemi, key, rim, under);

  const camera = new PerspectiveCamera(28, 1, 0.01, 50);
  const holder = new Group(); scene.add(holder);
  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.08, enablePan: false, rotateSpeed: 0.9, zoomSpeed: 0.8, autoRotate: !thumb && spin, autoRotateSpeed: 1.6 });
  controls.minPolarAngle = 0.25; controls.maxPolarAngle = Math.PI - 0.6;

  controls.addEventListener('start', () => { controls.autoRotate = false });
  const loader = new GLTFLoader();
  const texLoader = new TextureLoader();
  const models = new Map(), textures = new Map();
  let current = null, dist = 4, raf = 0, running = false, token = 0;

  const getModel = name => {
    if (!models.has(name)) models.set(name, fetch(`${base}models/${name}.json`).then(r => { if (!r.ok) throw new Error(r.status); return r.json() })
      .then(json => loader.parseAsync(toGLB(json), `${base}models/`)).then(g => {
      const root = g.scene, sq = (POSE[name] || {}).squeeze;
      if (sq) root.children.forEach(c => { c.position.x *= sq });
      root.traverse(o => { if (o.isMesh) { const m = o.material; m.userData.base = { color: m.color.clone(), map: m.map }; if (m.transparent) { m.depthWrite = false; o.renderOrder = 2 } } });
      const box = new Box3().setFromObject(root), c = box.getCenter(new Vector3()), r = box.getSize(new Vector3()).length() / 2;
      root.position.sub(c); const wrap = new Group(); wrap.add(root); wrap.scale.setScalar(1 / r);
      return wrap;
    }));
    return models.get(name);
  };
  const getTex = url => {
    if (!textures.has(url)) textures.set(url, texLoader.loadAsync(base + url).then(t => { t.flipY = false; t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t }));
    return textures.get(url);
  };

  function frame() {
    const w = canvas.clientWidth || canvas.width, h = canvas.clientHeight || canvas.height;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    // fit a unit sphere: the narrower side of the view decides the distance
    const vfov = MathUtils.degToRad(camera.fov), hfov = 2 * Math.atan(Math.tan(vfov / 2) * camera.aspect);
    dist = 1.08 / Math.sin(Math.min(vfov, hfov) / 2);
    controls.minDistance = dist / zoom * 0.5; controls.maxDistance = dist / zoom * 1.7;
    camera.updateProjectionMatrix();
  }
  function reset(name) {
    const p = POSE[name] || POSE.glasses;
    camera.position.set(Math.sin(p.yaw) * Math.cos(p.pitch), Math.sin(p.pitch), Math.cos(p.yaw) * Math.cos(p.pitch)).multiplyScalar(dist / (p.fill * zoom));
    controls.target.set(0, 0, 0); controls.autoRotate = !thumb && spin; controls.update();
  }

  /* show an item: spec = {m:'glasses', mat:{MaterialName:'#hex'}, tex:{MaterialName:'models/file.jpg'}} */
  async function show(spec) {
    const my = ++token;
    const model = await getModel(spec.m);
    const tex = {};
    for (const [k, url] of Object.entries(spec.tex || {})) tex[k] = await getTex(url);
    if (my !== token) return false;
    model.traverse(o => {
      if (!o.isMesh) return;
      const m = o.material, b = m.userData.base, n = m.name;
      m.color.copy(b.color); if (spec.mat && spec.mat[n]) m.color.set(spec.mat[n]);
      const map = tex[n] || b.map; if (m.map !== map) { m.map = map; m.needsUpdate = true }
    });
    if (current !== model) { if (current) holder.remove(current); holder.add(model); current = model }
    frame(); reset(spec.m); draw();
    return true;
  }
  const draw = () => renderer.render(scene, camera);
  function loop() { if (!running) return; raf = requestAnimationFrame(loop); controls.update(); draw() }
  function start() { if (running) return; running = true; frame(); loop() }
  function stop() { running = false; cancelAnimationFrame(raf) }
  function accent(hex) { rim.color.set(hex) }
  let lastName = 'glasses';
  const showNamed = async spec => { lastName = spec.m; return show(spec) };
  canvas.addEventListener('dblclick', () => reset(lastName));
  addEventListener('resize', () => { if (running) frame() });
  return { show: showNamed, start, stop, accent, draw, frame, reset: () => reset(lastName), canvas };
}
