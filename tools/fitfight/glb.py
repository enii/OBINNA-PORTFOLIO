"""Minimal glTF 2.0 binary writer (meshes, materials, textures, optional skin)."""
import json, struct, numpy as np

class GLB:
    def __init__(self):
        self.bin = bytearray(); self.g = {'asset':{'version':'2.0','generator':'fitfight-build'},
            'buffers':[], 'bufferViews':[], 'accessors':[], 'meshes':[], 'nodes':[], 'materials':[],
            'textures':[], 'images':[], 'samplers':[{'magFilter':9729,'minFilter':9987,'wrapS':10497,'wrapT':10497}],
            'scenes':[{'nodes':[]}], 'scene':0}
        self.img_cache = {}
    def _view(self, data, target=None):
        while len(self.bin) % 4: self.bin.append(0)
        off = len(self.bin); self.bin += data
        v = {'buffer':0,'byteOffset':off,'byteLength':len(data)}
        if target: v['target']=target
        self.g['bufferViews'].append(v); return len(self.g['bufferViews'])-1
    def accessor(self, arr, target=None, minmax=False, normalized=False):
        arr = np.ascontiguousarray(arr)
        ctype = {np.dtype('float32'):5126, np.dtype('uint32'):5125, np.dtype('uint16'):5123, np.dtype('uint8'):5121}[arr.dtype]
        n = arr.shape[1] if arr.ndim>1 else 1
        typ = {1:'SCALAR',2:'VEC2',3:'VEC3',4:'VEC4',16:'MAT4'}[n]
        a = {'bufferView':self._view(arr.tobytes(), target),'componentType':ctype,'count':arr.shape[0],'type':typ}
        if normalized: a['normalized']=True
        if minmax: a['min']=arr.min(0).tolist(); a['max']=arr.max(0).tolist()
        self.g['accessors'].append(a); return len(self.g['accessors'])-1
    def image(self, data, mime):
        key = hash(data)
        if key in self.img_cache: return self.img_cache[key]
        self.g['images'].append({'bufferView':self._view(data),'mimeType':mime})
        self.g['textures'].append({'source':len(self.g['images'])-1,'sampler':0})
        self.img_cache[key] = len(self.g['textures'])-1
        return self.img_cache[key]
    def material(self, name, color=(1,1,1,1), tex=None, alpha=False, double=True, rough=0.9, extras=None):
        m = {'name':name,'pbrMetallicRoughness':{'baseColorFactor':list(color),'metallicFactor':0.0,'roughnessFactor':rough},'doubleSided':double}
        if tex is not None: m['pbrMetallicRoughness']['baseColorTexture']={'index':tex}
        if alpha: m['alphaMode']='MASK'; m['alphaCutoff']=0.5
        if extras: m['extras']=extras
        self.g['materials'].append(m); return len(self.g['materials'])-1
    def mesh(self, name, prims):
        out=[]
        for p in prims:
            attrs={'POSITION':self.accessor(p['P'],34962,minmax=True),'NORMAL':self.accessor(p['N'],34962)}
            if p.get('UV') is not None: attrs['TEXCOORD_0']=self.accessor(p['UV'],34962)
            if p.get('J') is not None: attrs['JOINTS_0']=self.accessor(p['J'],34962)
            if p.get('W') is not None: attrs['WEIGHTS_0']=self.accessor(p['W'],34962)
            I = p['I'].ravel()
            I = I.astype(np.uint16) if I.max()<65535 else I.astype(np.uint32)
            out.append({'attributes':attrs,'indices':self.accessor(I,34963),'material':p['material']})
        self.g['meshes'].append({'name':name,'primitives':out}); return len(self.g['meshes'])-1
    def node(self, **kw):
        self.g['nodes'].append(kw); return len(self.g['nodes'])-1
    def save(self, path):
        g = self.g
        for k in ['textures','images','materials','samplers']:
            if not g[k]: g.pop(k)
        g['buffers']=[{'byteLength':len(self.bin)}]
        js = json.dumps(g, separators=(',',':')).encode()
        while len(js)%4: js += b' '
        while len(self.bin)%4: self.bin.append(0)
        total = 12 + 8+len(js) + 8+len(self.bin)
        with open(path,'wb') as f:
            f.write(struct.pack('<III',0x46546C67,2,total))
            f.write(struct.pack('<II',len(js),0x4E4F534A)); f.write(js)
            f.write(struct.pack('<II',len(self.bin),0x004E4942)); f.write(bytes(self.bin))
