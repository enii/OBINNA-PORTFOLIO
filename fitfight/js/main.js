// Fit Fight — the game: loads everything, runs the lobby, then the loop.
import * as THREE from '../../assets/js/vendor/three/three.module.min.js';
import { createRenderer, createSun, createSky, Outline, LOOK, LOOKS, applyLook, FX_LAYER } from './render.js';
import { buildWorld } from './world.js';
import { loadFighter, Fighter, FITS, MOVES } from './fighter.js';
import { Actor, Bot, strikeTargets, pickBotFits, RUN, WALK } from './actors.js';
import { Controls } from './controls.js';
import { Net } from './net.js';
import * as sfx from './sfx.js';

const $ = (s) => document.querySelector(s);
const ui = {
  canvas: $('#game'), loading: $('#loading'), bar: $('#loadBar'), lobby: $('#lobby'), hud: $('#hud'),
  name: $('#name'), fits: $('#fits'), fitName: $('#fitName'), play: $('#play'), online: $('#online'), onlineText: $('#onlineText'),
  hp: $('#hpFill'), hpName: $('#hpName'), kos: $('#kos'), toast: $('#toasts'), hint: $('#hint'),
  sound: $('#sound'), full: $('#full'), menu: $('#menu'), help: $('#help'), helpClose: $('#helpClose'),
  stick: $('#stick'), knob: $('#knob'), buttons: [...document.querySelectorAll('[data-act]')], ko: $('#koBanner'),
  lonline: $('#lonline'), lonlineText: $('#lonlineText'), lsound: $('#lsound'), tabPlay: $('#tabPlay'), tabWardrobe: $('#tabWardrobe'), tabHow: $('#tabHow'),
  featured: $('#featured'), featuredArt: $('#featuredArt'), featuredName: $('#featuredName'), featuredCta: $('#featuredCta'),
  modeFit: $('#modeFit'), modeFitDot: $('#modeFitDot'), plate: $('#plate'), plateLvl: $('#plateLvl'), plateName: $('#plateName'),
  invites: [...document.querySelectorAll('.invite')], lvl: $('#lvl'), lvlNum: $('#lvlNum'), lvlRing: $('#lvlRing'),
  wardrobe: $('#wardrobe'), wardClose: $('#wardClose'), wipe: $('#wipe'), wipeWord: $('#wipeWord'), toLobby: $('#toLobby'),
};
const SOLO = !!window.FF_SOLO;             // the claude.ai artifact can't open peer-to-peer connections
const SEARCH = new URLSearchParams(location.search);
const TEST = SEARCH.has('test');           // headless screenshots: fixed seed, no network

// ---------------------------------------------------------------- setup
const lowPower = matchMedia('(pointer: coarse)').matches;
const renderer = createRenderer(ui.canvas, { lowPower });
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(LOOK.fog, 80, 430);
const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 1200);
camera.layers.enable(FX_LAYER);
const sun = createSun(scene, lowPower ? 1024 : 2048);
const sky = createSky(scene);
const lookRefs = { sky, fog: scene.fog, sun };
const outline = new Outline(renderer);

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w / h < 0.8 ? 68 : 55;
  camera.updateProjectionMatrix();
  outline.setSize(w, h, renderer.getPixelRatio());
}
addEventListener('resize', resize);
resize();

async function loadAssets() {
  const progress = { glb: 0, rest: 0 };
  const show = () => { ui.bar.style.transform = `scaleX(${0.15 + 0.85 * (progress.glb * 0.85 + progress.rest * 0.15)})`; };
  const font = new FontFace('FF Display', 'url(../assets/fonts/TomatoGrotesk-ExtraBoldSlanted.otf)', { weight: '800' });
  const tl = new THREE.TextureLoader();
  // the graphics have transparent backgrounds: print them onto jacket-navy board
  const tex = (u) => tl.loadAsync(u).then((t) => {
    const img = t.image, c = document.createElement('canvas');
    c.width = img.width; c.height = img.height;
    const g = c.getContext('2d');
    g.fillStyle = '#2b2f4d'; g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0);
    const out = new THREE.CanvasTexture(c);
    out.colorSpace = THREE.SRGBColorSpace; out.anisotropy = 8;
    t.dispose();
    return out;
  });
  const [, racer, spikes] = await Promise.all([
    font.load().then((f) => document.fonts.add(f)).catch(() => {}),
    tex('assets/racer.webp'), tex('assets/spikes.webp'),
    loadFighter('assets/fighter.glb', (e) => { if (e.total) { progress.glb = e.loaded / e.total; show(); } }),
  ]).finally(() => { progress.rest = 1; show(); });
  return { racer, spikes };
}

// ---------------------------------------------------------------- state
let world, me, net;
const bots = [];
const remotes = new Map();       // id -> { a: Actor, target, vel, seq, last }
const fx = [];
let mode = 'loading';            // loading | lobby | play
let lobbyYaw = 0, lastDrag = -99, nextEmote = 4, switching = false, hintTimer = 0;
let camYaw = 0, camPitch = 0.32, camDist = 5.6, camShake = 0;
const camTarget = new THREE.Vector3();
let controls;
const store = {
  get(k, d) { try { return localStorage.getItem('ff-' + k) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('ff-' + k, v); } catch { /* private window */ } },
};

// ---------------------------------------------------------------- level: one level for every 3 KOs you've ever landed
let totalKos = +store.get('kos-total', 0) || 0;
const levelOf = (k) => 1 + Math.floor(k / 3);
function updateLevel() {
  const lvl = levelOf(totalKos), into = totalKos % 3;
  ui.lvlNum.textContent = lvl; ui.plateLvl.textContent = lvl;
  ui.lvlRing.style.strokeDashoffset = 163.4 * (1 - into / 3);
  ui.lvl.title = `Level ${lvl}: ${3 - into} more KO${3 - into === 1 ? '' : 's'} to level ${lvl + 1}`;
  ui.lvl.setAttribute('aria-label', ui.lvl.title);
}
function addKo() {
  const before = levelOf(totalKos);
  me.kos++; totalKos++; store.set('kos-total', totalKos);
  updateHud(); updateLevel();
  if (levelOf(totalKos) > before) setTimeout(() => toast(`Level ${levelOf(totalKos)}!`, 'ko'), 900);
}

// ---------------------------------------------------------------- effects
const burstTex = {};
function burstTexture(word, color) {
  const key = word + color;
  if (burstTex[key]) return burstTex[key];
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.translate(128, 128);
  g.beginPath();
  for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2, r = i % 2 ? 70 : 118 + (i % 4) * 4; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  g.closePath(); g.fillStyle = color; g.fill(); g.lineWidth = 9; g.strokeStyle = '#1d1838'; g.stroke();
  g.rotate(-0.12);
  g.font = '800 70px "FF Display", "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 12; g.strokeStyle = '#1d1838'; g.strokeText(word, 0, 6); g.fillStyle = '#ffffff'; g.fillText(word, 0, 6);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return (burstTex[key] = t);
}
function burst(pos, word, color = '#d8232f', size = 1.1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: burstTexture(word, color), depthTest: false, transparent: true }));
  s.position.copy(pos); s.layers.set(FX_LAYER); s.renderOrder = 20;
  scene.add(s);
  fx.push({ s, t: 0, size });
}
function updateFx(dt) {
  for (let i = fx.length - 1; i >= 0; i--) {
    const e = fx[i]; e.t += dt;
    const k = e.t < 0.08 ? e.t / 0.08 : 1;
    e.s.scale.setScalar(e.size * (0.4 + 0.7 * k + e.t * 0.3));
    e.s.position.y += dt * 0.6;
    e.s.material.opacity = e.t < 0.35 ? 1 : Math.max(0, 1 - (e.t - 0.35) / 0.25);
    if (e.t > 0.6) { scene.remove(e.s); e.s.material.dispose(); fx.splice(i, 1); }
  }
}
const WORDS = { punch: ['POW!', 'BAM!', 'WHAP!'], kick: ['KAPOW!', 'WHAM!', 'BOOM!'] };
const hitWord = (m) => WORDS[m][Math.floor(Math.random() * WORDS[m].length)];

function toast(text, kind = '') {
  const el = document.createElement('div');
  el.className = 'toast ' + kind; el.textContent = text;
  ui.toast.append(el);
  setTimeout(() => el.classList.add('out'), 2600);
  setTimeout(() => el.remove(), 3200);
}

// ---------------------------------------------------------------- HUD
function updateHud() {
  ui.hp.style.transform = `scaleX(${Math.max(0, me.hp) / 100})`;
  ui.hp.dataset.level = me.hp > 50 ? 'ok' : me.hp > 25 ? 'low' : 'crit';
  ui.kos.textContent = me.kos;
}
function setOnline(kind, n, room) {
  const text = kind === 'online' ? `${n} online${room ? ` · room ${room + 1}` : ''}` : kind === 'connecting' ? 'Connecting…' : SOLO ? 'Solo · bots only' : 'Offline · solo';
  for (const [pill, label] of [[ui.online, ui.onlineText], [ui.lonline, ui.lonlineText]]) { pill.dataset.state = kind; label.textContent = text; }
}

// ---------------------------------------------------------------- lobby + fit pickers
const hex = (n) => '#' + n.toString(16).padStart(6, '0');
function fitVars(el, f) { el.style.setProperty('--a', hex(f.main)); el.style.setProperty('--b', hex(f.trim)); }
function swatchRow(container, label, onPick, big = false) {
  container.innerHTML = '';
  FITS.forEach((f, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'swatch'; b.setAttribute('role', 'radio');
    b.setAttribute('aria-label', f.name); b.title = f.name;
    fitVars(b, f);
    if (big) { const t = document.createElement('span'); t.textContent = f.name; b.append(t); }
    b.addEventListener('click', () => { sfx.unlock(); sfx.play('click'); onPick(i); });
    container.append(b);
  });
  return (i) => {
    [...container.children].forEach((b, k) => b.setAttribute('aria-checked', k === i ? 'true' : 'false'));
    if (label) label.textContent = FITS[i].name;
  };
}
const dayFit = Math.floor(Date.now() / 864e5) % FITS.length;   // a different fit is featured each day
function showFit(i) {
  const f = FITS[i];
  markLobby?.(i); markHelp?.(i);
  ui.fitName.textContent = f.name;
  fitVars(ui.modeFitDot, f);
  const wearing = i === dayFit;
  ui.featured.setAttribute('aria-pressed', wearing ? 'true' : 'false');
  ui.featuredCta.textContent = wearing ? 'Wearing it' : 'Wear it';
}
function pickFit(i) {
  me.f.setFit(i);
  store.set('fit', i);
  showFit(i);
  me.f.play('flex');
  net?.setMe({ fit: i });
}
const cleanName = (v) => (v || '').replace(/[^\p{L}\p{N} ._\-']/gu, '').trim().slice(0, 18);
function setName(v, announce) {
  const name = cleanName(v) || 'Fighter';
  me.f.setName(name);
  ui.plateName.textContent = name; ui.hpName.textContent = name;
  if (announce) { store.set('name', name); net?.setMe({ name }); }
  return name;
}
function setTab(t) {
  ui.tabPlay.setAttribute('aria-pressed', t === 'play' ? 'true' : 'false');
  ui.tabWardrobe.setAttribute('aria-pressed', t === 'wardrobe' ? 'true' : 'false');
  ui.tabHow.setAttribute('aria-pressed', t === 'how' ? 'true' : 'false');
  ui.wardrobe.hidden = t !== 'wardrobe';
  if (t === 'how') openHelp(); else ui.help.hidden = true;
}
function openHelp() {
  ui.help.hidden = false;
  ui.toLobby.hidden = mode !== 'play';
  ui.helpClose.textContent = mode === 'play' ? 'Back to the Lot' : 'Close';
  if (controls) controls.enabled = false;
}
async function invite() {
  sfx.unlock(); sfx.play('click');
  if (SOLO) { toast('Inviting friends works on the website version of Fit Fight.', 'join'); return; }
  const link = location.origin + location.pathname;
  try { await navigator.clipboard.writeText(link); toast('Link copied. Send it to a friend to fight together.', 'join'); }
  catch { toast(`Send a friend this link: ${link}`, 'join'); }
}
let markLobby, markHelp;
function buildLobby() {
  ui.name.value = cleanName(store.get('name', '')) || `Fighter ${100 + Math.floor(Math.random() * 900)}`;
  setName(ui.name.value, false);
  const fit = Math.min(FITS.length - 1, Math.max(0, +store.get('fit', 0) || 0));
  markLobby = swatchRow(ui.fits, $('#fitName3'), pickFit, true);
  markHelp = swatchRow($('#fits2'), $('#fitName2'), pickFit);
  me.f.setFit(fit);
  fitVars(ui.featuredArt, FITS[dayFit]); ui.featuredName.textContent = FITS[dayFit].name;
  showFit(fit);
  updateLevel();
  ui.play.addEventListener('click', () => startGame());
  ui.name.addEventListener('input', () => setName(ui.name.value, false));
  ui.name.addEventListener('change', () => setName(ui.name.value, true));
  ui.name.addEventListener('keydown', (e) => { if (e.key === 'Enter') { setName(ui.name.value, true); setTab('play'); } });
  ui.tabPlay.addEventListener('click', () => setTab('play'));
  ui.tabWardrobe.addEventListener('click', () => setTab(ui.wardrobe.hidden ? 'wardrobe' : 'play'));
  ui.tabHow.addEventListener('click', () => setTab('how'));
  ui.modeFit.addEventListener('click', () => setTab('wardrobe'));
  ui.wardClose.addEventListener('click', () => setTab('play'));
  ui.plateName.addEventListener('click', () => { setTab('wardrobe'); ui.name.focus(); ui.name.select(); });
  ui.featured.addEventListener('click', () => { sfx.unlock(); sfx.play('click'); if (me.f.fit !== dayFit) pickFit(dayFit); });
  ui.invites.forEach((b) => b.addEventListener('click', invite));
  document.querySelectorAll('[data-emote]').forEach((b) => b.addEventListener('click', () => { sfx.unlock(); me.f.play(b.dataset.emote); }));
  // drag the fighter round on the pad
  let drag = null;
  ui.canvas.addEventListener('pointerdown', (e) => { if (mode === 'lobby') { drag = e.clientX; } });
  addEventListener('pointermove', (e) => { if (drag !== null && mode === 'lobby') { lobbyYaw += (e.clientX - drag) * 0.012; drag = e.clientX; lastDrag = elapsed; } });
  addEventListener('pointerup', () => { drag = null; });
  if (!TEST && !SOLO) {
    net = new Net({ state: onRemoteState, leave: onRemoteLeave, hit: onRemoteHit, ko: onRemoteKo, status: setOnline });
    net.start({ name: me.f.name, fit: me.f.fit });
  } else setOnline('offline', 1, 0);
  enterLobby();
}

/** the swipe between lobby and fight: `fn` runs while the screen is covered */
function transition(word, fn) {
  if (TEST || matchMedia('(prefers-reduced-motion: reduce)').matches) { fn(); return; }
  switching = true;
  ui.wipeWord.textContent = word; ui.wipeWord.hidden = !word;
  ui.wipe.hidden = false;
  setTimeout(fn, 420);
  setTimeout(() => { ui.wipe.hidden = true; switching = false; }, 980);
}

function enterLobby() {
  mode = 'lobby';
  if (controls) controls.enabled = false;
  ui.hud.hidden = true; ui.lobby.hidden = false;
  document.body.classList.remove('playing');
  world.stage.fx.visible = true;
  applyLook(LOOKS.dusk, lookRefs);
  me.koTimer = 0; me.stun = 0; me.kb.set(0, 0); me.hp = 100; me.f.revive(); me.safe = Infinity;
  me.body.pos.copy(world.stage.pos); me.body.vel.set(0, 0, 0); me.body.grounded = true;
  lobbyYaw = 0; me.yaw = world.stage.yaw; nextEmote = elapsed + 1.2;
  for (const b of bots) if (b.target === me) { b.target = null; b.aggro = 0; }
  setTab('play');
}

function startGame() {
  if (mode !== 'lobby' || switching) return;
  sfx.unlock(); sfx.play('join');
  setName(ui.name.value, true);
  transition('Fight!', () => {
    ui.lobby.hidden = true; ui.help.hidden = true; ui.hud.hidden = false;
    document.body.classList.add('playing');
    world.stage.fx.visible = false;
    applyLook(LOOKS.day, lookRefs);
    camera.clearViewOffset();
    me.spawn(world.spawns[me.kos || totalKos ? Math.floor(Math.random() * world.spawns.length) : 0]);
    mode = 'play';
    controls.enabled = true;
    camYaw = me.yaw + Math.PI;
    camTarget.copy(me.pos).add(new THREE.Vector3(0, 1.55, 0));
    ui.hint.classList.remove('out'); clearTimeout(hintTimer);
    hintTimer = setTimeout(() => ui.hint.classList.add('out'), 9000);
    updateHud();
  });
}
function goLobby() {
  if (mode !== 'play' || switching) return;
  ui.help.hidden = true;
  transition('', enterLobby);
}

// the lobby each frame: your fighter on the pad, turning when dragged, now and then striking a pose
const projV = new THREE.Vector3();
function pin(el, p) {
  projV.copy(p).project(camera);
  const on = projV.z < 1 && Math.abs(projV.x) < 1.02 && Math.abs(projV.y) < 1.02;
  el.style.visibility = on ? 'visible' : 'hidden';
  if (on) el.style.transform = `translate(${(projV.x * 0.5 + 0.5) * innerWidth}px, ${(-projV.y * 0.5 + 0.5) * innerHeight}px) translate(-50%, -100%)`;
}
function lobbyStep(dt) {
  if (elapsed - lastDrag > 4) { lobbyYaw = Math.atan2(Math.sin(lobbyYaw), Math.cos(lobbyYaw)); lobbyYaw *= Math.exp(-dt * 1.5); }
  me.yaw = world.stage.yaw + lobbyYaw + Math.sin(elapsed * 0.4) * 0.06;
  me.body.pos.copy(world.stage.pos);
  if (elapsed > nextEmote && elapsed - lastDrag > 2 && ui.wardrobe.hidden) {
    me.f.play(Math.random() < 0.5 ? 'flex' : 'wave');
    nextEmote = elapsed + 9 + Math.random() * 6;
  }
  me.animate(dt);
}
function lobbyPins() {
  const st = world.stage.pos;
  pin(ui.plate, projV.set(st.x, st.y + 2.32, st.z).clone());
  world.stage.pads.forEach((p, i) => { if (ui.invites[i]) pin(ui.invites[i], new THREE.Vector3(p.x, p.y + 1.25, p.z)); });
}

// ---------------------------------------------------------------- online players
function onRemoteState(m, fresh) {
  let r = remotes.get(m.id);
  if (!r) {
    const a = new Actor({ name: m.name || 'Fighter', fit: m.fit | 0, id: m.id });
    scene.add(a.f.root);
    r = { a, target: new THREE.Vector3(), vel: new THREE.Vector3(), seq: -1, last: performance.now(), name: m.name, yaw: 0 };
    remotes.set(m.id, r);
    if (m.x !== undefined) a.body.pos.set(m.x, m.y, m.z);
    toast(`${m.name || 'A fighter'} is online`, 'join'); sfx.play('join', 0.5);
  }
  const a = r.a;
  if (m.name && m.name !== a.f.name) a.f.setName(String(m.name).slice(0, 18));
  if (typeof m.fit === 'number' && m.fit !== a.f.fit) a.f.setFit(m.fit);
  if (m.t !== 's') return;
  const now = performance.now(), dts = Math.max(0.03, (now - r.last) / 1000);
  r.vel.set((m.x - r.target.x) / dts, 0, (m.z - r.target.z) / dts);
  if (r.vel.length() > 20) r.vel.set(0, 0, 0);
  r.target.set(+m.x || 0, +m.y || 0, +m.z || 0);
  r.last = now; r.yaw = +m.yaw || 0;
  r.lobby = !!m.l; a.f.root.visible = !r.lobby;          // still in the lobby: not in the Lot yet
  r.spd = +m.spd || 0; r.grounded = !!m.g; r.vy = +m.vy || 0;
  a.hp = Math.max(0, Math.min(100, +m.hp)); a.f.setHp(a.hp);
  if (m.ko && a.koTimer <= 0) { a.koTimer = 99; a.f.ko(); }
  if (!m.ko && a.koTimer > 0) { a.koTimer = 0; a.f.revive(); }
  if (m.as !== r.seq) { if (r.seq !== -1 && m.a && MOVES[m.a]) a.f.play(m.a); r.seq = m.as; }
}
function onRemoteLeave(id) {
  const r = remotes.get(id);
  if (!r) return;
  toast(`${r.a.f.name} left`);
  r.a.f.dispose(); remotes.delete(id);
}
function onRemoteHit(m) {
  const r = remotes.get(m.id);
  if (!r || !MOVES[m.move]) return;
  // only believe hits from someone standing next to you, at a human rate
  const now = performance.now();
  if (r.a.pos.distanceTo(me.pos) > 3.2 || now - (r.lastHit || 0) < 220) return;
  r.lastHit = now;
  const res = me.takeHit(m.move === 'kick' ? 'kick' : 'punch', +m.dx || 0, +m.dz || 0);
  if (res) afterHitOnMe(res, m.move, r.a.f.name, () => net.ko(m.id));
}
function onRemoteKo(m) {
  const r = remotes.get(m.id);
  addKo();
  toast(`You KO'd ${r ? r.a.f.name : 'a fighter'}!`, 'ko');
}
function afterHitOnMe(res, move, byName, notifyKo) {
  actionSeq++; lastAction = 'hit';
  sfx.play(move === 'kick' ? 'bighit' : 'hit');
  camShake = move === 'kick' ? 0.35 : 0.2;
  burst(me.pos.clone().add(new THREE.Vector3(0, 1.5, 0)), hitWord(move), move === 'kick' ? '#3d2bff' : '#d8232f');
  if (res === 'ko') {
    sfx.play('ko'); notifyKo?.();
    ui.ko.textContent = `KO'd by ${byName}`; ui.ko.hidden = false;
    setTimeout(() => { ui.ko.hidden = true; }, 3000);
  }
  updateHud();
}

// ---------------------------------------------------------------- the loop
let actionSeq = 0, lastAction = '';
const clock = new THREE.Clock();
let elapsed = 0;

function playerStep(dt) {
  const ax = controls.axis();
  const fwdX = -Math.sin(camYaw), fwdZ = -Math.cos(camYaw);
  const rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
  let wx = rx * ax.x + fwdX * ax.y, wz = rz * ax.x + fwdZ * ax.y;
  const len = Math.hypot(wx, wz);
  const speed = ax.walk ? WALK : RUN;
  const busy = me.f.busy;
  const wish = { x: 0, z: 0 };
  if (len > 0.05 && me.alive) {
    wx /= len; wz /= len;
    const s = speed * Math.min(1, ax.mag) * (busy ? 0.25 : 1);
    wish.x = wx * s; wish.z = wz * s;
    if (!busy) me.face(wx, wz, dt, 14);
  }
  if (me.alive) {
    if (controls.take('jump') && me.jump()) sfx.play('jump', 0.6);
    for (const act of ['punch', 'kick', 'wave', 'flex']) {
      if (controls.take(act) && me.f.play(act)) {
        actionSeq++; lastAction = act;
        if (act === 'punch' || act === 'kick') sfx.play('whoosh', act === 'kick' ? 0.9 : 0.6);
      }
    }
  }
  me.physics(dt, world.colliders, wish);
  if (me.body.landed) sfx.play('land', 0.5);
  if (me.pos.y < -5) me.spawn(world.spawns[0]);

  // my strikes
  const move = me.strikeNow(dt);
  if (move) {
    const targets = [...bots, ...[...remotes.values()].filter((r) => !r.lobby).map((r) => r.a)];
    for (const { t, dx, dz } of strikeTargets(me, move, targets)) {
      const at = t.pos.clone().add(new THREE.Vector3(0, 1.4, 0));
      if (t.isBot) {
        const res = t.takeHit(move, dx, dz);
        if (!res) continue;
        t.target = me; t.aggro = 10;
        if (res === 'ko') { addKo(); toast(`You KO'd ${t.f.name}!`, 'ko'); sfx.play('ko', 0.6); burst(at, 'K.O.!', '#f4b63b', 1.5); }
      } else {
        if (t.safe > 0) continue;
        net?.hit(t.id, { move, dx, dz });
        t.f.play('hit');
      }
      burst(at, hitWord(move), move === 'kick' ? '#3d2bff' : '#d8232f');
      sfx.play(move === 'kick' ? 'bighit' : 'hit', 0.8);
      camShake = Math.max(camShake, 0.12);
    }
  }
  // knocked out: wait, then respawn
  if (me.koTimer > 0) {
    me.koTimer -= dt;
    if (me.koTimer <= 0) { me.spawn(world.spawns[Math.floor(Math.random() * world.spawns.length)]); updateHud(); camYaw = me.yaw + Math.PI; }
  }
  me.animate(dt);
}

function netTick(dt) {
  net?.tick(dt, {
    x: +me.pos.x.toFixed(2), y: +me.pos.y.toFixed(2), z: +me.pos.z.toFixed(2), yaw: +me.yaw.toFixed(2),
    spd: +Math.hypot(me.body.vel.x, me.body.vel.z).toFixed(1), g: me.body.grounded ? 1 : 0, vy: +me.body.vel.y.toFixed(1),
    a: lastAction, as: actionSeq, hp: Math.round(me.hp), ko: me.koTimer > 0 ? 1 : 0, fit: me.f.fit, name: me.f.name, l: mode === 'lobby' ? 1 : 0,
  });
}

function botsStep(dt) {
  const everyone = [me, ...bots];
  for (const b of bots) {
    const wish = b.think(dt, everyone);
    b.physics(dt, world.colliders, wish);
    const move = b.strikeNow(dt);
    if (move) {
      const pool = b.target === me ? [me] : b.target ? [b.target] : [];
      for (const { t, dx, dz } of strikeTargets(b, move, pool)) {
        const res = t.takeHit(move, dx, dz, t === me ? 0.6 : 1);
        if (!res) continue;
        if (t === me) afterHitOnMe(res, move, b.f.name);
        else {
          burst(t.pos.clone().add(new THREE.Vector3(0, 1.4, 0)), hitWord(move), move === 'kick' ? '#3d2bff' : '#d8232f', 0.8);
          if (camTarget.distanceTo(t.pos) < 14) sfx.play(move === 'kick' ? 'bighit' : 'hit', 0.35);
          if (res === 'ko') { t.target = null; b.target = null; }
        }
      }
    }
    if (b.koTimer > 0) { b.koTimer -= dt; if (b.koTimer <= 0) b.spawn(world.spawns[3 + Math.floor(Math.random() * 6)]); }
    b.animate(dt);
  }
}

function remotesStep(dt) {
  const now = performance.now();
  for (const r of remotes.values()) {
    const a = r.a;
    const ahead = Math.min(0.15, (now - r.last) / 1000);
    const tx = r.target.x + r.vel.x * ahead, tz = r.target.z + r.vel.z * ahead;
    const k = 1 - Math.exp(-dt * 12);
    a.body.pos.x += (tx - a.body.pos.x) * k;
    a.body.pos.z += (tz - a.body.pos.z) * k;
    a.body.pos.y += (r.target.y - a.body.pos.y) * (1 - Math.exp(-dt * 18));
    let d = r.yaw - a.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); a.yaw += d * k;
    a.body.vel.set(r.vel.x, r.vy || 0, r.vel.z);
    a.body.grounded = r.grounded;
    a.f.root.position.copy(a.body.pos); a.f.root.rotation.y = a.yaw;
    a.f.update(dt, a.koTimer > 0 ? 0 : r.spd || 0, r.grounded, r.vy || 0);
    // gone quiet for a long time: drop them
    if (now - r.last > 15000) onRemoteLeave([...remotes.entries()].find(([, v]) => v === r)[0]);
  }
}

let debugView = null;
function cameraStep(dt) {
  if (debugView) { camera.clearViewOffset(); camera.position.set(...debugView[0]); camera.lookAt(...debugView[1]); return; }
  if (mode === 'lobby') {
    // face-on, full length, the way a fighter is shown before a match
    const st = world.stage.pos, W = innerWidth, H = innerHeight, portrait = W / H < 0.8;
    const d = portrait ? 4.6 : 3.35;
    camera.position.set(st.x + Math.sin(elapsed * 0.22) * 0.12, st.y + (portrait ? 1.2 : 1.08), st.z + world.stage.dir * d);
    camera.lookAt(st.x, st.y + (portrait ? 1.0 : 0.98), st.z);
    if (portrait) camera.setViewOffset(W, H, 0, H * 0.13, W, H);
    else if (W / H < 1.25) camera.setViewOffset(W, H, -W * 0.12, 0, W, H);
    else camera.setViewOffset(W, H, -W * 0.03, H * 0.02, W, H);
    return;
  }
  camera.clearViewOffset();
  camYaw -= controls.look.dx * 0.0042;
  camPitch = Math.max(-0.15, Math.min(1.15, camPitch + controls.look.dy * 0.0035));
  camDist = Math.max(3, Math.min(10, camDist + controls.zoom * 0.6));
  // gently swing in behind the player while running
  const sp = Math.hypot(me.body.vel.x, me.body.vel.z);
  if (sp > 3 && !controls.look.dx && controls.axis().y >= 0) {
    let d = me.yaw + Math.PI - camYaw; d = Math.atan2(Math.sin(d), Math.cos(d));
    camYaw += d * Math.min(1, dt * 0.8) * Math.min(1, (sp - 3) / 3);
  }
  const target = me.pos.clone().add(new THREE.Vector3(0, 1.55, 0));
  camTarget.lerp(target, 1 - Math.exp(-dt * 10));
  const cp = Math.cos(camPitch);
  camera.position.set(camTarget.x + Math.sin(camYaw) * cp * camDist, camTarget.y + Math.sin(camPitch) * camDist, camTarget.z + Math.cos(camYaw) * cp * camDist);
  camera.position.y = Math.max(camera.position.y, 0.4);
  if (camShake > 0) {
    camShake = Math.max(0, camShake - dt);
    camera.position.x += (Math.random() - 0.5) * camShake * 0.5; camera.position.y += (Math.random() - 0.5) * camShake * 0.5;
  }
  camera.lookAt(camTarget);
}

function simulate(dt) {
  elapsed += dt;
  world.update(elapsed, dt);
  if (mode === 'play') playerStep(dt);
  else if (mode === 'lobby') lobbyStep(dt);
  botsStep(dt);
  remotesStep(dt);
  netTick(dt);
  updateFx(dt);
  cameraStep(dt);
  if (mode === 'lobby' && !debugView) lobbyPins();
  controls?.endFrame();
}
let paused = false;
function frame() {
  const dt = Math.min(0.05, clock.getDelta());
  if (!paused) simulate(dt);
  sun.follow(me.pos);
  outline.render(scene, camera);
  renderer.render(scene, camera);
  outline.draw();
}
// for tests: run the game forward without drawing, holding the given keys
function advance(seconds, keys = [], press = []) {
  keys.forEach((k) => controls.keys.add(k));
  press.forEach((a) => controls.pressed.add(a));
  for (let t = 0; t < seconds; t += 1 / 60) simulate(1 / 60);
  keys.forEach((k) => controls.keys.delete(k));
  clock.getDelta();
}

// ---------------------------------------------------------------- go
(async () => {
  try {
    const assets = await loadAssets();
    world = buildWorld(scene, assets);
    me = new Actor({ name: 'You', fit: 0, isLocal: true, id: 'me' });
    scene.add(me.f.root);
    me.spawn(world.spawns[0]);
    pickBotFits(+store.get('fit', 0) || 0, 3).forEach((fit, i) => {
      const b = new Bot(i, fit);
      scene.add(b.f.root);
      b.spawn(world.spawns[[3, 4, 5][i]]);
      bots.push(b);
    });
    controls = new Controls(ui.canvas, ui);
    ui.loading.classList.add('done');
    setTimeout(() => { ui.loading.hidden = true; }, 600);
    buildLobby();
    renderer.setAnimationLoop(frame);
    if (SEARCH.has('autoplay')) { startGame(); me.safe = 0; }
    window.FF = { me, bots, remotes, get net() { return net; }, camera, scene, world, setCam: (y, p, d) => { camYaw = y; camPitch = p; camDist = d; }, view: (p, t) => { debugView = p ? [p, t] : null; }, start: startGame, lobby: goLobby, advance, pause: (v) => { paused = v; } };
    window.DONE = true;
  } catch (err) {
    console.error(err);
    ui.loading.querySelector('p').textContent = 'Fit Fight could not start in this browser. Try another one, or turn on hardware acceleration.';
  }
})();

// header buttons
for (const b of [ui.sound, ui.lsound]) {
  b.addEventListener('click', () => {
    sfx.unlock(); sfx.setMuted(!sfx.isMuted());
    for (const x of [ui.sound, ui.lsound]) x.setAttribute('aria-pressed', sfx.isMuted() ? 'true' : 'false');
  });
  b.setAttribute('aria-pressed', sfx.isMuted() ? 'true' : 'false');
}
if (!document.documentElement.requestFullscreen) ui.full.hidden = true;
ui.full.addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {}); });
ui.menu.addEventListener('click', openHelp);
ui.helpClose.addEventListener('click', () => { ui.help.hidden = true; if (mode === 'lobby') setTab('play'); else controls.enabled = true; });
ui.toLobby.addEventListener('click', goLobby);
addEventListener('keydown', (e) => {
  const typing = e.target.closest?.('input, textarea');
  if (e.key === 'Escape' && !ui.help.hidden) ui.helpClose.click();
  else if (e.key === 'Escape' && mode === 'lobby' && !ui.wardrobe.hidden) setTab('play');
  else if (e.key === 'Enter' && mode === 'lobby' && !typing && ui.help.hidden && !e.target.closest?.('button')) startGame();
  else if ((e.key === '?' || e.key === 'h') && mode === 'play' && ui.help.hidden && !typing) openHelp();
});
addEventListener('beforeunload', () => net?.close());
