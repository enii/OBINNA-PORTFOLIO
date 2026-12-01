"""Turn a CLO3D export (avatar + garment, binary FBX) into a rigged fighter for Fit Fight.

    python3 tools/fitfight/build_fighter.py path/to/character.fbx fitfight/assets/fighter.glb

Needs Python 3 with numpy and Pillow, and Node with this folder's packages (run `npm install`
in tools/fitfight once). The steps:
  1. extract.py     pull the meshes, materials and embedded textures out of the FBX
  2. staticglb.py   write them as a plain GLB in metres (the stitch threads are dropped)
  3. simplify.mjs   cut the triangle count (the avatar ~90%, the garment ~80%) with meshoptimizer
  4. autorig.py     place a 21-bone skeleton from the avatar's proportions, weight the body and clothes
                    to it, hide the skin the clothes cover, and write the final GLB with WebP textures
"""
import sys, os, json, subprocess, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
# how hard to simplify each kind of mesh: avatar (Mesh_0), prints (MatShape), pattern pieces
RULES = [
    {"prefix": "Mesh_0", "ratio": 0.09, "error": 0.004},
    {"prefix": "MatShape", "ratio": 0.25, "error": 0.002},
    {"prefix": "Pattern", "ratio": 0.2, "error": 0.002},
]

def run(*args, **kw):
    print('>', ' '.join(os.path.basename(a) if os.path.isabs(a) else a for a in args[0]), flush=True)
    subprocess.run(*args, check=True, **kw)

def main(fbx, out):
    fbx, out = os.path.abspath(fbx), os.path.abspath(out)
    with tempfile.TemporaryDirectory() as work:
        run([sys.executable, os.path.join(HERE, 'extract.py'), fbx, work], stdout=subprocess.DEVNULL)
        run([sys.executable, os.path.join(HERE, 'staticglb.py'), work, os.path.join(work, 'static.glb')])
        run(['node', os.path.join(HERE, 'simplify.mjs'), os.path.join(work, 'static.glb'), os.path.join(work, 'simple.glb'), json.dumps(RULES)],
            cwd=HERE, stdout=subprocess.DEVNULL)
        run([sys.executable, os.path.join(HERE, 'autorig.py'), os.path.join(work, 'simple.glb'), work, out])

if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
