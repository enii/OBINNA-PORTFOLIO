// Tessellate a STEP (CAD) model and write a glTF .json the site can load, like prep-models.mjs does for .glb files:
//   node prep-step.mjs slide.stp ../models/slides.json Slide '#e8e8ec'
// The model gets one material, named by the third argument, which lobby.js can recolour by that name.
// DEFLECTION (default 0.0007, as a share of the model's size) sets how finely curves are cut into triangles.
// ROT=x:-90 turns a Z-up model (Rhino's) the right way up for three.js, which is Y-up.
import fs from 'fs';
import occtimportjs from 'occt-import-js';
import { Document, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, quantize, getBounds } from '@gltf-transform/functions';

const [src, out, matName = 'Slide', hex = '#e8e8ec'] = process.argv.slice(2);
const occt = await occtimportjs();
const r = occt.ReadStepFile(new Uint8Array(fs.readFileSync(src)), {
  linearUnit: 'millimeter', linearDeflectionType: 'bounding_box_ratio',
  linearDeflection: +(process.env.DEFLECTION || 0.0007), angularDeflection: 0.3
});
if (!r.success || !r.meshes.length) throw new Error('could not read ' + src);

const rot = (process.env.ROT || 'x:-90').split(',').filter(Boolean).map(s => { const [a, d] = s.split(':'); return [a, +d * Math.PI / 180] });
const turn = (arr) => {
  for (const [a, t] of rot) {
    const c = Math.cos(t), s = Math.sin(t);
    for (let i = 0; i < arr.length; i += 3) {
      const [x, y, z] = [arr[i], arr[i + 1], arr[i + 2]];
      if (a === 'x') { arr[i + 1] = y * c - z * s; arr[i + 2] = y * s + z * c }
      else if (a === 'y') { arr[i] = x * c + z * s; arr[i + 2] = -x * s + z * c }
      else { arr[i] = x * c - y * s; arr[i + 1] = x * s + y * c }
    }
  }
  return arr;
};
const lin = v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const rgb = [1, 3, 5].map(i => lin(parseInt(hex.slice(i, i + 2), 16) / 255));

const doc = new Document(), buffer = doc.createBuffer();
const acc = (type, arr) => doc.createAccessor().setType(type).setArray(arr).setBuffer(buffer);
const mat = doc.createMaterial(matName).setBaseColorFactor([...rgb, 1]).setRoughnessFactor(0.55).setMetallicFactor(0);
const mesh = doc.createMesh(matName);
let tris = 0;
for (const m of r.meshes) {
  const prim = doc.createPrimitive()
    .setAttribute('POSITION', acc('VEC3', turn(new Float32Array(m.attributes.position.array))))
    .setAttribute('NORMAL', acc('VEC3', turn(new Float32Array(m.attributes.normal.array))))
    .setIndices(acc('SCALAR', new Uint32Array(m.index.array)))
    .setMaterial(mat);
  mesh.addPrimitive(prim); tris += m.index.array.length / 3;
}
doc.createScene(matName).addChild(doc.createNode(matName).setMesh(mesh));
await doc.transform(weld(), quantize({ quantizePosition: 14, quantizeNormal: 10 }));
const b = getBounds(doc.getRoot().listScenes()[0]);
console.log(src, 'triangles', tris, 'bounds', b.min.map(v => v.toFixed(1)), b.max.map(v => v.toFixed(1)));

// one .json per model, geometry embedded as base64: see prep-models.mjs
const { json, resources } = await new NodeIO().registerExtensions(ALL_EXTENSIONS).writeJSON(doc);
for (const [uri, data] of Object.entries(resources)) { const x = json.buffers.find(y => y.uri === uri); x.uri = 'data:application/octet-stream;base64,' + Buffer.from(data).toString('base64'); }
fs.writeFileSync(out, JSON.stringify(json));
console.log('  wrote', out, fs.statSync(out).size);
