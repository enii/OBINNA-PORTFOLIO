// Fit Fight — movement. Fighters are upright cylinders that walk on the ground and on the
// tops of boxes, ramps and the quarter pipe, step up small ledges, and get pushed out of walls.
export const GRAVITY = 26;
export const STEP = 0.46;            // highest ledge you can walk up without jumping
const BODY_H = 1.75;

// collider space: world (x, z) → collider-local (lx, lz)
function toLocal(c, x, z) {
  const dx = x - c.x, dz = z - c.z;
  return [dx * c.c - dz * c.s, dx * c.s + dz * c.c];
}
function toWorld(c, lx, lz) {
  return [c.x + lx * c.c + lz * c.s, c.z - lx * c.s + lz * c.c];
}

/** height of a collider's top at a local point (already clamped to its footprint) */
function topAt(c, lx, lz) {
  if (c.kind === 'ramp') return c.h0 + (c.h1 - c.h0) * ((lz + c.hz) / (2 * c.hz));
  if (c.kind === 'qp') { const u = Math.min(c.U, Math.max(0, lz + c.hz)); return c.R - Math.sqrt(c.R * c.R - u * u); }
  return c.top;
}

/**
 * Highest standable surface under (x, z) that is no more than STEP above `y`.
 * Returns -Infinity-safe 0 for open ground.
 */
export function groundAt(colliders, x, z, y, r = 0.3) {
  let g = 0;
  const m = r * 0.45;
  for (const c of colliders) {
    if (c.kind === 'cyl') {
      if (Math.hypot(x - c.x, z - c.z) < c.r + m && y >= c.top - STEP && c.top > g) g = c.top;
      continue;
    }
    const [lx, lz] = toLocal(c, x, z);
    if (Math.abs(lx) > c.hx + m || Math.abs(lz) > c.hz + m) continue;
    const h = topAt(c, Math.max(-c.hx, Math.min(c.hx, lx)), Math.max(-c.hz, Math.min(c.hz, lz)));
    if (y >= h - STEP && h > g) g = h;
  }
  return g;
}

/** push a body out of anything it is walking into (sideways only) */
function resolveWalls(colliders, p, r) {
  for (let iter = 0; iter < 2; iter++) {
    for (const c of colliders) {
      if (p.y + BODY_H < (c.y0 || 0)) continue;              // it's above our head
      if (c.kind === 'cyl') {
        if (p.y >= c.top - STEP) continue;
        const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), min = c.r + r;
        if (d < min && d > 1e-6) { p.x = c.x + dx / d * min; p.z = c.z + dz / d * min; }
        continue;
      }
      const [lx, lz] = toLocal(c, p.x, p.z);
      const ex = c.hx + r, ez = c.hz + r;
      if (Math.abs(lx) >= ex || Math.abs(lz) >= ez) continue;
      const h = topAt(c, Math.max(-c.hx, Math.min(c.hx, lx)), Math.max(-c.hz, Math.min(c.hz, lz)));
      if (p.y >= h - STEP) continue;                           // we're on (or stepping onto) it
      // smallest way out
      const px = ex - Math.abs(lx), pz = ez - Math.abs(lz);
      let nlx = lx, nlz = lz;
      if (px < pz) nlx = Math.sign(lx || 1) * ex; else nlz = Math.sign(lz || 1) * ez;
      const [wx, wz] = toWorld(c, nlx, nlz);
      p.x = wx; p.z = wz;
    }
  }
}

/**
 * Advance a body: { pos: Vector3, vel: Vector3, grounded, radius }.
 * Horizontal velocity is set by the caller (input / AI); gravity and landing happen here.
 */
export function stepBody(b, colliders, dt, bounds = 45) {
  const p = b.pos, v = b.vel, r = b.radius || 0.32;
  const wasGrounded = b.grounded;
  const y0 = p.y;
  b.landed = false;
  // sub-steps keep fast movers from tunnelling through thin things
  const n = Math.max(1, Math.ceil(Math.hypot(v.x, v.z) * dt / 0.25));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    p.x += v.x * h; p.z += v.z * h;
    resolveWalls(colliders, p, r);
  }
  p.x = Math.max(-bounds, Math.min(bounds, p.x));
  p.z = Math.max(-bounds, Math.min(bounds, p.z));

  const g = groundAt(colliders, p.x, p.z, Math.max(p.y, y0), r);
  if (wasGrounded && v.y <= 0) {
    if (g >= p.y - STEP) {                        // still on something: follow it up or down slopes
      // remember the climb rate (held briefly, so a ramp's flat lip doesn't kill the launch)
      const sv = (g - p.y) / dt, prev = b.slopeVy || 0;
      b.slopeVy = sv > prev ? sv : prev * Math.pow(0.02, dt);
      p.y = g; v.y = 0; b.grounded = true;
    } else {                                      // walked off an edge: keep the slope's lift
      b.grounded = false;
      // leaving a ramp's lip throws you up (a little more than real physics would, it's more fun)
      const lift = b.slopeVy || 0;
      v.y = lift > 1 ? Math.min(12, lift * 1.5 + 3) : 0;
    }
  } else {
    v.y -= GRAVITY * dt;
    p.y += v.y * dt;
    if (p.y <= g && v.y <= 0) { p.y = g; v.y = 0; b.grounded = true; b.landed = !wasGrounded; b.slopeVy = 0; }
    else b.grounded = false;
  }
  b.groundY = g;
}
