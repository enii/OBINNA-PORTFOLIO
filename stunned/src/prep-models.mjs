// Decode a Draco .glb, report what is in it, and write a plain glTF .json the site can load:
//   node prep-models.mjs STUN_Item.glb ../models/item.json [nocolor]
// DROP=Name,... leaves out the nodes whose names start with those (the sneakers: DROP=Sneaker_L keeps the right shoe only)
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, quantize, dedup, prune, simplify, getBounds } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import draco3d from 'draco3dgltf';
import fs from 'fs';
import path from 'path';

const [src, out, mode] = process.argv.slice(2);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule() });
const doc = await io.read(src);
const root = doc.getRoot();
for (const e of root.listExtensionsUsed()) if (e.extensionName === 'KHR_draco_mesh_compression') e.dispose();

const info = () => {
  for (const m of root.listMeshes()) for (const p of m.listPrimitives()) {
    const pos = p.getAttribute('POSITION'), col = p.getAttribute('COLOR_0'), idx = p.getIndices();
    let cs = '';
    if (col) { const a = col.getArray(), n = col.getElementSize(); let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
      const norm = col.getNormalized() ? (a instanceof Uint16Array ? 65535 : 255) : 1;
      for (let i = 0; i < a.length; i += n) for (let k = 0; k < 3; k++) { const v = a[i + k] / norm; mn[k] = Math.min(mn[k], v); mx[k] = Math.max(mx[k], v); }
      cs = ` COLOR_0 min ${mn.map(v => v.toFixed(2))} max ${mx.map(v => v.toFixed(2))}`; }
    console.log(`  ${p.getMaterial()?.getName()} verts ${pos.getCount()} tris ${idx ? idx.getCount() / 3 : '-'}${cs}`);
  }
};
console.log(path.basename(src)); info();

// what is dropped here goes for good: prune below removes its mesh, material and textures too
for (const name of (process.env.DROP || '').split(',').filter(Boolean))
  for (const n of root.listNodes()) if (n.getName().startsWith(name)) { console.log(' dropping', n.getName()); n.dispose(); }

if (mode === 'nocolor') for (const m of root.listMeshes()) for (const p of m.listPrimitives()) { const c = p.getAttribute('COLOR_0'); if (c) { p.setAttribute('COLOR_0', null); c.dispose(); } }

// untextured materials have no use for UVs, and per-triangle UVs stop vertices from being shared
for (const m of root.listMeshes()) for (const p of m.listPrimitives()) { const mat = p.getMaterial(); if (mat && !mat.getBaseColorTexture() && !mat.getNormalTexture()) { const t = p.getAttribute('TEXCOORD_0'); if (t) { p.setAttribute('TEXCOORD_0', null); t.dispose(); } } }
await doc.transform(dedup(), weld());
const ratio = parseFloat(process.env.SIMPLIFY || '0');
if (ratio) { await MeshoptSimplifier.ready; await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio, error: 0.0004 })); }
await doc.transform(prune(), quantize({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12, quantizeColor: 8 }));
console.log(' after:'); info();
const b = getBounds(root.listScenes()[0]);
console.log(' bounds', b.min.map(v => v.toFixed(3)), b.max.map(v => v.toFixed(3)));
// textures become separate files next to the model, so the page never needs blob: URLs
root.listTextures().forEach(t => t.setURI(t.getName().toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.jpg'));
// one .json file per model: standard glTF with the geometry embedded as base64 (served as JSON everywhere);
// viewer.js turns it back into binary in memory, so the page never fetches data: URLs
const { json, resources } = await io.writeJSON(doc);
for (const [uri, data] of Object.entries(resources)) {
  if (uri.endsWith('.jpg') || uri.endsWith('.png')) fs.writeFileSync(path.join(path.dirname(out), uri), data);
  else { const b = json.buffers.find(x => x.uri === uri); b.uri = 'data:application/octet-stream;base64,' + Buffer.from(data).toString('base64'); }
}
fs.writeFileSync(out, JSON.stringify(json));
console.log('  wrote', out, fs.statSync(out).size);
