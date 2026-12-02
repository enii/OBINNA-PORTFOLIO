// Fit Fight — the Lot: a sunny plaza with the Ring in the middle, a skate yard to the east,
// a container yard to the west and a terrace of billboards to the north.
// Every solid thing also registers a collider so fighters can walk, climb, ramp and jump on it.
import * as THREE from '../../assets/js/vendor/three/three.module.min.js';
import { mergeGeometries } from '../../assets/js/vendor/three/BufferGeometryUtils.js';
import { toon, flat, canvasTexture, FX_LAYER } from './render.js';

const C = {
  sand: 0xead1a8, sandDark: 0xc9a77c, concrete: 0xd9d4cc, navy: 0x262a45, red: 0xd8232f,
  cream: 0xf4ecc4, blue: 0x3d2bff, yellow: 0xf4b63b, green: 0x3b9b57, wood: 0xc98a52,
  palmTrunk: 0x8a6a4a, palmLeaf: 0x2f9a4c, grass: 0x8fca62, white: 0xf6f4ef, black: 0x15151c,
};

// ------------------------------------------------------------------ textures
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

function groundTexture() {
  return canvasTexture(1024, 1024, (g, w, h) => {
    const r = rng(7);
    g.fillStyle = '#ead1a8'; g.fillRect(0, 0, w, h);
    // soft blotches
    for (let i = 0; i < 160; i++) {
      g.fillStyle = r() < 0.5 ? 'rgba(214,184,140,0.18)' : 'rgba(250,228,190,0.22)';
      g.beginPath(); g.ellipse(r() * w, r() * h, 20 + r() * 70, 10 + r() * 40, r() * 3, 0, 7); g.fill();
    }
    // speckles
    for (let i = 0; i < 5000; i++) {
      g.fillStyle = r() < 0.6 ? 'rgba(150,112,76,0.35)' : 'rgba(255,245,225,0.5)';
      g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2);
    }
    // pen scuffs
    g.strokeStyle = 'rgba(120,90,70,0.25)'; g.lineWidth = 1.5;
    for (let i = 0; i < 40; i++) {
      const x = r() * w, y = r() * h, a = r() * 3;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); g.stroke();
    }
    // tile seams (4 x 4 tiles)
    g.strokeStyle = 'rgba(150,118,86,0.55)'; g.lineWidth = 3;
    for (let i = 0; i <= 4; i++) {
      g.beginPath(); g.moveTo(i * w / 4, 0); g.lineTo(i * w / 4, h); g.stroke();
      g.beginPath(); g.moveTo(0, i * h / 4); g.lineTo(w, i * h / 4); g.stroke();
    }
  }, { repeat: [30, 30] });
}

function checkerTexture(a = '#15151c', b = '#f6f4ef', n = 8) {
  return canvasTexture(512, 512, (g, w, h) => {
    const s = w / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      g.fillStyle = (x + y) % 2 ? a : b; g.fillRect(x * s, y * s, s, s);
    }
    // a little hand-made wobble
    g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 2;
    for (let i = 0; i < 30; i++) { g.beginPath(); const x = Math.random() * w, y = Math.random() * h; g.moveTo(x, y); g.lineTo(x + 18, y + 6); g.stroke(); }
  });
}

function corrugatedTexture() {
  return canvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) {
      g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(i * 16 + 8, 0, 6, h);
      g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(i * 16 + 2, 0, 3, h);
    }
    const r = rng(3);
    for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(90,40,20,0.18)'; g.fillRect(r() * w, r() * h, 2 + r() * 10, 1 + r() * 4); }
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, 0, w, 10); g.fillRect(0, h - 10, w, 10);
  }, { repeat: [1, 1] });
}

function woodTexture() {
  return canvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = '#d89a60'; g.fillRect(0, 0, w, h);
    const r = rng(11);
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? 'rgba(160,95,50,0.25)' : 'rgba(255,220,170,0.18)'; g.fillRect(0, i * 32, w, 32);
      g.fillStyle = 'rgba(90,50,25,0.6)'; g.fillRect(0, i * 32, w, 2);
    }
    for (let i = 0; i < 60; i++) { g.strokeStyle = 'rgba(120,70,35,0.35)'; g.lineWidth = 1; g.beginPath(); const y = r() * h, x = r() * w; g.moveTo(x, y); g.lineTo(x + 20 + r() * 40, y + (r() - 0.5) * 3); g.stroke(); }
  });
}

function signTexture(text, { w = 2048, h = 320, bg = '#d8232f', fg = '#f4ecc4', stroke = '#1d1838', font = 'FF Display', size = 230, sub = '' } = {}) {
  return canvasTexture(w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(0,0,0,0.12)';
    for (let i = -h; i < w; i += 46) { g.beginPath(); g.moveTo(i, h); g.lineTo(i + 24, h); g.lineTo(i + 24 + h, 0); g.lineTo(i + h, 0); g.fill(); }
    g.font = `800 ${size}px "${font}", "Arial Black", sans-serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round'; g.lineWidth = size * 0.12; g.strokeStyle = stroke;
    const y = sub ? h * 0.44 : h * 0.53;
    g.strokeText(text, w / 2, y); g.fillText(text, w / 2, y);
    if (sub) { g.font = `800 ${size * 0.28}px "${font}", sans-serif`; g.fillStyle = stroke; g.fillText(sub, w / 2, h * 0.86); }
  }, { aniso: 8 });
}

function splatTexture(color = '#3d2bff', seed = 1) {
  return canvasTexture(512, 512, (g, w, h) => {
    const r = rng(seed);
    g.fillStyle = color;
    const blob = (x, y, rad) => { g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); };
    blob(w / 2, h / 2, w * 0.27);
    for (let i = 0; i < 26; i++) {
      const a = r() * 6.283, d = w * (0.18 + r() * 0.2);
      blob(w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d, w * (0.03 + r() * 0.09));
    }
    for (let i = 0; i < 18; i++) {
      const a = r() * 6.283, d = w * (0.36 + r() * 0.1);
      blob(w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d, w * (0.008 + r() * 0.02));
    }
    // checker inset like a painted stencil
    g.globalCompositeOperation = 'destination-out';
    const s = 22;
    for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) if ((x + y) % 2) g.fillRect(w * 0.6 + x * s, h * 0.22 + y * s, s, s);
    g.globalCompositeOperation = 'source-over';
  });
}

function windowsTexture(seed) {
  return canvasTexture(256, 512, (g, w, h) => {
    const r = rng(seed);
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    for (let y = 12; y < h - 10; y += 22) for (let x = 12; x < w - 10; x += 26) {
      g.fillStyle = r() < 0.75 ? 'rgba(80,140,220,0.55)' : 'rgba(255,255,255,0.9)';
      g.fillRect(x, y, 16, 13);
    }
  });
}

// ------------------------------------------------------------------ world
export function buildWorld(scene, assets) {
  const colliders = [];
  const animated = [];
  const root = new THREE.Group(); root.name = 'world'; scene.add(root);

  const M = {
    sand: toon({ color: 0xffffff, map: groundTexture() }),
    concrete: toon({ color: C.concrete }),
    concreteDark: toon({ color: 0xbdb5aa }),
    navy: toon({ color: C.navy }),
    red: toon({ color: C.red }),
    cream: toon({ color: C.cream }),
    blue: toon({ color: C.blue }),
    yellow: toon({ color: C.yellow }),
    green: toon({ color: C.green }),
    wood: toon({ color: 0xffffff, map: woodTexture() }),
    white: toon({ color: C.white }),
    black: toon({ color: C.black }),
    steel: toon({ color: 0x9aa3b5 }),
    grass: toon({ color: C.grass }),
    trunk: toon({ color: C.palmTrunk }),
    leaf: toon({ color: C.palmLeaf, side: THREE.DoubleSide }),
    leafDark: toon({ color: 0x23804a, side: THREE.DoubleSide }),
    checker: toon({ color: 0xffffff, map: checkerTexture() }),
    checkerPurple: toon({ color: 0xffffff, map: checkerTexture('#5b39d6', '#f6f4ef', 6), side: THREE.DoubleSide }),
  };

  const add = (mesh, { cast = true, receive = true } = {}) => {
    mesh.castShadow = cast; mesh.receiveShadow = receive; root.add(mesh); return mesh;
  };
  const box = (w, h, d, mat, x, y, z, ry = 0, opts) => {
    const m = add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat), opts);
    m.position.set(x, y + h / 2, z); m.rotation.y = ry; return m;
  };

  // colliders ---------------------------------------------------------------
  const solid = (x, z, w, d, ry, y0, top) => colliders.push({ kind: 'box', x, z, hx: w / 2, hz: d / 2, ry, c: Math.cos(ry), s: Math.sin(ry), y0, top });
  const ramp = (x, z, w, d, ry, h0, h1) => colliders.push({ kind: 'ramp', x, z, hx: w / 2, hz: d / 2, ry, c: Math.cos(ry), s: Math.sin(ry), y0: 0, h0, h1, top: Math.max(h0, h1) });
  const post = (x, z, r, top, y0 = 0) => colliders.push({ kind: 'cyl', x, z, r, top, y0 });

  // ground ------------------------------------------------------------------
  M.sand.map.repeat.set(10.4, 10.4);
  const ground = add(new THREE.Mesh(new THREE.PlaneGeometry(104, 104), M.sand), { cast: false });
  ground.rotation.x = -Math.PI / 2;
  const grass = add(new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), M.grass), { cast: false });
  grass.rotation.x = -Math.PI / 2; grass.position.y = -0.03;
  // a road around the block
  const road = add(new THREE.Mesh(new THREE.RingGeometry(84, 96, 4, 1, Math.PI / 4), toon({ color: 0x8f8aa6 }, { hatch: false })), { cast: false });
  road.rotation.x = -Math.PI / 2; road.position.y = -0.01; road.scale.set(1, 1, 1);

  // boundary walls (low concrete) with grass berms behind
  const L = 46;
  for (const [x, z, w, d] of [[0, -L, 2 * L + 1, 1], [0, L, 2 * L + 1, 1], [-L, 0, 1, 2 * L + 1], [L, 0, 1, 2 * L + 1]]) {
    box(w, 1.0, d, M.concrete, x, 0, z);
    solid(x, z, w, d, 0, 0, 1.0);
  }
  for (const [x, z, w, d] of [[0, -L - 7, 120, 12], [0, L + 7, 120, 12], [-L - 7, 0, 12, 120], [L + 7, 0, 12, 120]]) {
    const berm = add(new THREE.Mesh(new THREE.BoxGeometry(w, 2.2, d), M.grass));
    berm.position.set(x, 0.6, z);
  }

  // ---------------------------------------------------------------- the Ring
  const RING = 9, RH = 0.8;
  const apron = box(RING + 0.6, RH, RING + 0.6, M.navy, 0, 0, 0);
  const matTex = canvasTexture(1024, 1024, (g, w, h) => {
    g.fillStyle = '#f4ecc4'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#d8232f'; g.lineWidth = 26; g.strokeRect(40, 40, w - 80, h - 80);
    g.fillStyle = '#d8232f'; g.beginPath(); g.arc(w / 2, h / 2, 250, 0, 7); g.fill();
    g.fillStyle = '#f4ecc4'; g.font = '800 250px "FF Display", "Arial Black", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FF', w / 2 + 8, h / 2 + 14);
    g.strokeStyle = 'rgba(29,24,56,0.25)'; g.lineWidth = 3;
    for (let i = 0; i < 40; i++) { const x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30, y + 10); g.stroke(); }
  });
  const ringTop = add(new THREE.Mesh(new THREE.BoxGeometry(RING, 0.1, RING), [M.cream, M.cream, toon({ color: 0xffffff, map: matTex }), M.cream, M.cream, M.cream]), { cast: false });
  ringTop.position.set(0, RH + 0.05, 0);
  solid(0, 0, RING + 0.6, RING + 0.6, 0, 0, RH + 0.1);
  // steps on the south side
  box(3.2, 0.3, 0.8, M.concreteDark, 0, 0, RING / 2 + 0.7); solid(0, RING / 2 + 0.7, 3.2, 0.8, 0, 0, 0.3);
  box(3.2, 0.55, 0.6, M.concreteDark, 0, 0, RING / 2 + 0.2); solid(0, RING / 2 + 0.2, 3.2, 0.6, 0, 0, 0.55);
  // corner posts + ropes (ropes are only for show: fighters can step through them)
  const pc = RING / 2 - 0.25;
  const postMat = [M.red, M.blue, M.red, M.blue];
  [[-pc, -pc], [pc, -pc], [pc, pc], [-pc, pc]].forEach(([x, z], i) => {
    const p = add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 1.9, 12), postMat[i]));
    p.position.set(x, RH + 0.95, z);
    const cap = add(new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), M.cream)); cap.position.set(x, RH + 1.95, z);
    post(x, z, 0.2, RH + 1.9);
  });
  const ropeMat = [M.red, M.cream, M.blue];
  for (let lvl = 0; lvl < 3; lvl++) {
    const y = RH + 0.55 + lvl * 0.45;
    for (const [ax, az, bx, bz] of [[-pc, -pc, pc, -pc], [pc, -pc, pc, pc], [pc, pc, -pc, pc], [-pc, pc, -pc, -pc]]) {
      const len = Math.hypot(bx - ax, bz - az);
      const r = add(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, len, 8), ropeMat[lvl]), { receive: false });
      r.position.set((ax + bx) / 2, y, (az + bz) / 2);
      r.rotation.z = Math.PI / 2; r.rotation.y = Math.atan2(-(bz - az), bx - ax);
    }
  }

  // ---------------------------------------------------------------- arch sign north of the Ring
  const signTex = signTexture('FIT FIGHT', { sub: 'THE LOT — EST. 2026' });
  const arch = new THREE.Group(); root.add(arch);
  for (const x of [-8, 8]) {
    box(1.1, 7.6, 1.1, M.navy, x, 0, -11);
    solid(x, -11, 1.1, 1.1, 0, 0, 7.6);
    box(1.5, 0.5, 1.5, M.red, x, 7.6, -11);
  }
  const banner = add(new THREE.Mesh(new THREE.BoxGeometry(16.6, 2.6, 0.5), [M.red, M.red, M.red, M.red, toon({ color: 0xffffff, map: signTex }), toon({ color: 0xffffff, map: signTex })]));
  banner.position.set(0, 6.2, -11);

  // ---------------------------------------------------------------- north terrace + stairs + billboards
  const TZ0 = -20, STEPS = 4, SH = 0.42, SD = 0.9;
  for (let i = 0; i < STEPS; i++) {
    const z = TZ0 - i * SD - SD / 2, top = (i + 1) * SH;
    box(36, top, SD, i % 2 ? M.concrete : M.concreteDark, 0, 0, z, 0, { cast: false });
    solid(0, z, 36, SD, 0, 0, top);
  }
  const terraceTop = STEPS * SH, tz1 = TZ0 - STEPS * SD, tz2 = -L + 0.5;
  const terraceSand = toon({ color: 0xffffff, map: M.sand.map.clone() });
  terraceSand.map.repeat.set(3.6, (tz1 - tz2) / 10); terraceSand.map.needsUpdate = true;
  box(36, terraceTop, tz1 - tz2, [M.concrete, M.concrete, terraceSand, M.concrete, M.concrete, M.concrete], 0, 0, (tz1 + tz2) / 2, 0, { cast: false });
  solid(0, (tz1 + tz2) / 2, 36, tz1 - tz2, 0, 0, terraceTop);
  // side walls of the terrace
  for (const x of [-18.5, 18.5]) { box(1, terraceTop + 0.6, tz1 - tz2, M.concreteDark, x, 0, (tz1 + tz2) / 2); solid(x, (tz1 + tz2) / 2, 1, tz1 - tz2, 0, 0, terraceTop + 0.6); }
  // billboards with the Ashluxe racing graphics
  const billboard = (x, tex, aspect, ry = 0) => {
    const H = 7.2, W = H * aspect;
    const g = new THREE.Group(); g.position.set(x, terraceTop, -38); g.rotation.y = ry; root.add(g);
    for (const lx of [-W / 3, W / 3]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.35, 4, 0.35), M.steel); leg.position.set(lx, 2, -0.3); leg.castShadow = true; g.add(leg);
      post(x + lx * Math.cos(ry), -38 - lx * Math.sin(ry), 0.25, terraceTop + 4, terraceTop);
    }
    const frame = new THREE.Mesh(new THREE.BoxGeometry(W + 0.5, H + 0.5, 0.4), M.navy); frame.position.set(0, 4 + H / 2, -0.3); frame.castShadow = true; g.add(frame);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(W, H), toon({ color: 0xffffff, map: tex, transparent: false }, { hatch: false }));
    face.position.set(0, 4 + H / 2, -0.09); g.add(face);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(W, H), toon({ color: 0xc8c8d4 })); back.position.set(0, 4 + H / 2, -0.51); back.rotation.y = Math.PI; g.add(back);
  };
  if (assets.racer) billboard(-8, assets.racer, assets.racer.image.width / assets.racer.image.height, 0.12);
  if (assets.spikes) billboard(9.5, assets.spikes, assets.spikes.image.width / assets.spikes.image.height, -0.12);

  // ---------------------------------------------------------------- skate yard (east)
  // quarter pipe along the east wall, rising toward +x
  const QR = 3.4, QU = 2.75, QW = 16, qx0 = 38.0 - QU;           // curve from x = qx0 to 38
  const qTop = QR - Math.sqrt(QR * QR - QU * QU);
  {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    for (let i = 0; i <= 16; i++) { const u = QU * i / 16; shape.lineTo(u, QR - Math.sqrt(QR * QR - u * u)); }
    shape.lineTo(QU + 3, qTop); shape.lineTo(QU + 3, 0); shape.lineTo(0, 0);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: QW, bevelEnabled: false, curveSegments: 1 });
    geo.translate(0, 0, -QW / 2);
    const qp = add(new THREE.Mesh(geo, M.red)); qp.position.set(qx0, 0, 0);
    colliders.push({ kind: 'qp', x: qx0 + QU / 2, z: 0, hx: QW / 2, hz: QU / 2, ry: Math.PI / 2, c: Math.cos(Math.PI / 2), s: Math.sin(Math.PI / 2), y0: 0, R: QR, U: QU, top: qTop });
    solid(38 + 1.5, 0, 3, QW, 0, 0, qTop);
    // coping rail
    const cop = add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, QW, 8), M.steel)); cop.rotation.x = Math.PI / 2; cop.position.set(38, qTop + 0.02, 0);
  }
  // kicker ramps (wood), rising toward +x
  const kicker = (x, z, ry = 0) => {
    const len = 2.6, wid = 2.2, h = 1.05;
    const shape = new THREE.Shape(); shape.moveTo(0, 0); shape.lineTo(len, h); shape.lineTo(len, 0); shape.lineTo(0, 0);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: wid, bevelEnabled: false }); geo.translate(-len / 2, 0, -wid / 2);
    const k = add(new THREE.Mesh(geo, M.wood)); k.position.set(x, 0, z); k.rotation.y = ry;
    // ramp colliders rise along their local +z; this mesh rises along its local +x
    const cr = ry + Math.PI / 2;
    ramp(x, z, wid, len, cr, 0, h);
  };
  kicker(19, -7); kicker(19, 7); kicker(30.5, -12, Math.PI); kicker(30.5, 12, Math.PI);
  // funbox with a rail
  {
    const fx = 27, fz = 0, fw = 4.4, fd = 3.4, fh = 0.62;
    box(fw, fh, fd, M.concreteDark, fx, 0, fz); solid(fx, fz, fw, fd, 0, 0, fh);
    for (const s of [-1, 1]) {
      const shape = new THREE.Shape(); shape.moveTo(0, 0); shape.lineTo(1.8, fh); shape.lineTo(1.8, 0); shape.lineTo(0, 0);
      const geo = new THREE.ExtrudeGeometry(shape, { depth: fd, bevelEnabled: false }); geo.translate(-0.9, 0, -fd / 2);
      const m = add(new THREE.Mesh(geo, M.yellow)); m.position.set(fx + s * (fw / 2 + 0.9), 0, fz); m.rotation.y = s > 0 ? Math.PI : 0;
      ramp(fx + s * (fw / 2 + 0.9), fz, fd, 1.8, s > 0 ? -Math.PI / 2 : Math.PI / 2, 0, fh);
    }
    const rail = add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, fw + 3.4, 8), M.steel)); rail.rotation.z = Math.PI / 2; rail.position.set(fx, fh + 0.42, fz);
    for (const s of [-1, 1]) { const l = add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.42, 6), M.steel)); l.position.set(fx + s * 1.6, fh + 0.21, fz); }
  }
  // grind rails + ledges
  for (const z of [-17, 17]) {
    const rail = add(new THREE.Mesh(new THREE.BoxGeometry(9, 0.08, 0.08), M.steel)); rail.position.set(24, 0.52, z);
    for (const x of [20.2, 24, 27.8]) { const l = add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 6), M.steel)); l.position.set(x, 0.25, z); }
    solid(24, z, 9, 0.2, 0, 0, 0.56);
    box(7, 0.45, 1.1, M.concrete, 13, 0, z * 0.82, 0); solid(13, z * 0.82, 7, 1.1, 0, 0, 0.45);
  }

  // ---------------------------------------------------------------- container yard (west)
  const CW = 6.1, CH = 2.6, CD = 2.44;
  const ctex = corrugatedTexture();
  const containerMats = [0xd8232f, 0x2c6fd6, 0x3b9b57, 0xf4b63b, 0x6c4ad6].map((c) => toon({ color: c, map: ctex }));
  const container = (x, y, z, ry, ci) => {
    const m = add(new THREE.Mesh(new THREE.BoxGeometry(CW, CH, CD), containerMats[ci % containerMats.length]));
    m.position.set(x, y + CH / 2, z); m.rotation.y = ry;
    solid(x, z, CW, CD, ry, y, y + CH);
  };
  container(-36, 0, -16, Math.PI / 2, 0); container(-33.3, 0, -16, Math.PI / 2, 1); container(-34.6, CH, -16, Math.PI / 2, 2);
  container(-38, 0, -4, 0, 3); container(-38, 0, -1.4, 0, 0); container(-39.6, CH, -2.7, 0.05, 1);
  container(-30, 0, 9, 0.35, 4); container(-37, 0, 14, Math.PI / 2, 2); container(-34.4, 0, 14.6, Math.PI / 2 + 0.1, 3);
  // a long ramp up onto the containers
  {
    const len = 7.5, wid = 2.2, h = CH;
    const shape = new THREE.Shape(); shape.moveTo(0, 0); shape.lineTo(len, h); shape.lineTo(len, 0); shape.lineTo(0, 0);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: wid, bevelEnabled: false }); geo.translate(-len / 2, 0, -wid / 2);
    const m = add(new THREE.Mesh(geo, M.wood)); m.position.set(-30.9, 0, -2.7); m.rotation.y = Math.PI;
    ramp(-30.9, -2.7, wid, len, -Math.PI / 2, 0, h);
  }
  // a crane holding a container high above the yard
  {
    const mast = box(0.8, 16, 0.8, M.yellow, -42, 0, -28); post(-42, -28, 0.5, 16);
    const jib = add(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 18), M.yellow)); jib.position.set(-42, 16, -20);
    const hang = new THREE.Group(); hang.position.set(-42, 15.7, -13); root.add(hang);
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 5, 4), M.black); cable.position.y = -2.5; hang.add(cable);
    const c = new THREE.Mesh(new THREE.BoxGeometry(CW, CH, CD), containerMats[1]); c.position.y = -5 - CH / 2; c.castShadow = true; hang.add(c);
    animated.push((t) => { hang.rotation.y = Math.sin(t * 0.3) * 0.35; hang.rotation.z = Math.sin(t * 0.7) * 0.02; });
  }

  // ---------------------------------------------------------------- the checker bank (south-west)
  {
    const len = 7, wid = 10, h = 3.2;
    const shape = new THREE.Shape(); shape.moveTo(0, 0); shape.lineTo(len, h); shape.lineTo(len + 1.5, h); shape.lineTo(len + 1.5, 0); shape.lineTo(0, 0);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: wid, bevelEnabled: false }); geo.translate(-len / 2, 0, -wid / 2);
    // planar UVs so the checker reads on the slope
    const pos = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + pos.getY(i)) / 2.2, pos.getZ(i) / 2.2);
    const m = add(new THREE.Mesh(geo, M.checker)); m.position.set(-30, 0, 30); m.rotation.y = 0;
    ramp(-30, 30, wid, len, Math.PI / 2, 0, h);
    solid(-30 + len / 2 + 0.75, 30, 1.5, wid, 0, 0, h);
  }

  // ---------------------------------------------------------------- props
  const treeGeo = palmGeometry();
  const palms = [[-22, -6], [-14, 12], [14, -12], [12, 26], [-12, 30], [34, 30], [36, -30], [-26, -30], [22, 36], [-40, 38],
    [-10, -32], [14, -35], [-16, -42], [16, -42], [-44, 20], [44, -16], [0, 40], [-15, -27]];
  palms.forEach(([x, z], i) => {
    const ty = Math.abs(z) > 26 && Math.abs(x) < 18 && z < 0 ? terraceTop : 0;
    const g = new THREE.Group(); g.position.set(x, ty, z); g.rotation.y = i * 1.7; g.scale.setScalar(0.85 + (i % 4) * 0.12); root.add(g);
    const trunk = new THREE.Mesh(treeGeo.trunk, M.trunk); trunk.castShadow = true; g.add(trunk);
    const leaves = new THREE.Mesh(treeGeo.leaves, i % 2 ? M.leaf : M.leafDark); leaves.castShadow = true; g.add(leaves);
    leaves.position.copy(treeGeo.top);
    animated.push((t) => { leaves.rotation.z = Math.sin(t * 0.9 + i) * 0.04; leaves.rotation.x = Math.cos(t * 0.7 + i) * 0.03; });
    post(x, z, 0.32, ty + 9, ty);
    const planter = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, 0.5, 14), M.concreteDark); planter.position.set(x, ty + 0.25, z); planter.receiveShadow = true; root.add(planter);
  });

  // greenery outside the walls
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + 0.11, d = 78 + (i % 3) * 9;
    const g = new THREE.Group(); g.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); g.rotation.y = i * 2.3; g.scale.setScalar(1 + (i % 4) * 0.15); root.add(g);
    const trunk = new THREE.Mesh(treeGeo.trunk, M.trunk); trunk.castShadow = true; g.add(trunk);
    const leaves = new THREE.Mesh(treeGeo.leaves, i % 2 ? M.leaf : M.leafDark); leaves.position.copy(treeGeo.top); g.add(leaves);
  }

  // flag poles with checker banners + bunting between them
  const poleTops = [];
  [[-14, -14], [14, 14], [-14, 14], [14, -14], [-6, 22], [6, 22], [-26, 22], [26, -24]].forEach(([x, z], i) => {
    const h = 7.5;
    box(0.18, h, 0.18, M.steel, x, 0, z); post(x, z, 0.15, h);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 3.4, 6, 1), M.checkerPurple); flag.castShadow = true;
    flag.position.set(x + 0.8, h - 2, z); root.add(flag);
    const base = flag.geometry.attributes.position.array.slice();
    animated.push((t) => {
      const p = flag.geometry.attributes.position;
      for (let k = 0; k < p.count; k++) { const bx = base[k * 3]; p.setZ(k, Math.sin(t * 3 + bx * 2 + i) * 0.12 * (bx + 0.7)); }
      p.needsUpdate = true;
    });
    poleTops.push(new THREE.Vector3(x, h - 0.2, z));
  });
  const flagMats = [C.red, C.cream, C.blue, C.yellow, C.navy].map((c) => toon({ color: c, side: THREE.DoubleSide }, { hatch: false }));
  const bunting = (a, b) => {
    const n = Math.floor(a.distanceTo(b) / 0.9);
    const line = []; for (let i = 0; i <= n; i++) { const p = a.clone().lerp(b, i / n); p.y -= Math.sin(Math.PI * i / n) * 1.4; line.push(p); }
    const curve = new THREE.CatmullRomCurve3(line);
    const string = new THREE.Mesh(new THREE.TubeGeometry(curve, n * 2, 0.02, 4), M.black); string.layers.set(FX_LAYER); root.add(string);
    const tri = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-0.28, 0, 0), new THREE.Vector3(0.28, 0, 0), new THREE.Vector3(0, -0.6, 0)]);
    tri.computeVertexNormals();
    for (let i = 1; i < n; i++) {
      const f = new THREE.Mesh(tri, flagMats[i % flagMats.length]);
      f.position.copy(curve.getPoint(i / n)); f.lookAt(f.position.clone().add(new THREE.Vector3(b.z - a.z, 0, a.x - b.x)));
      root.add(f);
    }
  };
  bunting(poleTops[0], poleTops[3]); bunting(poleTops[3], poleTops[1]); bunting(poleTops[1], poleTops[2]); bunting(poleTops[2], poleTops[0]);
  bunting(poleTops[4], poleTops[5]);

  // lamp posts
  for (const [x, z] of [[-20, 0], [20, -26], [-8, 36], [8, 36], [40, 22], [-40, -36]]) {
    box(0.22, 6, 0.22, M.navy, x, 0, z); post(x, z, 0.16, 6);
    const head = add(new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.3, 0.5), M.navy)); head.position.set(x + 0.45, 6, z);
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.35), flat({ color: 0xfff3c4 })); bulb.position.set(x + 0.45, 5.84, z); root.add(bulb);
  }
  // benches + cones + hydrants
  for (const [x, z, r] of [[-8, 14, 0], [8, 14, 0], [-20, -10, Math.PI / 2], [20, 40, 0]]) {
    box(2.4, 0.45, 0.7, M.wood, x, 0, z, r); solid(x, z, 2.4, 0.7, r, 0, 0.45);
  }
  const coneGeo = new THREE.ConeGeometry(0.28, 0.75, 12);
  for (const [x, z] of [[16, 3], [16.8, 4.6], [33, -4], [33, 4], [-24, 6], [-23, 7.4], [5, 30], [-26, -20]]) {
    const c = add(new THREE.Mesh(coneGeo, toon({ color: 0xff7a1a }))); c.position.set(x, 0.375, z);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.12, 12), M.white); band.position.set(x, 0.42, z); root.add(band);
  }
  // paint splats on the ground (on layer 0 so they get ink edges)
  const splats = [[6, 12, 9, '#3d2bff', 1], [-9, -4, 7, '#3d2bff', 2], [22, 2, 10, '#3d2bff', 3], [-16, 22, 8, '#d8232f', 4], [-32, -8, 7, '#3d2bff', 5], [-22, -15, 9, '#3d2bff', 6], [30, 24, 6, '#f4b63b', 7]];
  splats.forEach(([x, z, s, col, seed], i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), toon({ map: splatTexture(col, seed), transparent: true, alphaTest: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }, { hatch: false }));
    m.rotation.x = -Math.PI / 2; m.rotation.z = i * 1.3; m.position.set(x, z < -20 && z > -40 ? terraceTop + 0.01 : 0.01, z);
    m.receiveShadow = true; m.renderOrder = 1; root.add(m);
  });

  // ---------------------------------------------------------------- skyline, hills, clouds
  const bTex = [windowsTexture(1), windowsTexture(2), windowsTexture(3)];
  const bCols = [0xbcd8f2, 0xa9c6ea, 0xd6e4f2, 0x9fb7e3, 0xc8dcef];
  const r = rng(42);
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * Math.PI * 2 + r() * 0.12, d = 200 + r() * 130;
    const w = 14 + r() * 24, h = 16 + r() * (i % 5 === 0 ? 120 : 55), dd = 12 + r() * 18;
    const t = bTex[i % 3].clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(Math.round(w / 10), Math.round(h / 22)); t.needsUpdate = true;
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, dd), toon({ color: bCols[i % bCols.length], map: t }, { hatch: false }));
    b.position.set(Math.cos(a) * d, h / 2, Math.sin(a) * d); b.rotation.y = -a; root.add(b);
  }
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.3, d = 330;
    const hill = new THREE.Mesh(new THREE.SphereGeometry(70 + r() * 40, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), toon({ color: i % 2 ? 0x9ccf7a : 0x86c06d }, { hatch: false }));
    hill.scale.y = 0.35 + r() * 0.2; hill.position.set(Math.cos(a) * d, -2, Math.sin(a) * d); root.add(hill);
  }
  const cloudMat = toon({ color: 0xffffff }, { hatch: false });
  const puff = new THREE.IcosahedronGeometry(1, 2);
  for (let i = 0; i < 16; i++) {
    const g = new THREE.Group();
    const n = 4 + Math.floor(r() * 4);
    for (let k = 0; k < n; k++) {
      const m = new THREE.Mesh(puff, cloudMat);
      const s = 5 + r() * 7; m.scale.set(s * 1.3, s * 0.8, s);
      m.position.set((k - n / 2) * 7 + r() * 3, r() * 4, r() * 6);
      g.add(m);
    }
    const a = r() * Math.PI * 2, d = 140 + r() * 160;
    g.position.set(Math.cos(a) * d, 55 + r() * 45, Math.sin(a) * d);
    g.lookAt(0, g.position.y, 0);
    root.add(g);
    const spd = 0.4 + r() * 0.6;
    animated.push((t, dt) => { g.position.x += dt * spd; if (g.position.x > 320) g.position.x = -320; });
  }

  // ---------------------------------------------------------------- the lobby stage (on the terrace)
  // You stand on the glowing pad before a fight; the pads beside it are for friends.
  // It faces south, so behind your fighter you see the plaza, the Ring and the FIT FIGHT arch.
  const stage = { pos: new THREE.Vector3(7, terraceTop + 0.14, -26.2), pads: [], yaw: Math.PI, dir: -1 };
  const glowTex = canvasTexture(256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(150,240,255,1)'); gr.addColorStop(0.35, 'rgba(110,210,255,0.55)'); gr.addColorStop(1, 'rgba(110,200,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  const padMat = toon({ color: 0xe8ecf6 }, { hatch: false });
  const stageFx = new THREE.Group(); root.add(stageFx);
  const pad = (x, z, r, main) => {
    const base = add(new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.08, 0.14, 48), padMat));
    base.position.set(x, terraceTop + 0.07, z);
    const top = new THREE.Mesh(new THREE.CircleGeometry(r * 0.9, 48), flat({ color: main ? 0x8ff0ff : 0xd5ddf0 }));
    top.rotation.x = -Math.PI / 2; top.position.set(x, terraceTop + 0.143, z); root.add(top);
    post(x, z, r, terraceTop + 0.14, terraceTop);
    if (main) {
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(r * 4.4, r * 4.4), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
      glow.rotation.x = -Math.PI / 2; glow.position.set(x, terraceTop + 0.16, z); glow.layers.set(FX_LAYER); stageFx.add(glow);
      animated.push((t) => { glow.material.opacity = 0.75 + Math.sin(t * 2.2) * 0.2; });
    } else stage.pads.push(new THREE.Vector3(x, terraceTop + 0.14, z));
  };
  const S = stage.pos;
  pad(S.x, S.z, 0.85, true);
  pad(S.x + 2.3, S.z + 0.7, 0.7, false); pad(S.x - 2.3, S.z + 0.7, 0.7, false); pad(S.x - 4.4, S.z + 1.5, 0.7, false);
  // sparkles drifting up around the stage
  const starTex = canvasTexture(64, 64, (g, w, h) => {
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,250,220,1)'); gr.addColorStop(0.25, 'rgba(255,220,140,0.8)'); gr.addColorStop(1, 'rgba(255,200,120,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,240,0.95)'; g.fillRect(30, 4, 4, 56); g.fillRect(4, 30, 56, 4);
  });
  const sparks = [];
  for (let i = 0; i < 34; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    s.layers.set(FX_LAYER);
    const sp = { s, a: Math.random() * Math.PI * 2, r: 0.8 + Math.random() * 5.5, y: Math.random() * 4, v: 0.15 + Math.random() * 0.35, k: 0.06 + Math.random() * 0.12, ph: Math.random() * 7 };
    sparks.push(sp); stageFx.add(s);
  }
  animated.push((t, dt) => {
    if (!stageFx.visible) return;
    for (const p of sparks) {
      p.y += p.v * dt; if (p.y > 4.5) p.y = 0;
      p.s.position.set(stage.pos.x + Math.cos(p.a + t * 0.05) * p.r, stage.pos.y + p.y, stage.pos.z + 0.5 + Math.sin(p.a + t * 0.05) * p.r * 0.6);
      const tw = 0.5 + 0.5 * Math.sin(t * 3 + p.ph);
      p.s.scale.setScalar(p.k * (0.6 + tw));
      p.s.material.opacity = Math.min(1, p.y * 2) * (1 - p.y / 4.5) * (0.5 + 0.5 * tw);
    }
  });
  stage.fx = stageFx;

  // spawn points around the plaza (on the ground, facing the Ring)
  const spawns = [[0, 22], [10, 20], [-10, 20], [18, 10], [-18, 10], [18, -6], [-18, -6], [8, 30], [-8, 30]].map(([x, z]) => ({ x, z, yaw: Math.atan2(-x, -z) }));

  return {
    root, colliders, spawns, terraceTop, stage,
    update(t, dt) { for (const f of animated) f(t, dt); },
  };
}

// a curved palm: tapered trunk along a bend + a crown of drooping fronds
function palmGeometry() {
  const pts = [];
  for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(new THREE.Vector3(Math.sin(t * 1.2) * 1.4, t * 8.2, 0)); }
  const curve = new THREE.CatmullRomCurve3(pts);
  const trunk = new THREE.TubeGeometry(curve, 16, 0.28, 8);
  // taper + ring bumps
  const p = trunk.attributes.position;
  const centre = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    const seg = Math.floor(i / 9) / 16;
    curve.getPoint(seg, centre);
    const v = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i)).sub(centre);
    const k = (1.15 - seg * 0.45) * (1 + 0.08 * Math.sin(seg * 60));
    p.setXYZ(i, centre.x + v.x * k, centre.y + v.y * k, centre.z + v.z * k);
  }
  trunk.computeVertexNormals();
  const top = curve.getPoint(1);
  const fronds = [];
  for (let i = 0; i < 9; i++) {
    const g = new THREE.PlaneGeometry(1, 1, 8, 2);
    const q = g.attributes.position;
    for (let k = 0; k < q.count; k++) {
      const u = q.getX(k) + 0.5, v = q.getY(k);           // u along the frond, v across
      const len = 4.2, width = Math.sin(Math.PI * Math.min(u * 1.1, 1)) * 0.75;
      q.setXYZ(k, u * len, -u * u * 2.2 + Math.abs(v) * 0.4, v * width);
    }
    g.rotateY((i / 9) * Math.PI * 2 + (i % 2) * 0.2);
    g.rotateX((i % 3 - 1) * 0.1);
    g.computeVertexNormals();
    fronds.push(g);
  }
  const coco = new THREE.SphereGeometry(0.28, 8, 6);
  for (let i = 0; i < 3; i++) { const c = coco.clone(); c.translate(Math.cos(i * 2.1) * 0.35, -0.3, Math.sin(i * 2.1) * 0.35); fronds.push(c); }
  const leaves = mergeGeometries(fronds.map((g) => (g.index ? g.toNonIndexed() : g)).map((g) => { g.deleteAttribute('uv'); return g; }));
  return { trunk, leaves, top };
}
