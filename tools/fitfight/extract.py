"""Pull meshes, materials and embedded textures out of a CLO3D binary FBX into an .npz + image files."""
import sys, os, json
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fbxparse import parse

def child(n, name):
    for c in n['children']:
        if c['name']==name: return c
def children(n, name): return [c for c in n['children'] if c['name']==name]
def nm(o): return o['props'][1].split('\x00\x01')[0]

def layer_values(le, key, idxkey, npoly_verts, pvi_ctrl, ncomp):
    mapping = child(le,'MappingInformationType')['props'][0]
    ref = child(le,'ReferenceInformationType')['props'][0]
    vals = np.asarray(child(le,key)['props'][0], dtype=np.float64).reshape(-1, ncomp)
    if mapping == 'ByPolygonVertex':
        if ref == 'IndexToDirect':
            idx = np.asarray(child(le,idxkey)['props'][0])
            return vals[idx]
        return vals
    if mapping in ('ByVertice','ByVertex','ByControlPoint'):
        if ref == 'IndexToDirect':
            idx = np.asarray(child(le,idxkey)['props'][0])
            vals = vals[idx]
        return vals[pvi_ctrl]
    raise ValueError(mapping)

def extract(path, outdir):
    ver, nodes = parse(path)
    top = {n['name']:n for n in nodes}
    objs = {o['props'][0]:o for o in top['Objects']['children']}
    conns = top['Connections']['children']
    parents = {}
    for c in conns:
        a,b = c['props'][1], c['props'][2]
        parents.setdefault(a,[]).append(b)
    kids = {}
    for c in conns:
        a,b = c['props'][1], c['props'][2]
        kids.setdefault(b,[]).append((a, c['props'][3] if len(c['props'])>3 else ''))
    # textures
    videos = {}
    os.makedirs(os.path.join(outdir,'tex'), exist_ok=True)
    content_by_name = {}
    for k,o in objs.items():
        if o['name']=='Video':
            c = child(o,'Content')
            fname = nm(o).split('/')[-1].strip().replace(' ','_')
            if c and c['props'] and len(c['props'][0])>0:
                content_by_name[fname] = c['props'][0]
            videos[k] = fname
    for fname, data in content_by_name.items():
        open(os.path.join(outdir,'tex',fname),'wb').write(data)
    meshes = []
    arrays = {}
    for k,o in objs.items():
        if o['name']!='Model' or o['props'][2]!='Mesh': continue
        name = nm(o)
        geo = [objs[a] for a,_ in kids.get(k,[]) if a in objs and objs[a]['name']=='Geometry'][0]
        mats = [a for a,_ in kids.get(k,[]) if a in objs and objs[a]['name']=='Material']
        mat = objs[mats[0]]
        props = {p['props'][0]: p['props'][4:] for p in child(mat,'Properties70')['children']}
        tex = None
        for a,rel in kids.get(mats[0],[]):
            if a in objs and objs[a]['name']=='Texture' and rel=='DiffuseColor':
                for v,_ in kids.get(a,[]):
                    if v in videos: tex = videos[v]
        # transform (only translation expected)
        mprops = {p['props'][0]: p['props'][4:] for p in child(o,'Properties70')['children']} if child(o,'Properties70') else {}
        t = np.array(mprops.get('Lcl Translation',[0,0,0]), dtype=np.float64)
        verts = np.asarray(child(geo,'Vertices')['props'][0], dtype=np.float64).reshape(-1,3) + t
        pvi = np.asarray(child(geo,'PolygonVertexIndex')['props'][0], dtype=np.int64)
        ends = pvi < 0
        ctrl = np.where(ends, ~pvi, pvi)
        le_n = child(geo,'LayerElementNormal'); le_uv = child(geo,'LayerElementUV')
        nrm = layer_values(le_n,'Normals','NormalsIndex',len(pvi),ctrl,3)
        uv = layer_values(le_uv,'UV','UVIndex',len(pvi),ctrl,2) if le_uv else np.zeros((len(pvi),2))
        # triangulate (fan) polygons
        end_pos = np.nonzero(ends)[0]
        start_pos = np.concatenate([[0], end_pos[:-1]+1])
        tris = []
        sizes = end_pos - start_pos + 1
        for s in np.unique(sizes):
            sel = start_pos[sizes==s]
            for j in range(1, s-1):
                tris.append(np.stack([sel, sel+j, sel+j+1], axis=1))
        tris = np.concatenate(tris)
        # weld corners into vertices on (ctrl, normal, uv)
        key = np.concatenate([ctrl[:,None].astype(np.float64), np.round(nrm,4), np.round(uv,5)], axis=1)
        uniq, inv = np.unique(key, axis=0, return_inverse=True)
        inv = inv.ravel()
        first = np.zeros(len(uniq), dtype=np.int64); first[inv[::-1]] = np.arange(len(inv))[::-1]
        P = (verts[ctrl[first]] * 0.01).astype(np.float32)   # cm -> m
        N = nrm[first].astype(np.float32)
        N /= np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-8)
        UV = uv[first].astype(np.float32)
        I = inv[tris].astype(np.uint32)
        arrays[f'{len(meshes)}_P']=P; arrays[f'{len(meshes)}_N']=N; arrays[f'{len(meshes)}_UV']=UV; arrays[f'{len(meshes)}_I']=I
        arrays[f'{len(meshes)}_C']=ctrl[first].astype(np.int64)
        meshes.append(dict(name=name, material=nm(mat), color=list(props.get('DiffuseColor',[1,1,1])), texture=tex, verts=len(P), tris=len(I)))
    np.savez_compressed(os.path.join(outdir,'mesh.npz'), **arrays)
    json.dump(meshes, open(os.path.join(outdir,'meshes.json'),'w'), indent=1)
    return meshes

if __name__=='__main__':
    ms = extract(sys.argv[1], sys.argv[2])
    for m in ms: print(m)
