"""Static GLB of the kept pieces, in metres, colours linear, for simplification."""
import sys, os, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from glb import GLB
work, out = sys.argv[1], sys.argv[2]
d = np.load(os.path.join(work,'mesh.npz')); ms = json.load(open(os.path.join(work,'meshes.json')))
def lin(c): c=np.asarray(c); return np.where(c<=0.04045, c/12.92, ((c+0.055)/1.055)**2.4)
g = GLB(); root=[]
for i,m in enumerate(ms):
    if m['name'].startswith('StitchMatShape'): continue
    mat = g.material(m['name'], (*lin(m['color']),1))
    P = d[f'{i}_P']*0.1
    UV = np.stack([d[f'{i}_UV'][:,0], 1-d[f'{i}_UV'][:,1]],1).astype(np.float32)
    mi = g.mesh(m['name'], [dict(P=P, N=d[f'{i}_N'], UV=UV, I=d[f'{i}_I'], material=mat)])
    root.append(g.node(name=m['name'], mesh=mi))
g.g['scenes'][0]['nodes']=root
g.save(out)
