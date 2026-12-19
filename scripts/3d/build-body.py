"""Builds src/three/body.bin from the CC0 MakeHuman base mesh, default skeleton and weights.

Download into a folder (default /tmp/dl/mh):
  makehuman/data/3dobjs/base.obj, makehuman/data/rigs/default.mhskel, makehuman/data/rigs/default_weights.mhw
from https://github.com/makehumancommunity/makehuman (assets released as CC0).
Run: python3 -I scripts/3d/build-body.py /tmp/dl/mh src/three/body.bin

Output layout (little endian): u32 header length, JSON header, then aligned arrays
  position int16x3 (metres * 10000), index uint16x3, skinIndex uint8x4, skinWeight uint8x4,
  part uint8 (region index, +128 when covered by clothing), pick uint8 (picker zone index).
Facial, tongue, eye and breast bones are folded into their nearest kept parent.
"""
import json, struct, sys
import numpy as np

src, out = sys.argv[1], sys.argv[2]
V = []
faces = {}
g = None
for line in open(f'{src}/base.obj'):
    if line.startswith('v '):
        V.append([float(x) for x in line.split()[1:4]])
    elif line.startswith('g '):
        g = line.split()[1]
    elif line.startswith('f '):
        faces.setdefault(g, []).append([int(t.split('/')[0]) - 1 for t in line.split()[1:]])
V = np.array(V) * 0.1  # decimetres -> metres

skel = json.load(open(f'{src}/default.mhskel'))
weights = json.load(open(f'{src}/default_weights.mhw'))['weights']
joint = lambda name: V[skel['joints'][name]].mean(0)

DROP = ('levator', 'oculi', 'orbicularis', 'oris', 'risorius', 'temporalis', 'tongue', 'special', 'eye', 'jaw', 'breast')
bones = {n: b for n, b in skel['bones'].items() if not n.startswith(DROP)}

def kept(name):
    while name not in bones:
        name = skel['bones'][name]['parent']
    return name

order = []
def visit(n):
    order.append(n)
    for c in sorted(k for k, b in bones.items() if b['parent'] == n):
        visit(c)
visit('root')
bidx = {n: i for i, n in enumerate(order)}

groups = ['body', 'helper-l-eye', 'helper-r-eye']
F = [f for gname in groups for f in faces[gname]]
used = np.unique(np.concatenate([np.array(f) for f in F]))
remap = -np.ones(len(V), int)
remap[used] = np.arange(len(used))
tris = []
for f in F:
    f = remap[f]
    tris += [[f[0], f[1], f[2]], [f[0], f[2], f[3]]]
tris = np.array(tris)

W = np.zeros((len(V), len(order)))
for name, lst in weights.items():
    k = bidx[kept(name)]
    for vi, w in lst:
        W[vi, k] += w
eyes = np.unique(np.concatenate([np.array(f) for gname in groups[1:] for f in faces[gname]]))
W[eyes] = 0
W[eyes, bidx['head']] = 1
W = W[used]
top = np.argsort(-W, 1)[:, :4]
tw = np.take_along_axis(W, top, 1)
tw = tw / np.maximum(tw.sum(1, keepdims=True), 1e-9)
q = np.round(tw * 255).astype(int)
q[:, 0] += 255 - q.sum(1)

# Body-part label of every vertex (for the picker): the region of its dominant bone, refined by height.
P = V[used]
def region(bone):
    b = bone
    if b.startswith(('finger', 'metacarpal', 'wrist')): return 'hand'
    if b.startswith('lowerarm'): return 'forearm'
    if b.startswith('upperarm'): return 'arm'
    if b.startswith(('clavicle', 'shoulder')): return 'shoulder'
    if b.startswith(('toe', 'foot')): return 'foot'
    if b.startswith('lowerleg'): return 'leg'
    if b.startswith('upperleg'): return 'thigh'
    if b.startswith('pelvis') or b == 'root': return 'hip'
    if b in ('spine05', 'spine04'): return 'abdomen'
    if b in ('spine03', 'spine02', 'spine01'): return 'chest'
    if b.startswith('neck'): return 'neck'
    return 'head'
PARTS = ['head', 'neck', 'chest', 'abdomen', 'hip', 'shoulder', 'arm', 'forearm', 'hand', 'thigh', 'leg', 'foot']
dom = np.argmax(W, 1)
part = np.array([PARTS.index(region(order[d])) for d in dom], np.uint8)
# Clothing: a fitted top and shorts (chest, abdomen, pelvis and the upper thighs), stored in the high bit.
cloth = np.isin(part, [PARTS.index(r) for r in ('chest', 'abdomen', 'hip')]) | ((part == PARTS.index('thigh')) & (P[:, 1] > -0.17))
part = part | (cloth.astype(np.uint8) << 7)

# Picker zones (RADKIT body-part ids): refine the regions around the joints.
PICK = ['skull', 'cspine', 'chest', 'abdomen', 'hip', 'shoulder', 'arm', 'elbow', 'forearm', 'wrist', 'hand', 'thigh', 'knee', 'leg', 'ankle', 'foot']
base = {'head': 'skull', 'neck': 'cspine', 'chest': 'chest', 'abdomen': 'abdomen', 'hip': 'hip', 'shoulder': 'shoulder', 'arm': 'arm',
        'forearm': 'forearm', 'hand': 'hand', 'thigh': 'thigh', 'leg': 'leg', 'foot': 'foot'}
pick = np.array([PICK.index(base[PARTS[k & 127]]) for k in part], np.uint8)
def near(bone_head, r, regions, name):
    for side in 'LR':
        c = joint(skel['bones'][f'{bone_head}.{side}']['head'])
        d = np.linalg.norm(P - c, axis=1)
        m = (d < r) & np.isin(part & 127, [PARTS.index(x) for x in regions])
        pick[m] = PICK.index(name)
near('lowerarm01', 0.065, ['arm', 'forearm'], 'elbow')
near('wrist', 0.045, ['forearm', 'hand'], 'wrist')
near('lowerleg01', 0.085, ['thigh', 'leg'], 'knee')
near('foot', 0.06, ['leg', 'foot'], 'ankle')

hdr = {
    'bones': [{'name': n, 'parent': (bidx[bones[n]['parent']] if bones[n]['parent'] else -1), 'head': [round(x, 5) for x in joint(bones[n]['head']).tolist()], 'tail': [round(x, 5) for x in joint(bones[n]['tail']).tolist()]} for n in order],
    'vertices': int(len(used)),
    'triangles': int(len(tris)),
    'parts': PARTS,
    'pick': PICK,
    'scale': 1e-4,
    'license': 'Mesh, skeleton and weights: MakeHuman base assets, CC0 (makehumancommunity.org).'
}
hj = json.dumps(hdr, separators=(',', ':')).encode()
hj += b' ' * ((4 - (len(hj) + 4) % 4) % 4)
pos = np.round(P / 1e-4).astype('<i2')
with open(out, 'wb') as fh:
    fh.write(struct.pack('<I', len(hj)) + hj)
    for arr in [pos, tris.astype('<u2'), top.astype('u1'), q.astype('u1'), part, pick]:
        b = arr.tobytes()
        fh.write(b + b'\0' * ((4 - len(b) % 4) % 4))
print(len(order), 'bones', len(used), 'verts', len(tris), 'tris', 'bbox', P.min(0), P.max(0))
