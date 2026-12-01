// Fit Fight — actors: anything with a body that can fight (you, sparring bots).
import * as THREE from '../../assets/js/vendor/three/three.module.min.js';
import { Fighter, MOVES, FITS } from './fighter.js';
import { stepBody } from './physics.js';

export const RUN = 6.6, WALK = 2.6, JUMP = 9.2;

export class Actor {
  constructor(opts) {
    this.f = new Fighter(opts);
    this.body = { pos: new THREE.Vector3(), vel: new THREE.Vector3(), grounded: true, radius: 0.34 };
    this.kb = new THREE.Vector2();      // knockback, decays
    this.yaw = 0;
    this.hp = 100;
    this.stun = 0;
    this.koTimer = 0;
    this.safe = 0;                       // no damage for a moment after (re)spawning
    this.kos = 0;
    this.id = opts.id || null;
    this.isBot = !!opts.isBot;
  }
  get pos() { return this.body.pos; }
  get alive() { return this.koTimer <= 0; }

  spawn(sp) {
    this.body.pos.set(sp.x, 0, sp.z); this.body.vel.set(0, 0, 0); this.kb.set(0, 0);
    this.yaw = sp.yaw; this.hp = 100; this.koTimer = 0; this.stun = 0; this.safe = 1.5;
    this.f.revive(); this.f.setHp(100);
  }

  /** move with a desired horizontal velocity (already in world space) */
  physics(dt, colliders, wish) {
    const b = this.body;
    const decay = Math.exp(-dt * (b.grounded ? 6 : 1.5));
    this.kb.multiplyScalar(decay);
    const ctl = this.stun > 0 || this.koTimer > 0 ? 0 : 1;
    const accel = b.grounded ? 1 - Math.exp(-dt * 14) : 1 - Math.exp(-dt * 3);
    b.vel.x += (wish.x * ctl - b.vel.x) * accel;
    b.vel.z += (wish.z * ctl - b.vel.z) * accel;
    const vx = b.vel.x, vz = b.vel.z;
    b.vel.x += this.kb.x; b.vel.z += this.kb.y;
    stepBody(b, colliders, dt);
    b.vel.x = vx; b.vel.z = vz;
    if (this.stun > 0) this.stun -= dt;
    if (this.safe > 0) this.safe -= dt;
  }

  /** face toward a direction, smoothly */
  face(dx, dz, dt, rate = 12) {
    if (Math.abs(dx) + Math.abs(dz) < 1e-4) return;
    const target = Math.atan2(dx, dz);
    let d = target - this.yaw;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    this.yaw += d * Math.min(1, dt * rate);
  }

  jump() {
    if (!this.body.grounded || this.koTimer > 0 || this.stun > 0) return false;
    this.body.vel.y = JUMP; this.body.grounded = false;
    return true;
  }

  /** take a hit from direction (dx, dz); returns 'ko' | 'hit' | null */
  takeHit(move, dx, dz, dmgScale = 1) {
    if (this.koTimer > 0 || this.safe > 0) return null;
    const mv = MOVES[move];
    this.hp = Math.max(0, this.hp - mv.dmg * dmgScale);
    this.f.setHp(this.hp);
    const d = Math.hypot(dx, dz) || 1;
    this.kb.set(dx / d * mv.push, dz / d * mv.push);
    this.body.vel.y = move === 'kick' ? 5.5 : 2.5; this.body.grounded = false;
    this.stun = move === 'kick' ? 0.5 : 0.3;
    this.yaw = Math.atan2(-dx, -dz);              // turn to face the attacker
    if (this.hp <= 0) { this.koTimer = 3.2; this.f.ko(); return 'ko'; }
    this.f.play('hit');
    return 'hit';
  }

  animate(dt) {
    const v = this.body.vel;
    this.f.root.position.copy(this.body.pos);
    this.f.root.rotation.y = this.yaw;
    const sp = this.stun > 0 || this.koTimer > 0 ? 0 : Math.hypot(v.x, v.z);
    this.f.update(dt, sp, this.body.grounded, v.y);
  }

  /** if the current attack is at its hit frame, return the move */
  strikeNow(dt) {
    const f = this.f;
    if (!f.action || (f.action !== 'punch' && f.action !== 'kick')) return null;
    const mv = MOVES[f.action], t1 = f.actionT, t0 = t1 - dt;
    return t0 < mv.hitAt && t1 >= mv.hitAt ? f.action : null;
  }
}

/** who does a strike from `a` connect with? */
export function strikeTargets(a, move, targets) {
  const mv = MOVES[move];
  const fx = Math.sin(a.yaw), fz = Math.cos(a.yaw);
  const out = [];
  for (const t of targets) {
    if (t === a || !t.alive) continue;
    const dx = t.pos.x - a.pos.x, dz = t.pos.z - a.pos.z, dy = t.pos.y - a.pos.y;
    const d = Math.hypot(dx, dz);
    if (d > mv.range + 0.35 || Math.abs(dy) > 1.3) continue;
    if (d > 0.3 && (dx * fx + dz * fz) / d < Math.cos(mv.arc)) continue;
    out.push({ t, dx: d > 0.01 ? dx : fx, dz: d > 0.01 ? dz : fz });
  }
  return out;
}

// ---------------------------------------------------------------- sparring bots
const BOT_NAMES = ['Sparring Bot · Ace', 'Sparring Bot · Dash', 'Sparring Bot · Rook', 'Sparring Bot · Juno'];
export class Bot extends Actor {
  constructor(i, fit) {
    super({ name: BOT_NAMES[i % BOT_NAMES.length], fit, isBot: true, id: 'bot' + i });
    this.goal = null; this.wait = Math.random() * 2; this.target = null; this.aggro = 0; this.cool = 1;
    this.idle = 0;
  }
  think(dt, others, rnd = Math.random) {
    const wish = { x: 0, z: 0 };
    if (!this.alive || this.stun > 0) return wish;
    if (this.aggro > 0) this.aggro -= dt;
    if (this.target && (!this.target.alive || this.aggro <= 0)) this.target = null;
    // now and then two bots spar with each other
    this.idle += dt;
    if (!this.target && this.idle > 7 && rnd() < dt * 0.15) {
      const pick = others.filter((o) => o !== this && o.isBot && o.alive && o.pos.distanceTo(this.pos) < 16);
      if (pick.length) { this.target = pick[Math.floor(rnd() * pick.length)]; this.aggro = 5 + rnd() * 4; this.idle = 0; this.target.target = this; this.target.aggro = this.aggro; }
    }
    if (this.target) {
      const dx = this.target.pos.x - this.pos.x, dz = this.target.pos.z - this.pos.z, d = Math.hypot(dx, dz);
      this.face(dx, dz, dt, 8);
      if (d > 1.25) { const s = d > 4 ? RUN * 0.8 : WALK; wish.x = dx / d * s; wish.z = dz / d * s; }
      else if (d < 0.8) { wish.x = -dx / d * WALK * 0.6; wish.z = -dz / d * WALK * 0.6; }
      this.cool -= dt;
      if (this.cool <= 0 && d < 1.6 && !this.f.busy) {
        this.f.play(rnd() < 0.7 ? 'punch' : 'kick');
        this.cool = 0.7 + rnd() * 1.1;
      }
      if (this.target.f.guard > 0 && rnd() < dt * 0.3) this.f.guardT = 2;
      return wish;
    }
    // wander around the plaza
    this.wait -= dt;
    if (!this.goal && this.wait <= 0) {
      const a = rnd() * Math.PI * 2, r = 4 + rnd() * 16;
      this.goal = new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r + 6);
    }
    if (this.goal) {
      const dx = this.goal.x - this.pos.x, dz = this.goal.z - this.pos.z, d = Math.hypot(dx, dz);
      if (d < 0.8) {
        this.goal = null; this.wait = 1.5 + rnd() * 4;
        const r = rnd(); if (r < 0.25) this.f.play('wave'); else if (r < 0.45) this.f.play('flex');
      } else { wish.x = dx / d * WALK; wish.z = dz / d * WALK; this.face(dx, dz, dt, 6); }
      // stuck against something? give up on that goal
      if (Math.hypot(this.body.vel.x, this.body.vel.z) < 0.3 && d > 1) { this.stuck = (this.stuck || 0) + dt; if (this.stuck > 1.5) { this.goal = null; this.stuck = 0; } }
    }
    return wish;
  }
}

export function pickBotFits(playerFit, n) {
  const out = []; let k = playerFit + 1;
  while (out.length < n) { const f = k % FITS.length; if (f !== playerFit) out.push(f); k++; }
  return out;
}
