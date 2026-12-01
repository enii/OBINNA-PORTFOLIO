"""Read a binary FBX (7.x) into nested dicts: {name, props, children}. Arrays come back as numpy arrays."""
import struct, zlib, sys
def parse(path):
    data = open(path,'rb').read()
    ver = struct.unpack_from('<I', data, 23)[0]
    big = ver >= 7500
    pos = 27
    def read_props(p, n):
        props=[]
        for _ in range(n):
            t = chr(data[p]); p+=1
            if t=='Y': v=struct.unpack_from('<h',data,p)[0]; p+=2
            elif t=='C': v=bool(data[p]); p+=1
            elif t=='I': v=struct.unpack_from('<i',data,p)[0]; p+=4
            elif t=='F': v=struct.unpack_from('<f',data,p)[0]; p+=4
            elif t=='D': v=struct.unpack_from('<d',data,p)[0]; p+=8
            elif t=='L': v=struct.unpack_from('<q',data,p)[0]; p+=8
            elif t in 'fdlib':
                ln,enc,cl = struct.unpack_from('<III',data,p); p+=12
                raw = data[p:p+cl]; p+=cl
                if enc==1: raw = zlib.decompress(raw)
                import numpy as np
                dt = {'f':'<f4','d':'<f8','l':'<i8','i':'<i4','b':'u1'}[t]
                v = np.frombuffer(raw, dtype=dt)
            elif t in 'SR':
                ln = struct.unpack_from('<I',data,p)[0]; p+=4
                v = data[p:p+ln]; p+=ln
                if t=='S': v = v.decode('utf-8','replace')
            else: raise ValueError(t)
            props.append(v)
        return props, p
    def read_node(p):
        if big:
            end,np_,plen = struct.unpack_from('<QQQ',data,p); p+=24
        else:
            end,np_,plen = struct.unpack_from('<III',data,p); p+=12
        if end==0: return None, p
        nl = data[p]; p+=1
        name = data[p:p+nl].decode(); p+=nl
        props, p2 = read_props(p, np_)
        p = p + plen
        children=[]
        sentinel = 25 if big else 13
        while p < end - 0:
            if end - p == sentinel and data[p:end]==b'\0'*sentinel:
                p = end; break
            c, p = read_node(p)
            if c is None: break
            children.append(c)
        return {'name':name,'props':props,'children':children}, end
    nodes=[]
    while pos < len(data)-200:
        n, pos = read_node(pos)
        if n is None: break
        nodes.append(n)
    return ver, nodes
