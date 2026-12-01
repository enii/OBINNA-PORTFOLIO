// Fit Fight — fighters: the rigged CLO character, dressed in a chosen "fit" (colourway),
// toon shaded, and animated procedurally (idle, guard, walk, run, jump, punch, kick, hit, KO, emotes).
import * as THREE from '../../assets/js/vendor/three/three.module.min.js';
import { GLTFLoader } from '../../assets/js/vendor/three/GLTFLoader.js';
import { toon, FX_LAYER } from './render.js';

// The colourways. main = the jacket and trousers, trim = cuffs, collar and hem.
export const FITS = [
  { id: 'racer', name: 'Racer Navy', main: 0x3b4166, trim: 0x171b30 },
  { id: 'sun', name: 'Sun Yellow', main: 0xf2a537, trim: 0xd77f16 },
  { id: 'bone', name: 'Bone', main: 0xe9e1cc, trim: 0x343747 },
  { id: 'ice', name: 'Ice Blue', main: 0x9fd0ee, trim: 0x2f57b0 },
  { id: 'blackout', name: 'Blackout', main: 0x1b1b20, trim: 0x34343e },
  { id: 'moss', name: 'Moss', main: 0x627f3d, trim: 0x2d3d1c },
];

export const MOVES = {
  punch: { dur: 0.36, hitAt: 0.12, range: 1.35, arc: 0.85, dmg: 9, push: 4.5 },
  kick: { dur: 0.56, hitAt: 0.24, range: 1.7, arc: 0.7, dmg: 16, push: 8.5 },
  hit: { dur: 0.45 },
  wave: { dur: 1.8 },
  flex: { dur: 1.6 },
};

let template = null;
const shared = {};

export async function loadFighter(url, onProgress) {
  const gltf = await new GLTFLoader().loadAsync(url, onProgress);
  template = gltf.scene;
  // find the materials by role
  const fabrics = [];
  template.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material, part = m.userData.part;
    if (part === 'skin' && !shared.skin) shared.skin = toon({ map: m.map, side: THREE.DoubleSide }, { rim: true, hatch: false });
    if (part === 'print') {
      shared[m.name] = shared[m.name] || toon({
        map: m.map, transparent: true, depthWrite: false, side: THREE.DoubleSide,
        polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      }, { rim: true, hatch: false });
    }
    if (part === 'fabric' && !fabrics.includes(m)) fabrics.push(m);
  });
  // the lighter fabric is the main body colour, the darker one the trim
  fabrics.sort((a, b) => b.color.getHSL({}).l - a.color.getHSL({}).l);
  fabrics.forEach((m, i) => { m.userData.role = i === 0 ? 'main' : 'trim'; });
  return template;
}

function cloneRig(src) {
  const clone = src.clone(true);
  const bones = {};
  clone.traverse((o) => { if (o.isBone) bones[o.name] = o; });
  let skeleton = null;
  clone.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    if (!skeleton) skeleton = new THREE.Skeleton(o.skeleton.bones.map((b) => bones[b.name]), o.skeleton.boneInverses);
    o.bind(skeleton, o.bindMatrix);
    o.frustumCulled = false;
  });
  return { clone, bones };
}

// ---------------------------------------------------------------- poses
const BONES = ['Hips', 'Spine', 'Chest', 'Neck', 'Head',
  'ShoulderL', 'UpperArmL', 'LowerArmL', 'HandL', 'FingersL', 'ShoulderR', 'UpperArmR', 'LowerArmR', 'HandR', 'FingersR',
  'UpperLegL', 'LowerLegL', 'FootL', 'UpperLegR', 'LowerLegR', 'FootR'];
const NB = BONES.length;
const BI = Object.fromEntries(BONES.map((n, i) => [n, i]));

class Pose {
  constructor() { this.r = new Float32Array(NB * 3); this.hipY = 0; }
  zero() { this.r.fill(0); this.hipY = 0; return this; }
  set(n, x, y, z) { const i = BI[n] * 3; this.r[i] = x; this.r[i + 1] = y; this.r[i + 2] = z; return this; }
  add(n, x, y, z) { const i = BI[n] * 3; this.r[i] += x; this.r[i + 1] += y; this.r[i + 2] += z; return this; }
  lerp(o, w, mask) {
    if (w <= 0) return this;
    for (let b = 0; b < NB; b++) {
      if (mask && !mask[b]) continue;
      for (let k = 0; k < 3; k++) { const i = b * 3 + k; this.r[i] += (o.r[i] - this.r[i]) * w; }
    }
    this.hipY += (o.hipY - this.hipY) * w;
    return this;
  }
}
const ease = (t) => t * t * (3 - 2 * t);
const env = (t, a, b, c, d) => (t < a ? 0 : t < b ? ease((t - a) / (b - a)) : t < c ? 1 : t < d ? 1 - ease((t - c) / (d - c)) : 0);
const fist = (p, s, k = 1) => p.set('Fingers' + s, 0, 0, (s === 'L' ? -1.55 : 1.55) * k);
const mask = (names) => { const m = new Uint8Array(NB); names.forEach((n) => { m[BI[n]] = 1; }); return m; };
const UPPER = mask(['Spine', 'Chest', 'Neck', 'Head', 'ShoulderL', 'UpperArmL', 'LowerArmL', 'HandL', 'FingersL', 'ShoulderR', 'UpperArmR', 'LowerArmR', 'HandR', 'FingersR']);

function poseIdle(p, t, guard) {
  const br = Math.sin(t * 1.9);
  p.add('Chest', br * 0.025, 0, 0).add('Head', -br * 0.02, Math.sin(t * 0.4) * 0.12, 0);
  p.set('UpperArmL', br * 0.03, 0, -0.06).set('UpperArmR', br * 0.03, 0, 0.06);
  p.set('LowerArmL', -0.12, 0, 0).set('LowerArmR', -0.12, 0, 0);
  p.set('FingersL', 0, 0, -0.35).set('FingersR', 0, 0, 0.35);
  if (guard > 0) {
    const g = new Pose(), bob = Math.sin(t * 6.5);
    g.set('UpperArmL', -0.55, 0, -0.32).set('LowerArmL', -2.0, 0.2, 0).set('HandL', 0, 0, 0.2);
    g.set('UpperArmR', -0.75, 0, 0.32).set('LowerArmR', -2.05, -0.2, 0).set('HandR', 0, 0, -0.2);
    fist(g, 'L'); fist(g, 'R');
    g.set('Spine', 0.08, 0.35, 0).set('Chest', 0.04, 0.1, 0).set('Head', 0.05, -0.42, 0);
    g.set('UpperLegL', -0.3, 0.3, 0.05).set('LowerLegL', 0.38, 0, 0).set('FootL', -0.1, 0, 0);
    g.set('UpperLegR', 0.12, 0.3, -0.04).set('LowerLegR', 0.32, 0, 0).set('FootR', -0.2, 0, 0);
    g.hipY = -0.06 + bob * 0.018;
    p.lerp(g, guard);
  }
}

function poseLocomotion(p, ph, speed) {
  const walk = Math.min(1, speed / 2.6), run = Math.max(0, Math.min(1, (speed - 3.4) / 3.2));
  const s = Math.sin(ph), c = Math.cos(ph);
  const A = 0.45 + 0.35 * run, B = 0.3 + 0.65 * run;
  const l = new Pose();
  l.set('UpperLegL', -s * A - 0.1 * run, 0, 0).set('UpperLegR', s * A - 0.1 * run, 0, 0);
  l.set('LowerLegL', 0.12 + (0.55 + 0.85 * run) * Math.max(0, c), 0, 0).set('LowerLegR', 0.12 + (0.55 + 0.85 * run) * Math.max(0, -c), 0, 0);
  l.set('FootL', -0.25 * Math.max(0, c), 0, 0).set('FootR', -0.25 * Math.max(0, -c), 0, 0);
  l.set('UpperArmL', s * B, 0, -0.1 - 0.1 * run).set('UpperArmR', -s * B, 0, 0.1 + 0.1 * run);
  l.set('LowerArmL', -0.3 - 1.0 * run - Math.max(0, -s) * 0.3, 0, 0).set('LowerArmR', -0.3 - 1.0 * run - Math.max(0, s) * 0.3, 0, 0);
  l.set('FingersL', 0, 0, -0.5 - run).set('FingersR', 0, 0, 0.5 + run);
  l.set('Spine', 0.04 + 0.22 * run, s * (0.1 + 0.08 * run), 0).set('Chest', 0, s * 0.05, 0);
  l.set('Head', -0.05 - 0.15 * run, -s * 0.12, 0);
  l.hipY = (Math.abs(c) - 0.6) * (0.03 + 0.05 * run) - 0.03 * run;
  p.lerp(l, walk);
}

function poseAir(p, vy) {
  const a = new Pose();
  const up = Math.max(-1, Math.min(1, vy / 6));
  a.set('UpperLegL', -0.75, 0, 0.05).set('LowerLegL', 1.1, 0, 0).set('FootL', -0.2, 0, 0);
  a.set('UpperLegR', -0.15 - 0.2 * up, 0, -0.05).set('LowerLegR', 0.55, 0, 0).set('FootR', -0.1, 0, 0);
  a.set('UpperArmL', -0.4 - 0.4 * up, 0, 0.75).set('UpperArmR', -0.2 - 0.4 * up, 0, -0.75);
  a.set('LowerArmL', -0.6, 0, 0).set('LowerArmR', -0.6, 0, 0);
  a.set('Spine', 0.1 * up, 0, 0).set('Head', -0.15 * up, 0, 0);
  return a;
}

function posePunch(t, side) {
  const p = new Pose();
  const S = side, O = side === 'R' ? 'L' : 'R', sg = side === 'R' ? 1 : -1;
  const wind = env(t, 0, 0.06, 0.06, 0.1), strike = env(t, 0.05, 0.12, 0.2, 0.34);
  p.set('UpperArm' + S, -0.4 * wind - 1.5 * strike, 0, sg * (0.25 * wind + 0.12 * strike));
  p.set('LowerArm' + S, -1.6 * wind - 0.05 * strike - 1.9 * (1 - strike) * (1 - wind) * 0.7, 0, 0);
  fist(p, S);
  p.set('UpperArm' + O, -0.65, 0, -sg * 0.3).set('LowerArm' + O, -2.0, 0, 0); fist(p, O);
  p.set('Spine', 0.12 * strike, sg * (0.5 * strike - 0.2 * wind), 0).set('Chest', 0, sg * 0.25 * strike, 0);
  p.set('Head', 0.05, -sg * 0.55 * strike, 0);
  p.set('UpperLegL', -0.35, 0, 0).set('LowerLegL', 0.3, 0, 0).set('UpperLegR', 0.25, 0, 0).set('LowerLegR', 0.25, 0, 0);
  p.hipY = -0.05;
  return p;
}

function poseKick(t) {
  const p = new Pose();
  const lift = env(t, 0, 0.12, 0.38, 0.54), ext = env(t, 0.12, 0.22, 0.28, 0.4);
  p.set('UpperLegR', -1.6 * lift, 0, -0.05).set('LowerLegR', 1.7 * lift * (1 - ext) + 0.08 * ext, 0, 0).set('FootR', 0.6 * ext, 0, 0);
  p.set('UpperLegL', 0.12 * lift, 0, 0).set('LowerLegL', 0.2 * lift, 0, 0);
  p.set('Spine', -0.3 * lift, -0.15 * lift, 0).set('Head', 0.25 * lift, 0.1, 0);
  p.set('UpperArmL', -0.4, 0, 0.7 * lift).set('UpperArmR', 0.3, 0, -0.9 * lift);
  p.set('LowerArmL', -1.2, 0, 0).set('LowerArmR', -0.8, 0, 0); fist(p, 'L'); fist(p, 'R');
  return p;
}

function poseHit(t) {
  const p = new Pose(), w = env(t, 0, 0.04, 0.12, 0.45);
  p.set('Spine', -0.4 * w, 0.15 * w, 0).set('Chest', -0.15 * w, 0, 0).set('Head', -0.4 * w, 0.2 * w, 0);
  p.set('UpperArmL', -0.3 * w, 0, 0.8 * w).set('UpperArmR', -0.4 * w, 0, -0.7 * w);
  p.set('LowerArmL', -0.9 * w, 0, 0).set('LowerArmR', -0.7 * w, 0, 0);
  p.set('UpperLegL', 0.15 * w, 0, 0).set('LowerLegL', 0.35 * w, 0, 0);
  p.hipY = -0.06 * w;
  return p;
}

function poseWave(t) {
  const p = new Pose(), w = env(t, 0, 0.25, 1.45, 1.8);
  p.set('UpperArmR', -0.2 * w, 0, -2.55 * w).set('LowerArmR', 0, 0, (-0.6 + Math.sin(t * 13) * 0.45) * w);
  p.set('Head', 0, -0.2 * w, 0.1 * w).set('Spine', 0, 0, -0.05 * w);
  return p;
}

function poseFlex(t) {
  // show the fit off: double biceps, chin up
  const p = new Pose(), w = env(t, 0, 0.2, 1.3, 1.6);
  p.set('UpperArmL', -0.25 * w, 0, 1.35 * w).set('LowerArmL', -0.3 * w, 0, 1.6 * w).set('HandL', 0, 0, 0.3 * w);
  p.set('UpperArmR', -0.25 * w, 0, -1.35 * w).set('LowerArmR', -0.3 * w, 0, -1.6 * w).set('HandR', 0, 0, -0.3 * w);
  fist(p, 'L', w); fist(p, 'R', w);
  p.set('Head', -0.2 * w, 0, 0).set('Chest', -0.1 * w, 0, 0);
  p.set('UpperLegL', 0, 0, 0.12 * w).set('UpperLegR', 0, 0, -0.12 * w);
  return p;
}

// ---------------------------------------------------------------- the fighter
export class Fighter {
  constructor({ name = 'Fighter', fit = 0, isLocal = false } = {}) {
    const { clone, bones } = cloneRig(template);
    this.root = new THREE.Group();
    this.model = clone;
    this.root.add(clone);
    this.bones = bones;
    this.rest = {};
    for (const n of BONES) this.rest[n] = bones[n].position.clone();
    this.mats = { main: toon({ color: 0xffffff }, { rim: true }), trim: toon({ color: 0xffffff }, { rim: true }) };
    clone.traverse((o) => {
      if (!o.isMesh) return;
      const m = o.material, part = m.userData.part;
      o.castShadow = part !== 'print'; o.receiveShadow = true;
      if (part === 'skin') o.material = shared.skin;
      else if (part === 'print') { o.material = shared[m.name]; o.renderOrder = 2; }
      else o.material = this.mats[m.userData.role] || this.mats.main;
    });
    this.isLocal = isLocal;
    this.name = name;
    this.hp = 100;
    this.setFit(fit);

    this.pose = new Pose(); this.cur = new Pose();
    this.t = Math.random() * 10; this.phase = 0; this.speed = 0; this.air = 0; this.airT = 0;
    this.guard = 0; this.guardT = 0;
    this.action = null; this.actionT = 0; this.combo = 0; this.koT = -1;
    this.vy = 0; this.grounded = true;

    this.tag = makeTag();
    this.tag.sprite.position.y = 2.2;
    this.root.add(this.tag.sprite);
    this.tag.sprite.visible = !isLocal;          // your own name sits in the HUD instead
    this.drawTag();
  }

  setFit(i) {
    this.fit = ((i % FITS.length) + FITS.length) % FITS.length;
    const f = FITS[this.fit];
    this.mats.main.color.setHex(f.main);
    this.mats.trim.color.setHex(f.trim);
  }

  setName(n) { this.name = n; this.drawTag(); }
  setHp(hp) { if (Math.round(hp) !== Math.round(this.hp)) { this.hp = hp; this.drawTag(); } else this.hp = hp; }
  drawTag() { this.tag.draw(this.name, this.hp, this.isLocal); }

  /** start an action: 'punch' | 'kick' | 'hit' | 'wave' | 'flex' */
  play(action) {
    if (this.koT >= 0) return false;
    if (this.action && (this.action === 'punch' || this.action === 'kick') && action !== 'hit' && this.actionT < MOVES[this.action].dur * 0.7) return false;
    if (action === 'punch') this.combo++;
    this.action = action; this.actionT = 0; this.actionSide = this.combo % 2 ? 'R' : 'L';
    if (action === 'punch' || action === 'kick' || action === 'hit') this.guardT = 2.5;
    return true;
  }
  ko() { this.koT = 0; this.action = null; }
  revive() { this.koT = -1; this.hp = 100; this.drawTag(); }
  get busy() { return this.koT >= 0 || ((this.action === 'punch' || this.action === 'kick') && this.actionT < MOVES[this.action].dur * 0.8); }

  /** speed: horizontal m/s; grounded; vy: vertical velocity */
  update(dt, speed, grounded, vy) {
    this.t += dt;
    this.speed += (speed - this.speed) * Math.min(1, dt * 10);
    this.airT = grounded ? 0 : this.airT + dt;
    const airTarget = !grounded && this.airT > 0.06 ? 1 : 0;
    this.air += (airTarget - this.air) * Math.min(1, dt * (airTarget ? 10 : 16));
    const stride = 1.5 + this.speed * 0.17;
    this.phase += dt * Math.PI * 2 * (this.speed / stride);
    if (this.guardT > 0) this.guardT -= dt;
    const g = this.guardT > 0 && this.speed < 1.5 ? 1 : 0;
    this.guard += (g - this.guard) * Math.min(1, dt * 6);

    const p = this.pose.zero();
    poseIdle(p, this.t, this.guard);
    poseLocomotion(p, this.phase, this.speed);
    if (this.air > 0.01) p.lerp(poseAir(p, vy), this.air);

    let k = 16;
    if (this.action) {
      this.actionT += dt;
      const mv = MOVES[this.action];
      if (this.actionT >= mv.dur) this.action = null;
      else {
        const t = this.actionT;
        if (this.action === 'punch') { p.lerp(posePunch(t, this.actionSide), 1, this.speed > 1.5 ? UPPER : null); k = 30; }
        else if (this.action === 'kick') { p.lerp(poseKick(t), 1); k = 26; }
        else if (this.action === 'hit') { p.lerp(poseHit(t), 1); k = 30; }
        else if (this.action === 'wave') p.lerp(poseWave(t), 1, UPPER);
        else if (this.action === 'flex') p.lerp(poseFlex(t), 1, UPPER);
      }
    }
    // knocked out: fall flat on the back
    let fall = 0;
    if (this.koT >= 0) {
      this.koT += dt;
      fall = ease(Math.min(1, this.koT / 0.45));
      const ko = new Pose();
      ko.set('UpperArmL', -0.2, 0, 1.3).set('UpperArmR', -0.4, 0, -1.2).set('LowerArmL', -0.3, 0, 0).set('LowerArmR', -0.5, 0, 0);
      ko.set('UpperLegL', -0.2, 0, 0.15).set('LowerLegL', 0.4, 0, 0).set('UpperLegR', 0.05, 0, -0.1).set('Head', -0.3, 0.5, 0);
      p.lerp(ko, fall);
    }
    this.model.rotation.x = -fall * Math.PI / 2 * 0.96;
    this.model.position.y = fall * 0.18;
    this.model.position.z = -fall * 0.15;

    // ease the skeleton toward the target pose
    const a = 1 - Math.exp(-dt * k);
    this.cur.lerp(p, a);
    const r = this.cur.r;
    for (let b = 0; b < NB; b++) {
      const bone = this.bones[BONES[b]];
      bone.rotation.set(r[b * 3], r[b * 3 + 1], r[b * 3 + 2]);
    }
    this.bones.Hips.position.y = this.rest.Hips.y + this.cur.hipY;
    this.tag.sprite.position.y = 2.2 - fall * 1.6;
  }

  dispose() {
    this.root.removeFromParent();
    this.tag.texture.dispose();
    this.tag.sprite.material.dispose();
    this.mats.main.dispose(); this.mats.trim.dispose();
  }
}

function makeTag() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const g = c.getContext('2d');
  const texture = new THREE.CanvasTexture(c); texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, depthTest: true, depthWrite: false, transparent: true }));
  sprite.scale.set(1.9, 0.475, 1);
  sprite.layers.set(FX_LAYER);
  sprite.renderOrder = 10;
  return {
    sprite, texture,
    draw(name, hp, me) {
      g.clearRect(0, 0, 512, 128);
      g.font = '800 54px "FF Display", "Arial Black", sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      const w = Math.min(470, g.measureText(name).width + 50);
      g.fillStyle = me ? 'rgba(216,35,47,0.92)' : 'rgba(29,24,56,0.85)';
      roundRect(g, 256 - w / 2, 6, w, 70, 34); g.fill();
      g.fillStyle = '#ffffff'; g.fillText(name, 256, 44, 440);
      // health bar
      g.fillStyle = 'rgba(29,24,56,0.8)'; roundRect(g, 136, 88, 240, 26, 13); g.fill();
      g.fillStyle = hp > 50 ? '#7be07b' : hp > 25 ? '#f4b63b' : '#ff4d4d';
      if (hp > 0) { roundRect(g, 140, 92, 232 * Math.max(0.06, hp / 100), 18, 9); g.fill(); }
      texture.needsUpdate = true;
    },
  };
}
function roundRect(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
