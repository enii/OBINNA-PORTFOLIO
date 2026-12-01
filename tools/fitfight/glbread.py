import json, struct, numpy as np
def read_glb(path):
    data = open(path,'rb').read()
    _, _, total = struct.unpack_from('<III', data, 0)
    jl, _ = struct.unpack_from('<II', data, 12); js = json.loads(data[20:20+jl])
    bl, _ = struct.unpack_from('<II', data, 20+jl); bin_ = data[28+jl:28+jl+bl]
    def acc(i):
        a = js['accessors'][i]; v = js['bufferViews'][a['bufferView']]
        dt = {5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']]
        n = {'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
        off = v.get('byteOffset',0) + a.get('byteOffset',0)
        isz = np.dtype(dt).itemsize; stride = v.get('byteStride', isz*n)
        if stride == isz*n:
            arr = np.frombuffer(bin_, dtype=dt, count=a['count']*n, offset=off)
        else:
            raw = np.frombuffer(bin_, dtype=np.uint8, count=stride*(a['count']-1)+isz*n, offset=off)
            idx = (np.arange(a['count'])[:,None]*stride + np.arange(isz*n)[None,:])
            arr = raw[idx].copy().view(dt).ravel()
        return arr.reshape(-1,n) if n>1 else arr
    meshes = {}
    for m in js['meshes']:
        p = m['primitives'][0]
        meshes[m['name']] = dict(P=acc(p['attributes']['POSITION']).astype(np.float64), N=acc(p['attributes']['NORMAL']).astype(np.float32),
                                 UV=acc(p['attributes']['TEXCOORD_0']).astype(np.float32), I=acc(p['indices']).astype(np.int64).reshape(-1,3))
    return meshes
