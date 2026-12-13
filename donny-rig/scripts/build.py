"""Build a textured, rigged character from the generated mesh.
usage: python build.py <shape.glb> <atlas.png> <out_dir>
"""
import bpy, bmesh, sys, math, os
from mathutils import Vector, Matrix, Quaternion
from mathutils.kdtree import KDTree

SRC, ATLAS, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(OUT, exist_ok=True)
HEIGHT = 1.6  # metres

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
body = next(o for o in bpy.context.scene.objects if o.type == 'MESH')
for o in list(bpy.context.scene.objects):
    if o.type == 'EMPTY':
        bpy.data.objects.remove(o)
body.parent = None
body.name = body.data.name = 'Donny'
bpy.context.view_layer.objects.active = body
body.select_set(True)
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

# ---- clean + reduce -------------------------------------------------------
bm = bmesh.new(); bm.from_mesh(body.data)
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
# keep only the largest connected piece (drops floating specks)
seen, islands = set(), []
for v in bm.verts:
    if v in seen: continue
    stack, isl = [v], []
    seen.add(v)
    while stack:
        a = stack.pop(); isl.append(a)
        for e in a.link_edges:
            b = e.other_vert(a)
            if b not in seen: seen.add(b); stack.append(b)
    islands.append(isl)
islands.sort(key=len, reverse=True)
print('islands', [len(i) for i in islands[:5]])
small = [v for isl in islands[1:] if len(isl) < 0.02 * len(islands[0]) for v in isl]
bmesh.ops.delete(bm, geom=small, context='VERTS')
bm.to_mesh(body.data); bm.free()

dec = body.modifiers.new('dec', 'DECIMATE'); dec.ratio = 0.09
bpy.ops.object.modifier_apply(modifier='dec')
print('faces after decimate', len(body.data.polygons))

# ---- image <-> mesh mapping (front orthographic) --------------------------
vs = [v.co for v in body.data.vertices]
xmin, xmax = min(v.x for v in vs), max(v.x for v in vs)
zmin, zmax = min(v.z for v in vs), max(v.z for v in vs)
PX0, PX1, PY0, PY1 = 208, 827, 63, 954          # silhouette bbox in the 1024 image
sx = (xmax - xmin) / (PX1 - PX0); sz = (zmax - zmin) / (PY1 - PY0)
def to_world(px, py):  # image pixel -> original mesh x,z
    return xmin + (px - PX0) * sx, zmax - (py - PY0) * sz
def to_px(x, z):
    return PX0 + (x - xmin) / sx, PY0 + (zmax - z) / sz

# ---- UVs: front faces -> left half of atlas, back faces -> right half -----
bm = bmesh.new(); bm.from_mesh(body.data)
uv = bm.loops.layers.uv.new('UVMap')
for f in bm.faces:
    back = f.normal.y > 0.0          # front of the character faces -Y
    c = f.calc_center_median(); cpx, cpy = to_px(c.x, c.z)
    if 300 < cpy < 352 and 445 < cpx < 590 and abs(f.normal.x) > abs(f.normal.y) * 0.8:
        for l in f.loops: l[uv].uv = (0.5 + 12 / 2048, 1 - 12 / 1024)   # jaw sides: skin swatch
        continue
    for l in f.loops:
        px, py = to_px(l.vert.co.x, l.vert.co.z)
        u = px / 1024.0 / 2.0 + (0.5 if back else 0.0)
        l[uv].uv = (u, 1.0 - py / 1024.0)
bm.to_mesh(body.data); bm.free()

img = bpy.data.images.load(ATLAS); img.pack()
mat = bpy.data.materials.new('Donny_Mat'); mat.use_nodes = True
nt = mat.node_tree; bsdf = nt.nodes['Principled BSDF']
tex = nt.nodes.new('ShaderNodeTexImage'); tex.image = img
nt.links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])
bsdf.inputs['Roughness'].default_value = 0.75
body.data.materials.append(mat)
for p in body.data.polygons: p.use_smooth = True

# ---- joint positions (image pixels, read off the front view) --------------
J = {
    'hips': (517, 585), 'spine': (517, 520), 'chest': (517, 445), 'neck': (517, 378),
    'head': (517, 340), 'head_top': (517, 63),
    'shoulder.L': (540, 395), 'upper_arm.L': (572, 407), 'forearm.L': (685, 407),
    'hand.L': (783, 407), 'hand_tip.L': (827, 407),
    'thigh.L': (555, 605), 'shin.L': (590, 760), 'foot.L': (615, 885),
    'toe.L': (630, 925), 'toe_tip.L': (640, 945),
}
for k in list(J):
    if k.endswith('.L'):
        px, py = J[k]; J[k[:-2] + '.R'] = (2 * 517 - px, py)

kd = KDTree(len(body.data.vertices))
for i, v in enumerate(body.data.vertices): kd.insert(v.co, i)
kd.balance()
def joint(name):
    x, z = to_world(*J[name])
    ys = [body.data.vertices[i].co.y for i in range(len(body.data.vertices))
          if abs(body.data.vertices[i].co.x - x) < 0.04 and abs(body.data.vertices[i].co.z - z) < 0.04]
    y = (min(ys) + max(ys)) / 2 if ys else 0.0
    if name.startswith(('toe', 'toe_tip')) and ys:
        y = min(ys) + (0.03 if name.startswith('toe.') else 0.0)   # toes point forward (-Y)
    return Vector((x, y, z))
P = {k: joint(k) for k in J}

# ---- normalise: feet on the floor, centred, HEIGHT tall --------------------
cx = to_world(517, 0)[0]
s = HEIGHT / (zmax - zmin)
T = Matrix.Scale(s, 4) @ Matrix.Translation(Vector((-cx, 0, -zmin)))
body.data.transform(T)
P = {k: T @ v for k, v in P.items()}

# ---- armature -------------------------------------------------------------
arm_data = bpy.data.armatures.new('Donny_Rig')
rig = bpy.data.objects.new('Donny_Rig', arm_data)
bpy.context.scene.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode='EDIT')
eb = arm_data.edit_bones
def bone(name, head, tail, parent=None, connect=False):
    b = eb.new(name); b.head = P[head] if isinstance(head, str) else head
    b.tail = P[tail] if isinstance(tail, str) else tail
    if parent: b.parent = eb[parent]; b.use_connect = connect
    return b
root = bone('root', Vector((0, 0, 0)), Vector((0, 0.25, 0)))
bone('hips', 'hips', 'spine', 'root')
bone('spine', 'spine', 'chest', 'hips', True)
bone('chest', 'chest', 'neck', 'spine', True)
bone('neck', 'neck', 'head', 'chest', True)
bone('head', 'head', 'head_top', 'neck', True)
for S in ('L', 'R'):
    bone(f'shoulder.{S}', P['neck'] + Vector((0, 0, -0.04)), f'upper_arm.{S}', 'chest')
    bone(f'upper_arm.{S}', f'upper_arm.{S}', f'forearm.{S}', f'shoulder.{S}', True)
    bone(f'forearm.{S}', f'forearm.{S}', f'hand.{S}', f'upper_arm.{S}', True)
    bone(f'hand.{S}', f'hand.{S}', f'hand_tip.{S}', f'forearm.{S}', True)
    bone(f'thigh.{S}', f'thigh.{S}', f'shin.{S}', 'hips')
    bone(f'shin.{S}', f'shin.{S}', f'foot.{S}', f'thigh.{S}', True)
    bone(f'foot.{S}', f'foot.{S}', f'toe.{S}', f'shin.{S}', True)
    bone(f'toe.{S}', f'toe.{S}', f'toe_tip.{S}', f'foot.{S}', True)
# consistent rolls: limbs bend forward/back around their local X
for b in eb:
    if b.name.startswith(('upper_arm', 'forearm', 'hand')):
        b.align_roll(Vector((0, -1, 0)))
    elif b.name != 'root':
        b.align_roll(Vector((0, -1, 0)) if b.name.startswith(('thigh', 'shin', 'hips', 'spine', 'chest', 'neck', 'head'))
                     else Vector((0, 0, 1)))
bpy.ops.object.mode_set(mode='OBJECT')
rig.data.display_type = 'STICK'
rig.show_in_front = True

# ---- skin: automatic (bone heat) weights ----------------------------------
bpy.ops.object.select_all(action='DESELECT')
body.select_set(True); rig.select_set(True)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.parent_set(type='ARMATURE_AUTO')
vg = body.vertex_groups
if 'root' in vg: vg.remove(vg['root'])

# head, hat, hair, glasses move rigidly with the head
head_z = P['head'].z; neck_z = P['neck'].z
names = {g.index: g.name for g in vg}
unweighted = 0
for v in body.data.vertices:
    if not v.groups: unweighted += 1
    if v.co.z > head_z + 0.02 and abs(v.co.x) < 0.30:
        for g in list(v.groups): vg[names[g.group]].remove([v.index])
        vg['head'].add([v.index], 1.0, 'REPLACE')
    elif v.co.z > neck_z and abs(v.co.x) < 0.30 and v.co.z > head_z - 0.03:
        t = (v.co.z - (head_z - 0.03)) / 0.05
        for g in list(v.groups): vg[names[g.group]].remove([v.index])
        vg['head'].add([v.index], t, 'REPLACE'); vg['neck'].add([v.index], 1 - t, 'REPLACE')
print('unweighted verts before fix', unweighted)
# fallback: give any vertex with no weight to its nearest bone
if unweighted:
    bones = [(b.name, b.head_local, b.tail_local) for b in rig.data.bones if b.name != 'root']
    def seg_d(p, a, b):
        ab = b - a; t = max(0, min(1, (p - a).dot(ab) / ab.length_squared)); return (a + t * ab - p).length
    for v in body.data.vertices:
        if not v.groups:
            n = min(bones, key=lambda B: seg_d(v.co, B[1], B[2]))[0]
            vg[n].add([v.index], 1.0, 'REPLACE')
bpy.context.view_layer.objects.active = body
bpy.ops.object.vertex_group_normalize_all(lock_active=False)

# ---- animations -----------------------------------------------------------
rig.rotation_mode = 'XYZ'
for pb in rig.pose.bones: pb.rotation_mode = 'QUATERNION'
def world_rot(pb, axis, deg):
    """rotation about an armature-space axis, expressed in the bone's rest frame"""
    B = pb.bone.matrix_local.to_3x3()
    R = Quaternion(Vector(axis), math.radians(deg)).to_matrix()
    return (B.inverted() @ R @ B).to_quaternion()
def pose(keys):
    for pb in rig.pose.bones: pb.rotation_quaternion = (1, 0, 0, 0); pb.location = (0, 0, 0)
    for name, rots in keys.items():
        pb = rig.pose.bones[name]; q = Quaternion()
        for axis, deg in rots: q = world_rot(pb, axis, deg) @ q
        pb.rotation_quaternion = q
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
ARMS_DOWN = {'upper_arm.L': [(Y, 72)], 'upper_arm.R': [(Y, -72)],
             'forearm.L': [(Y, 6)], 'forearm.R': [(Y, -6)]}
def key_all(frame):
    for pb in rig.pose.bones:
        pb.keyframe_insert('rotation_quaternion', frame=frame)
        pb.keyframe_insert('location', frame=frame)
def make_action(name, frames):
    rig.animation_data_create()
    act = bpy.data.actions.new(name); act.use_fake_user = True
    rig.animation_data.action = act
    for f, keys in frames:
        pose(keys);
        if 'hips_loc' in keys: pass
        key_all(f)
    return act

def merge(*ds):
    out = {}
    for d in ds:
        for k, v in d.items(): out[k] = out.get(k, []) + v
    return out

idle = make_action('Idle', [
    (1,  merge(ARMS_DOWN, {'chest': [(X, 0)], 'head': [(Z, 0)]})),
    (30, merge(ARMS_DOWN, {'chest': [(X, -3)], 'head': [(Z, 6)], 'upper_arm.L': [(X, -3)], 'upper_arm.R': [(X, -3)]})),
    (60, merge(ARMS_DOWN, {'chest': [(X, 0)], 'head': [(Z, 0)]})),
])
wave_up = {'upper_arm.L': [(Y, -20)], 'forearm.L': [(Y, -70)], 'upper_arm.R': [(Y, -72)], 'forearm.R': [(Y, -6)], 'head': [(Y, -5)]}
wave = make_action('Wave', [
    (1, ARMS_DOWN),
    (12, merge(wave_up, {'hand.L': [(Y, 0)]})),
    (20, merge(wave_up, {'forearm.L': [(Y, 20)]})),
    (28, merge(wave_up, {'forearm.L': [(Y, -15)]})),
    (36, merge(wave_up, {'forearm.L': [(Y, 20)]})),
    (44, merge(wave_up, {'forearm.L': [(Y, -15)]})),
    (60, ARMS_DOWN),
])
def walk_pose(ph):
    a = 28 * math.sin(ph)
    return merge(ARMS_DOWN, {
        'thigh.L': [(X, a)], 'thigh.R': [(X, -a)],
        'shin.L': [(X, -max(0, -35 * math.sin(ph - 1.2)))],
        'shin.R': [(X, -max(0, -35 * math.sin(ph + math.pi - 1.2)))],
        'upper_arm.L': [(X, -0.7 * a)], 'upper_arm.R': [(X, 0.7 * a)],
        'chest': [(Z, 5 * math.sin(ph))], 'hips': [(Z, -4 * math.sin(ph))],
    })
walk = make_action('Walk', [(1 + i * 4, walk_pose(i * math.pi / 4)) for i in range(9)])
for act in (idle, wave, walk):
    for fc in getattr(act, 'fcurves', []): fc.modifiers.new('CYCLES')
rig.animation_data.action = None
pose({})

# ---- save -----------------------------------------------------------------
bpy.context.scene.frame_start, bpy.context.scene.frame_end = 1, 60
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'donny_rigged.blend'))
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'donny_rigged.glb'), export_format='GLB',
                          export_animations=True, export_animation_mode='ACTIONS', export_skins=True)
print('BONES', len(rig.data.bones), 'VGROUPS', len(body.vertex_groups), 'FACES', len(body.data.polygons))
print('ACTIONS', [a.name for a in bpy.data.actions])
