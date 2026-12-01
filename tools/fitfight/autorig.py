"""Rig a CLO3D avatar + garment (static, simplified GLB) with a 21-bone humanoid skeleton (fingers included).
Bones are placed from the avatar's own proportions; weights come from distance to the bones, limited by
body part (arms found by walking the avatar's surface), then smoothed and stitched across pattern seams."""
import sys, os, io, json, heapq
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from glbread import read_glb
from glb import GLB

def log(*a): print(*a, file=sys.stderr)

# ---------------------------------------------------------------- helpers
def seg_dist(P, a, b):
    ab = b - a; t = np.clip(((P - a) @ ab) / max(ab @ ab, 1e-12), 0, 1)
    return np.linalg.norm(P - (a + t[:, None] * ab), axis=1)

def weld_ids(P, tol=1e-5):
    key = np.round(P / tol).astype(np.int64)
    _, ids = np.unique(key, axis=0, return_inverse=True)
    return ids.ravel()

def adjacency(ids, I):
    n = ids.max() + 1
    e = np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]])
    e = ids[e]; e = e[e[:, 0] != e[:, 1]]
    e = np.unique(np.sort(e, axis=1), axis=0)
    return n, e

def smooth(W, n, e, ids, iters=4, alpha=0.5):
    # average weights over the welded graph
    Wn = np.zeros((n, W.shape[1])); cnt = np.zeros(n)
    np.add.at(Wn, ids, W); np.add.at(cnt, ids, 1); Wn /= cnt[:, None]
    deg = np.zeros(n); np.add.at(deg, e[:, 0], 1); np.add.at(deg, e[:, 1], 1)
    for _ in range(iters):
        acc = np.zeros_like(Wn)
        np.add.at(acc, e[:, 0], Wn[e[:, 1]]); np.add.at(acc, e[:, 1], Wn[e[:, 0]])
        has = deg > 0
        Wn[has] = (1 - alpha) * Wn[has] + alpha * acc[has] / deg[has, None]
    return Wn[ids]

def nearest(A, B, chunk=2000):
    """index of nearest B point for each A point, and the distance"""
    idx = np.empty(len(A), np.int64); dist = np.empty(len(A))
    B32 = B.astype(np.float32); bb = (B32 ** 2).sum(1)
    for s in range(0, len(A), chunk):
        a = A[s:s + chunk].astype(np.float32)
        d2 = (a ** 2).sum(1)[:, None] - 2 * a @ B32.T + bb[None, :]
        k = d2.argmin(1); idx[s:s + chunk] = k; dist[s:s + chunk] = np.sqrt(np.maximum(d2[np.arange(len(k)), k], 0))
    return idx, dist

def top4(W):
    J = np.argsort(-W, axis=1)[:, :4]
    w = np.take_along_axis(W, J, 1); w[w < 0.02] = 0
    w /= np.maximum(w.sum(1, keepdims=True), 1e-9)
    return J.astype(np.uint8), w.astype(np.float32)

# ---------------------------------------------------------------- load
simple_glb, work, out = sys.argv[1], sys.argv[2], sys.argv[3]
meshes = read_glb(simple_glb)
meta = {m['name']: m for m in json.load(open(os.path.join(work, 'meshes.json')))}
AV = 'Mesh_0'
av = meshes[AV]
lift = -av['P'][:, 1].min()           # soles on the ground (y = 0)
for m in meshes.values(): m['P'] = m['P'] + [0, lift, 0]
# landmarks are measured on the full-resolution avatar (the simplified one is too sparse to slice)
_full = np.load(os.path.join(work, 'mesh.npz'))
_i = [i for i, m in enumerate(json.load(open(os.path.join(work, 'meshes.json')))) if m['name'] == AV][0]
P = _full[f'{_i}_P'].astype(np.float64) * 0.1 + [0, lift, 0]; H = P[:, 1].max()

def slab(y, cond=None, h=0.005):
    m = np.abs(P[:, 1] - y) < h
    if cond is not None: m &= cond
    return P[m]

def segments(y):
    xs = np.sort(slab(y)[:, 0])
    if len(xs) == 0: return []
    cut = np.nonzero(np.diff(xs) > 0.012)[0]
    return [(a.min(), a.max()) for a in np.split(xs, cut + 1)]

# ---------------------------------------------------------------- landmarks
armpit = None
for y in np.arange(0.80 * H, 0.55 * H, -0.005):
    s = segments(y)
    if len(s) >= 3 and s[-1][0] > 0.15 and s[0][1] < -0.15: armpit = y; break
crotch = P[(np.abs(P[:, 0]) < 0.01) & (P[:, 1] > 0.3 * H), 1].min()
log(f'H={H:.3f} armpit={armpit:.3f} crotch={crotch:.3f}')

def arm_slice(y, side):
    # everything on that side beyond the torso (the slice segment that straddles x = 0)
    mid = [sg for sg in segments(y) if sg[0] <= 0 <= sg[1]]
    edge = (mid[0][1] if side > 0 else -mid[0][0]) if mid else 0.12
    return slab(y, side * P[:, 0] > edge + 0.004)

def centre(pts): return (pts.min(0) + pts.max(0)) / 2

J = {}   # joint name -> world position
for side, sfx in ((1, 'L'), (-1, 'R')):
    ys = np.arange(armpit - 0.45, armpit - 0.15, 0.01)
    zw = [np.ptp(arm_slice(y, side)[:, 2]) for y in ys]
    wrist_y = ys[int(np.argmin(zw))]
    wrist = centre(arm_slice(wrist_y, side))
    top = centre(arm_slice(armpit - 0.04, side))           # upper arm, just under the armpit
    sh_y = armpit + 0.10
    d = top - wrist; sh = top + d / d[1] * (sh_y - top[1])
    elbow = sh + 0.58 * (wrist - sh)                         # upper arm : forearm, about 58 : 42
    ec = centre(arm_slice(elbow[1], side)); elbow[0], elbow[2] = ec[0], ec[2]
    hand_pts = P[(side * P[:, 0] > side * wrist[0] - 0.05) & (P[:, 1] < wrist_y) & (P[:, 1] > crotch - 0.25) & (side * P[:, 0] > 0.18)]
    hand_end = np.array([wrist[0] + (hand_pts[:, 0].mean() - wrist[0]), hand_pts[:, 1].min() + 0.02, hand_pts[:, 2].mean()])
    J['UpperArm' + sfx] = sh; J['LowerArm' + sfx] = elbow; J['Hand' + sfx] = wrist; J['HandEnd' + sfx] = hand_end
    J['Fingers' + sfx] = wrist + 0.42 * (hand_end - wrist)     # the knuckles
    J['Shoulder' + sfx] = np.array([side * 0.035, sh_y + 0.03, sh[2]])
    # legs
    def leg_slice(y): return slab(y, (side * P[:, 0] > 0.005) & (side * P[:, 0] < 0.24))
    thigh = centre(leg_slice(crotch - 0.10))
    hip = np.array([thigh[0] * 0.9, crotch + 0.06, thigh[2] * 0.5])
    knee = centre(leg_slice(0.28 * H)); ankle_y = 0.05 * H
    ankle = centre(leg_slice(ankle_y + 0.03)); ankle[1] = ankle_y
    foot = P[(side * P[:, 0] > 0.05) & (P[:, 1] < 0.06)]
    toe = foot[foot[:, 2].argmax()].copy(); toe[1] = 0.025; toe[0] = ankle[0] + (toe[0] - ankle[0]) * 0.5
    J['UpperLeg' + sfx] = hip; J['LowerLeg' + sfx] = knee; J['Foot' + sfx] = ankle; J['Toe' + sfx] = toe

def torso_z(y):
    s = slab(y, np.abs(P[:, 0]) < 0.12); return centre(s)[2] if len(s) else 0.0
widths = [(y, np.ptp(slab(y, np.abs(P[:, 0]) < 0.2)[:, 0])) for y in np.arange(armpit, H - 0.1, 0.005)]
shoulder_w = max(w for _, w in widths)
neck_base = next(y for y, w in widths if w < 0.5 * shoulder_w)
neck_narrow = min(((y, w) for y, w in widths if y < neck_base + 0.12), key=lambda t: t[1])[0]
for name, y in (('Hips', crotch + 0.10), ('Spine', crotch + 0.25), ('Chest', armpit - 0.03), ('Neck', neck_base - 0.03), ('Head', neck_narrow + 0.02)):
    J[name] = np.array([0.0, y, torso_z(y) - 0.01])
J['HeadEnd'] = np.array([0.0, H, J['Head'][2]])
J['Pelvis0'] = np.array([0.0, crotch, torso_z(crotch + 0.02)])
for k, v in J.items(): log(f'  {k:10s} {np.round(v, 3)}')

# skeleton: (name, parent, segment end)
BONES = [('Hips', None, 'Pelvis0'), ('Spine', 'Hips', 'Chest'), ('Chest', 'Spine', 'Neck'), ('Neck', 'Chest', 'Head'), ('Head', 'Neck', 'HeadEnd')]
for s in 'LR':
    BONES += [('Shoulder' + s, 'Chest', 'UpperArm' + s), ('UpperArm' + s, 'Shoulder' + s, 'LowerArm' + s), ('LowerArm' + s, 'UpperArm' + s, 'Hand' + s), ('Hand' + s, 'LowerArm' + s, 'Fingers' + s), ('Fingers' + s, 'Hand' + s, 'HandEnd' + s)]
for s in 'LR':
    BONES += [('UpperLeg' + s, 'Hips', 'LowerLeg' + s), ('LowerLeg' + s, 'UpperLeg' + s, 'Foot' + s), ('Foot' + s, 'LowerLeg' + s, 'Toe' + s)]
names = [b[0] for b in BONES]; bi = {n: i for i, n in enumerate(names)}
segs = []
for n, par, end in BONES:
    a = J[n]; b = J[end]
    if n == 'Hips': a, b = J['Pelvis0'], J['Spine']      # pelvis: crotch up to the spine joint
    segs.append((a, b))
NB = len(BONES)

TORSO = [bi[n] for n in ('Hips', 'Spine', 'Chest', 'Neck', 'Head', 'ShoulderL', 'ShoulderR')]
def arm_set(s): return [bi[n + s] for n in ('Shoulder', 'UpperArm', 'LowerArm', 'Hand', 'Fingers')] + [bi['Chest']]
def allowed_mask(Pv, arm_side):
    """arm_side: per-vertex 0 (not arm), 1 (left arm), -1 (right arm)"""
    M = np.zeros((len(Pv), NB), bool)
    na = arm_side == 0
    M[np.ix_(na, TORSO)] = True
    for side, s in ((1, 'L'), (-1, 'R')):
        same = side * Pv[:, 0] > -0.005
        up = na & same & (Pv[:, 1] > armpit - 0.01)
        M[up, bi['UpperArm' + s]] = True
        low = na & same & (Pv[:, 1] < crotch + 0.12)
        for n in ('UpperLeg', 'LowerLeg', 'Foot'): M[low, bi[n + s]] = True
        a = arm_side == side
        M[np.ix_(a, arm_set(s))] = True
    # nothing below the knees but legs
    return M

def weights(Pv, arm_side):
    D = np.stack([seg_dist(Pv, a, b) for a, b in segs], 1)
    W = 1.0 / (D + 0.01) ** 4
    W[~allowed_mask(Pv, arm_side)] = 0
    return W / W.sum(1, keepdims=True)

# ---------------------------------------------------------------- avatar: which vertices are arm (walk the surface)
P = av['P']
ids = weld_ids(P); n, e = adjacency(ids, av['I'])
Pn = np.zeros((n, 3)); Pn[ids] = P
nbr = [[] for _ in range(n)]
L = np.linalg.norm(Pn[e[:, 0]] - Pn[e[:, 1]], axis=1)
for (a, b), l in zip(e, L): nbr[a].append((b, l)); nbr[b].append((a, l))
seed = np.zeros(n, int)          # 1 arm L, 2 arm R, 3 torso/legs/head
for side, lab, s in ((1, 1, 'L'), (-1, 2, 'R')):
    d1 = seg_dist(Pn, J['LowerArm' + s], J['Hand' + s]); d2 = seg_dist(Pn, J['UpperArm' + s], J['LowerArm' + s])
    m = ((d1 < 0.06) | ((d2 < 0.06) & (Pn[:, 1] < armpit - 0.02))) & (side * Pn[:, 0] > 0.15)
    seed[m] = lab
seed[(Pn[:, 1] > J['Hips'][1]) & (Pn[:, 1] < J['Chest'][1]) & (np.abs(Pn[:, 0]) < 0.10)] = 3
seed[Pn[:, 1] > H - 0.10] = 3
seed[(Pn[:, 1] < J['LowerLeg' + 'L'][1]) & (Pn[:, 1] > 0.1)] = 3
dist = np.full(n, np.inf); lab = np.zeros(n, int); hq = []
for v in np.nonzero(seed)[0]: dist[v] = 0; lab[v] = seed[v]; hq.append((0.0, v))
heapq.heapify(hq)
while hq:
    d, v = heapq.heappop(hq)
    if d > dist[v]: continue
    for w, l in nbr[v]:
        if d + l < dist[w]: dist[w] = d + l; lab[w] = lab[v]; heapq.heappush(hq, (d + l, w))
arm_side_av = np.select([lab[ids] == 1, lab[ids] == 2], [1, -1], 0)
log('avatar arm verts', (arm_side_av != 0).sum(), 'of', len(P), ' unreached', np.isinf(dist).sum())

# ---------------------------------------------------------------- garment
garment = [k for k in meshes if k != AV]
def is_overlay(k): return k.startswith('MatShape')
def is_sleeve(k):
    p = meshes[k]['P']; c = (p.min(0) + p.max(0)) / 2
    return abs(c[0]) > 0.15 and p[:, 1].min() > crotch - 0.03 and not (p[:, 1].min() < 0.3)
Wg = {}
for k in garment:
    m = meshes[k]; Pv = m['P']
    if is_sleeve(k):
        side = 1 if Pv[:, 0].mean() > 0 else -1; arm = np.full(len(Pv), side)
    else: arm = np.zeros(len(Pv), int)
    m['arm'] = arm
    Wg[k] = weights(Pv, arm)
# stitch pattern pieces: average weights of coincident vertices across pieces (3 mm)
base = [k for k in garment if not is_overlay(k)]
allP = np.concatenate([meshes[k]['P'] for k in base]); allW = np.concatenate([Wg[k] for k in base])
key = np.round(allP / 0.004).astype(np.int64); _, gid = np.unique(key, axis=0, return_inverse=True); gid = gid.ravel()
acc = np.zeros((gid.max() + 1, NB)); np.add.at(acc, gid, allW); cnt = np.bincount(gid)
allW = acc[gid] / cnt[gid, None]
o = 0
for k in base:
    nk = len(meshes[k]['P']); Wg[k] = allW[o:o + nk]; o += nk
    ids_k = weld_ids(meshes[k]['P']); nn, ee = adjacency(ids_k, meshes[k]['I'])
    Wg[k] = smooth(Wg[k], nn, ee, ids_k, iters=3)
allP = np.concatenate([meshes[k]['P'] for k in base]); allW = np.concatenate([Wg[k] for k in base])
for k in garment:
    if is_overlay(k):
        idx, _ = nearest(meshes[k]['P'], allP); Wg[k] = allW[idx]

# ---------------------------------------------------------------- avatar weights + hide skin under the clothes
Wa = weights(P, arm_side_av)
Wa = smooth(Wa, n, e, ids, iters=4)
idx, dd = nearest(P, allP)
# skin that sits close under the clothes moves with the clothes, so it can't poke through them:
# arm skin follows the sleeve on its side, the rest follows the jacket body and trousers
allArm = np.concatenate([meshes[k]['arm'] for k in base])
idx2 = idx.copy(); dd2 = dd.copy()
for lab_ in (1, -1, 0):
    sel = arm_side_av == lab_; gsel = np.nonzero(allArm == lab_)[0]
    if sel.any() and len(gsel):
        k_, d_ = nearest(P[sel], allP[gsel]); idx2[sel] = gsel[k_]; dd2[sel] = d_
t = np.clip((0.07 - dd2) / 0.04, 0, 1)[:, None]
t[P[:, 1] > J['Neck'][1] + 0.02] = 0
Wa = t * allW[idx2] + (1 - t) * Wa
vec = allP[idx] - P
covered = (dd < 0.045) & ((vec * av['N']).sum(1) > 0.6 * dd)
keep = (P[:, 1] > J['Neck'][1] - 0.02) & ((np.abs(P[:, 0]) < 0.085) | (P[:, 1] > J['Head'][1] - 0.04))   # head and neck, not the shoulders
keep |= P[:, 1] < J['LowerLeg' + 'L'][1] - 0.15     # feet and shins (the hems swing)
for s_ in 'LR':                                     # hands and wrists (the cuffs slide)
    keep |= seg_dist(P, J['LowerArm' + s_], J['HandEnd' + s_]) < 0.075
covered &= ~keep
covered |= (P[:, 1] > 0.22) & (P[:, 1] < crotch + 0.04) & (arm_side_av == 0)   # legs, all inside the trousers
# arms inside the sleeves (the hands and wrists stay)
near_hand = np.zeros(len(P), bool)
for s_ in 'LR': near_hand |= seg_dist(P, J['LowerArm' + s_], J['HandEnd' + s_]) < 0.075
covered |= (arm_side_av != 0) & ~near_hand
# the torso inside the jacket, except the strip of chest the open zip shows
chest_window = (np.abs(P[:, 0]) < 0.12) & (P[:, 2] > J['Chest'][2] - 0.01) & (av['N'][:, 2] > 0.2) & (P[:, 1] > crotch + 0.25)
covered |= (arm_side_av == 0) & (P[:, 1] >= crotch + 0.04) & ~keep & ~chest_window
tri_cov = covered[av['I']].all(1)
log('avatar triangles hidden under clothes', tri_cov.sum(), 'of', len(av['I']))
av['I'] = av['I'][~tri_cov]

# ---------------------------------------------------------------- write the skinned GLB
def lin(c): c = np.asarray(c, float); return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
g = GLB()
g.g['extensionsUsed'] = ['EXT_texture_webp']; g.g['extensionsRequired'] = ['EXT_texture_webp']
tex_cache = {}
def webp_tex(fname, maxside):
    if fname in tex_cache: return tex_cache[fname]
    im = Image.open(os.path.join(work, 'tex', fname))
    im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB')
    im.thumbnail((maxside, maxside), Image.LANCZOS)
    buf = io.BytesIO(); im.save(buf, 'WEBP', quality=88, method=6)
    g.g['images'].append({'bufferView': g._view(buf.getvalue()), 'mimeType': 'image/webp'})
    g.g['textures'].append({'sampler': 0, 'extensions': {'EXT_texture_webp': {'source': len(g.g['images']) - 1}}})
    tex_cache[fname] = len(g.g['textures']) - 1
    return tex_cache[fname]

groups = {}   # group key -> list of mesh names
for k in meshes:
    mm = meta[k]
    if k == AV: key = ('skin', mm['texture'])
    elif mm['texture']: key = ('print', mm['texture'])
    else: key = ('fabric', tuple(np.round(mm['color'], 3)))
    groups.setdefault(key, []).append(k)
prims = []
for (kind, val), ks in groups.items():
    Ps, Ns, UVs, Is, Js, Ws = [], [], [], [], [], []; off = 0
    for k in ks:
        m = meshes[k]; W = Wa if k == AV else Wg[k]
        jj, ww = top4(W)
        Ps.append(m['P']); Ns.append(m['N']); UVs.append(m['UV']); Is.append(m['I'] + off); Js.append(jj); Ws.append(ww); off += len(m['P'])
    if kind == 'skin':
        mat = g.material('Skin', (1, 1, 1, 1), webp_tex(val, 1024), double=True, extras={'part': 'skin'})
    elif kind == 'print':
        mat = g.material('Print_' + val.split('.')[0].strip('_'), (1, 1, 1, 1), webp_tex(val, 1024), double=True, extras={'part': 'print'})
        g.g['materials'][mat]['alphaMode'] = 'BLEND'; g.g['materials'][mat].pop('alphaCutoff', None)
    else:
        mat = g.material('Fabric_%02d' % len(prims), (*lin(val), 1), None, double=True, extras={'part': 'fabric'})
    prims.append(dict(P=np.concatenate(Ps).astype(np.float32), N=np.concatenate(Ns).astype(np.float32), UV=np.concatenate(UVs).astype(np.float32),
                      I=np.concatenate(Is).astype(np.uint32), J=np.concatenate(Js), W=np.concatenate(Ws), material=mat))
# skin primitive first, prints last (drawn over the fabric)
prims.sort(key=lambda p: {'skin': 0, 'fabric': 1, 'print': 2}[g.g['materials'][p['material']]['extras']['part']])
mi = g.mesh('Character', prims)
jn = {}
for n_, par, _ in BONES:
    t = J[n_] - (J[par] if par else 0)
    jn[n_] = g.node(name=n_, translation=[float(x) for x in t])
for n_, par, _ in BONES:
    if par: g.g['nodes'][jn[par]].setdefault('children', []).append(jn[n_])
ibm = np.zeros((NB, 16), np.float32)
for i, n_ in enumerate(names):
    M = np.eye(4); M[:3, 3] = -J[n_]; ibm[i] = M.T.ravel()
g.g['skins'] = [{'joints': [jn[n_] for n_ in names], 'inverseBindMatrices': g.accessor(ibm), 'skeleton': jn['Hips']}]
mesh_node = g.node(name='Character', mesh=mi, skin=0)
root = g.node(name='FitFighter', children=[jn['Hips'], mesh_node])
g.g['scenes'][0]['nodes'] = [root]
g.save(out)
tris = sum(len(p['I']) for p in prims)
log(f'wrote {out}: {tris} triangles, {sum(len(p["P"]) for p in prims)} vertices, {len(prims)} primitives, {os.path.getsize(out)/1e6:.2f} MB')
