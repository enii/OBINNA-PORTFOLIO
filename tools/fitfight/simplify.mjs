import { NodeIO } from '@gltf-transform/core';
import { weld, simplifyPrimitive, prune } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
const [,, inp, out, cfgJson] = process.argv;
const cfg = JSON.parse(cfgJson);
await MeshoptSimplifier.ready;
const io = new NodeIO();
const doc = await io.read(inp);
await doc.transform(weld());
let before=0, after=0;
for (const mesh of doc.getRoot().listMeshes()) {
  const name = mesh.getName();
  const rule = cfg.find(r => name.startsWith(r.prefix)) || cfg[cfg.length-1];
  for (const prim of mesh.listPrimitives()) {
    const n0 = prim.getIndices().getCount()/3; before += n0;
    if (rule.ratio < 1) simplifyPrimitive(prim, { simplifier: MeshoptSimplifier, ratio: rule.ratio, error: rule.error, lockBorder: !!rule.lockBorder });
    const n1 = prim.getIndices().getCount()/3; after += n1;
    console.log(name.padEnd(24), n0, '->', n1);
  }
}
await doc.transform(prune({ keepAttributes: true, keepLeaves: true }));
console.log('total', before, '->', after);
await io.write(out, doc);
