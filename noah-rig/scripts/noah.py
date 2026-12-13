"""NOAH: mesh from 4 views, texture projected from the 4 views, toon look, rig, animations.
usage: python noah.py <shape.glb> <turn_dir> <work_dir> <out_dir>
"""
import bpy, bmesh, sys, math, os
from mathutils import Vector, Matrix, Quaternion
from mathutils.bvhtree import BVHTree
import numpy as np

SRC, TURN, WORK, OUT = sys.argv[1:5]
os.makedirs(OUT, exist_ok=True)
HEIGHT = 1.15   # NOAH is shorter than Donny

# ---------------------------------------------------------------- atlas from the 4 views
from PIL import Image
from scipy import ndimage as nd
VIEWS = ['front', 'back', 'left', 'right']          # left = seen from the character's right (-X)
CELL = 1024
atlas = Image.new('RGB', (2 * CELL, 2 * CELL))
for i, v in enumerate(VIEWS):
    im = Image.open(os.path.join(TURN, f'noah_{v}.png')).convert('RGBA')
    a0 = np.array(im)
    if v in ('front', 'back'):                       # paint out the drawn arms; new arms are modelled
        cx = a0.shape[1] / 2
        for y in range(224, 352):
            for x in range(a0.shape[1]):
                if x < cx - 40 and a0[y, x, 3] > 0: a0[y, x] = a0[y, int(cx - 33)]
                if x > cx + 40 and a0[y, x, 3] > 0: a0[y, x] = a0[y, int(cx + 33)]
    im = Image.fromarray(a0).resize((im.width * 3, im.height * 3), Image.LANCZOS)
    a = np.array(im)
    core = nd.binary_erosion(a[..., 3] > 200, iterations=14)     # drop the white sticker edge
    idx = nd.distance_transform_edt(~core, return_distances=False, return_indices=True)
    rgb = a[..., :3][idx[0], idx[1]]
    cell = Image.fromarray(rgb).resize((CELL, CELL), Image.LANCZOS)
    atlas.paste(cell, ((i % 2) * CELL, (i // 2) * CELL))
atlas_path = os.path.join(WORK, 'noah_atlas.png'); atlas.save(atlas_path)

# ---------------------------------------------------------------- mesh
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
bpy.ops.import_scene.gltf(filepath=SRC)
body = next(o for o in sc.objects if o.type == 'MESH')
for o in list(sc.objects):
    if o.type == 'EMPTY': bpy.data.objects.remove(o)
body.name = body.data.name = 'NOAH'
bpy.context.view_layer.objects.active = body; body.select_set(True)
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
bm = bmesh.new(); bm.from_mesh(body.data)
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
bm.to_mesh(body.data); bm.free()
dec = body.modifiers.new('dec', 'DECIMATE'); dec.ratio = 0.08
bpy.ops.object.modifier_apply(modifier='dec')

vs = [v.co for v in body.data.vertices]
mn = Vector([min(v[i] for v in vs) for i in range(3)]); mx = Vector([max(v[i] for v in vs) for i in range(3)])
s = HEIGHT / (mx.z - mn.z)
T = Matrix.Scale(s, 4) @ Matrix.Translation(Vector((-(mn.x + mx.x) / 2, -(mn.y + mx.y) / 2, -mn.z)))
body.data.transform(T)
vs = [v.co for v in body.data.vertices]
mn = Vector([min(v[i] for v in vs) for i in range(3)]); mx = Vector([max(v[i] for v in vs) for i in range(3)])
D = mx - mn
print('size', D)

# ---------------------------------------------------------------- armature (joints read off the 279x478 front view)
FW, FH = 279.0, 478.0
def J2(px, py):
    x = mn.x + px / FW * D.x; z = mx.z - py / FH * D.z
    ys = [v.co.y for v in body.data.vertices if abs(v.co.x - x) < 0.03 and abs(v.co.z - z) < 0.03]
    y = (min(ys) + max(ys)) / 2 if ys else 0.0
    return Vector((x, y, z))
C = 139.5
P = {'hips': J2(C, 335), 'spine': J2(C, 300), 'chest': J2(C, 262), 'neck': J2(C, 212), 'head': J2(C, 196),
     'head_top': Vector((0, 0, mx.z - 0.02))}
for sd, S in ((1, 'L'), (-1, 'R')):
    def m_(px): return C + sd * (px - C)
    P[f'shoulder.{S}'] = J2(m_(158), 232)
    P[f'upper_arm.{S}'] = J2(m_(190), 246)
    P[f'forearm.{S}'] = J2(m_(206), 286)
    P[f'hand.{S}'] = J2(m_(210), 306)
    P[f'hand_tip.{S}'] = J2(m_(208), 338)
    P[f'thigh.{S}'] = J2(m_(165), 340)
    P[f'shin.{S}'] = J2(m_(172), 392)
    P[f'foot.{S}'] = J2(m_(178), 432)
    P[f'toe.{S}'] = Vector((P[f'foot.{S}'].x, mn.y + 0.06, mn.z + 0.03))
    P[f'toe_tip.{S}'] = Vector((P[f'foot.{S}'].x, mn.y, mn.z + 0.03))
P['head_top'].y = P['head'].y


# ---------------------------------------------------------------- cut away the generated arms (they are fused to the body)
def seg(p, a, b):
    ab = b - a; t = max(0.0, min(1.0, (p - a).dot(ab) / ab.length_squared)); return (a + t * ab - p).length, t
TW, TD = 0.10, 0.08
def is_arm(co):
    for S, sd in (('L', 1), ('R', -1)):
        a0 = P[f'upper_arm.{S}']; e = P[f'forearm.{S}']; w = P[f'hand.{S}']; tip = P[f'hand_tip.{S}']
        if co.x * sd < 0.05 or not (tip.z - 0.035 < co.z < a0.z - 0.005): continue
        arm_d = min(seg(co, a0, e)[0] - 0.04, seg(co, e, w)[0] - 0.042, seg(co, w, tip)[0] - 0.058)
        torso_d = (math.hypot(co.x / TW, (co.y - P['chest'].y) / TD) - 1.0) * TW
        if arm_d < torso_d and arm_d < 0.03: return True
    return False
bm = bmesh.new(); bm.from_mesh(body.data)
kill = [f for f in bm.faces if sum(is_arm(v.co) for v in f.verts) >= 2]
bmesh.ops.delete(bm, geom=kill, context='FACES')
loose = [v for v in bm.verts if not v.link_faces]; bmesh.ops.delete(bm, geom=loose, context='VERTS')
# keep only the main piece, then close the openings left on the torso
seen, islands = set(), []
for v in bm.verts:
    if v in seen: continue
    st, isl = [v], []; seen.add(v)
    while st:
        x = st.pop(); isl.append(x)
        for e_ in x.link_edges:
            y = e_.other_vert(x)
            if y not in seen: seen.add(y); st.append(y)
    islands.append(isl)
islands.sort(key=len, reverse=True)
bmesh.ops.delete(bm, geom=[v for isl in islands[1:] for v in isl], context='VERTS')
bnd = [e_ for e_ in bm.edges if e_.is_boundary]
res = bmesh.ops.holes_fill(bm, edges=bnd, sides=0)
bmesh.ops.triangulate(bm, faces=res['faces'])
bm.to_mesh(body.data); bm.free()
body.data.validate(clean_customdata=False); body.data.update()
print('removed arm faces', len(kill))

# view -> (u, v) in its own cell, 0..1
def view_uv(view, p):
    vz = (mx.z - p.z) / D.z
    if view == 'front': u = (p.x - mn.x) / D.x
    elif view == 'back': u = (mx.x - p.x) / D.x
    elif view == 'left': u = (mx.y - p.y) / D.y          # camera at -X: image right = -Y
    else: u = (p.y - mn.y) / D.y                         # camera at +X: image right = +Y
    return u, vz
DIRS = {'front': Vector((0, -1, 0)), 'back': Vector((0, 1, 0)), 'left': Vector((-1, 0, 0)), 'right': Vector((1, 0, 0))}

NECK_Z = mx.z - 206 / 478.0 * D.z
HIP_Z = mx.z - 345 / 478.0 * D.z
bm = bmesh.new(); bm.from_mesh(body.data); bm.faces.ensure_lookup_table()
bvh = BVHTree.FromBMesh(bm)
uvl = bm.loops.layers.uv.new('UVMap')
for f in bm.faces:
    c = f.calc_center_median(); n = f.normal
    cand = ['front', 'back'] if c.z > HIP_Z else VIEWS
    order = sorted(cand, key=lambda v: -n.dot(DIRS[v]))
    pick = order[0]
    for v in order[:2]:
        if n.dot(DIRS[v]) <= 0.05: continue
        hit = bvh.ray_cast(c + DIRS[v] * 0.002, DIRS[v], 3.0)
        if hit[0] is None:
            pick = v; break
    i = VIEWS.index(pick); ox, oy = (i % 2) * 0.5, (i // 2) * 0.5
    for l in f.loops:
        u, vz = view_uv(pick, l.vert.co)
        u = min(max(u, 0.002), 0.998); vz = min(max(vz, 0.002), 0.998)
        l[uvl].uv = (ox + u * 0.5, 1.0 - (oy + vz * 0.5))
bm.to_mesh(body.data); bm.free()
for p in body.data.polygons: p.use_smooth = True

# ---------------------------------------------------------------- toon material + outline
img = bpy.data.images.load(atlas_path); img.pack()
LIGHT = Vector((-0.45, -0.75, 0.55)).normalized()
m = bpy.data.materials.new('NOAH_Toon'); m.use_nodes = True
nt = m.node_tree; N = nt.nodes; L = nt.links
bsdf = N['Principled BSDF']; out = N['Material Output']
tex = N.new('ShaderNodeTexImage'); tex.image = img
L.new(tex.outputs['Color'], bsdf.inputs['Base Color']); bsdf.inputs['Roughness'].default_value = 0.7
geo = N.new('ShaderNodeNewGeometry')
dot = N.new('ShaderNodeVectorMath'); dot.operation = 'DOT_PRODUCT'; dot.inputs[1].default_value = LIGHT
L.new(geo.outputs['Normal'], dot.inputs[0])
ramp = N.new('ShaderNodeValToRGB'); ramp.color_ramp.interpolation = 'CONSTANT'
e0, e1 = ramp.color_ramp.elements; e0.position = 0; e0.color = (0.8, 0.78, 0.86, 1); e1.position = 0.1; e1.color = (1.05, 1.05, 1.05, 1)
L.new(dot.outputs['Value'], ramp.inputs['Fac'])
mul = N.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs['Factor'].default_value = 1
L.new(tex.outputs['Color'], mul.inputs['A']); L.new(ramp.outputs['Color'], mul.inputs['B'])
em = N.new('ShaderNodeEmission'); L.new(mul.outputs['Result'], em.inputs['Color'])
L.new(em.outputs[0], out.inputs['Surface']); out.target = 'CYCLES'
out2 = N.new('ShaderNodeOutputMaterial'); out2.target = 'EEVEE'; L.new(bsdf.outputs[0], out2.inputs['Surface'])
body.data.materials.append(m)

ol = bpy.data.materials.new('outline'); ol.use_nodes = True
nt = ol.node_tree; N = nt.nodes
geo = N.new('ShaderNodeNewGeometry'); mix = N.new('ShaderNodeMixShader')
tr = N.new('ShaderNodeBsdfTransparent'); em = N.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (0.02, 0.01, 0.03, 1)
nt.links.new(geo.outputs['Backfacing'], mix.inputs['Fac'])
nt.links.new(em.outputs[0], mix.inputs[1]); nt.links.new(tr.outputs[0], mix.inputs[2])
nt.links.new(mix.outputs[0], N['Material Output'].inputs['Surface'])
body.data.materials.append(ol)

arm_data = bpy.data.armatures.new('NOAH_Rig')
rig = bpy.data.objects.new('NOAH_Rig', arm_data); sc.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode='EDIT')
eb = arm_data.edit_bones
def bone(name, head, tail, parent=None, connect=False):
    b = eb.new(name); b.head = P[head] if isinstance(head, str) else head
    b.tail = P[tail] if isinstance(tail, str) else tail
    if parent: b.parent = eb[parent]; b.use_connect = connect
    b.align_roll(Vector((0, -1, 0)) if not name.startswith(('foot', 'toe')) else Vector((0, 0, 1)))
bone('root', Vector((0, 0, 0)), Vector((0, 0.2, 0)))
bone('hips', 'hips', 'spine', 'root'); bone('spine', 'spine', 'chest', 'hips', True)
bone('chest', 'chest', 'neck', 'spine', True); bone('neck', 'neck', 'head', 'chest', True)
bone('head', 'head', 'head_top', 'neck', True)
for S in ('L', 'R'):
    bone(f'shoulder.{S}', f'shoulder.{S}', f'upper_arm.{S}', 'chest')
    bone(f'upper_arm.{S}', f'upper_arm.{S}', f'forearm.{S}', f'shoulder.{S}', True)
    bone(f'forearm.{S}', f'forearm.{S}', f'hand.{S}', f'upper_arm.{S}', True)
    bone(f'hand.{S}', f'hand.{S}', f'hand_tip.{S}', f'forearm.{S}', True)
    bone(f'thigh.{S}', f'thigh.{S}', f'shin.{S}', 'hips')
    bone(f'shin.{S}', f'shin.{S}', f'foot.{S}', f'thigh.{S}', True)
    bone(f'foot.{S}', f'foot.{S}', f'toe.{S}', f'shin.{S}', True)
    bone(f'toe.{S}', f'toe.{S}', f'toe_tip.{S}', f'foot.{S}', True)
bpy.ops.object.mode_set(mode='OBJECT')
rig.data.display_type = 'STICK'; rig.show_in_front = True

bpy.ops.object.select_all(action='DESELECT')
body.select_set(True); rig.select_set(True); bpy.context.view_layer.objects.active = rig
bpy.ops.object.parent_set(type='ARMATURE_AUTO')
vg = body.vertex_groups
if 'root' in vg: vg.remove(vg['root'])
names = {g.index: g.name for g in vg}
headz = P['head'].z
unweighted = 0
for v in body.data.vertices:
    if not v.groups: unweighted += 1
    if v.co.z > headz + 0.015:                       # head, ears, antennae: rigid
        for g in list(v.groups): vg[names[g.group]].remove([v.index])
        vg['head'].add([v.index], 1.0, 'REPLACE')
print('unweighted', unweighted)
for S in ('L', 'R'):
    for bname in (f'upper_arm.{S}', f'forearm.{S}', f'hand.{S}'):
        if bname in vg: vg.remove(vg[bname])
names = {g.index: g.name for g in vg}
for v in body.data.vertices:
    if not v.groups or sum(g.weight for g in v.groups) < 1e-3:
        co = v.co
        b = 'head' if co.z > P['neck'].z else ('chest' if co.z > P['chest'].z - 0.05 else ('spine' if co.z > P['hips'].z else 'hips'))
        vg[b].add([v.index], 1.0, 'REPLACE')
bpy.context.view_layer.objects.active = body
bpy.ops.object.vertex_group_normalize_all(lock_active=False)
sol = body.modifiers.new('outline', 'SOLIDIFY'); sol.thickness = 0.006; sol.offset = 1
sol.use_flip_normals = True; sol.material_offset = 1; sol.use_rim = False

# ---------------------------------------------------------------- new arms: sleeve, stripes, cuff, fist
def srgb(c): return tuple(((v / 255) / 12.92 if v / 255 <= 0.04045 else (((v / 255) + 0.055) / 1.055) ** 2.4) for v in c) + (1,)
def toon(name, rgb, shadow=0.72):
    mm = bpy.data.materials.new(name); mm.use_nodes = True
    nt = mm.node_tree; N = nt.nodes; L = nt.links
    bs = N['Principled BSDF']; bs.inputs['Base Color'].default_value = srgb(rgb); o1 = N['Material Output']
    g = N.new('ShaderNodeNewGeometry'); d = N.new('ShaderNodeVectorMath'); d.operation = 'DOT_PRODUCT'; d.inputs[1].default_value = LIGHT
    L.new(g.outputs['Normal'], d.inputs[0])
    r = N.new('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'
    r.color_ramp.elements[0].color = (shadow, shadow * 0.96, shadow * 1.05, 1); r.color_ramp.elements[1].position = 0.1
    e2 = r.color_ramp.elements.new(0.9); e2.color = (1.25, 1.25, 1.25, 1)
    L.new(d.outputs['Value'], r.inputs['Fac'])
    mx_ = N.new('ShaderNodeMix'); mx_.data_type = 'RGBA'; mx_.blend_type = 'MULTIPLY'; mx_.inputs['Factor'].default_value = 1
    mx_.inputs['A'].default_value = srgb(rgb); L.new(r.outputs['Color'], mx_.inputs['B'])
    em_ = N.new('ShaderNodeEmission'); L.new(mx_.outputs['Result'], em_.inputs['Color'])
    L.new(em_.outputs[0], o1.inputs['Surface']); o1.target = 'CYCLES'
    o2 = N.new('ShaderNodeOutputMaterial'); o2.target = 'EEVEE'; L.new(bs.outputs[0], o2.inputs['Surface'])
    return mm
M_BLACK = toon('sleeve', (34, 26, 44)); M_GREEN = toon('lime', (140, 228, 40), 0.75)
M_PURPLE = toon('purple', (120, 40, 190)); M_SKIN = toon('alien_skin', (150, 232, 52), 0.75)

def tube(name, pts, radii, seg_n=20):
    bm = bmesh.new(); rings = []
    for i, (p, r) in enumerate(zip(pts, radii)):
        d = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        a = d.orthogonal().normalized(); b = d.cross(a)
        rings.append([bm.verts.new(p + (a * math.cos(t) + b * math.sin(t)) * r)
                      for t in (2 * math.pi * k / seg_n for k in range(seg_n))])
    for r1, r2 in zip(rings, rings[1:]):
        for k in range(seg_n): bm.faces.new((r1[k], r1[(k + 1) % seg_n], r2[(k + 1) % seg_n], r2[k]))
    bm.faces.new(list(reversed(rings[0]))); bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
    for pg in o.data.polygons: pg.use_smooth = True
    return o
def blob(name, c, r, rot=None):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=14, radius=1)
    M = Matrix.Translation(c) @ (rot.to_matrix().to_4x4() if rot else Matrix()) @ Matrix.Diagonal((r[0], r[1], r[2], 1))
    bmesh.ops.transform(bm, matrix=M, verts=bm.verts)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
    for pg in o.data.polygons: pg.use_smooth = True
    return o
def lerp(a, b, t): return a + (b - a) * t
def chain_point(S, t):           # t: 0 shoulder .. 1 elbow .. 2 wrist
    a0 = P[f'upper_arm.{S}'] + Vector(((1 if S == 'L' else -1) * -0.015, 0, 0.012)); e = P[f'forearm.{S}']; w = P[f'hand.{S}']
    return lerp(a0, e, t) if t <= 1 else lerp(e, w, t - 1)
ARM_PARTS = []
for S in ('L', 'R'):
    ts = [i / 10 * 2 for i in range(11)]
    pts = [chain_point(S, t) for t in ts]
    rad = [0.046, 0.05, 0.052, 0.05, 0.047, 0.045, 0.044, 0.043, 0.043, 0.042, 0.042]
    ARM_PARTS.append((tube(f'Sleeve.{S}', pts, rad), M_BLACK, S))
    for t0, mat, rr in ((0.45, M_GREEN, 0.0565), (1.35, M_GREEN, 0.05), (1.8, M_PURPLE, 0.052)):
        pp = [chain_point(S, t0 - 0.12), chain_point(S, t0 + 0.12)]
        ARM_PARTS.append((tube(f'Band{t0}.{S}', pp, [rr, rr], 20), mat, S))
    w = P[f'hand.{S}']; tip = P[f'hand_tip.{S}']; hc = lerp(w, tip, 0.5)
    ARM_PARTS.append((blob(f'Fist.{S}', hc, (0.048, 0.043, 0.052)), M_SKIN, S))
    sd = 1 if S == 'L' else -1
    ARM_PARTS.append((blob(f'Thumb.{S}', hc + Vector((-sd * 0.02, -0.04, 0.012)), (0.018, 0.016, 0.022)), M_SKIN, S))
for o, mat, S in ARM_PARTS:
    o.data.materials.append(mat); o.data.materials.append(ol)
    a0 = P[f'upper_arm.{S}']; e = P[f'forearm.{S}']; w = P[f'hand.{S}']
    groups = {}
    for v in o.data.vertices:
        if o.name.startswith(('Fist', 'Thumb')): ws = {f'hand.{S}': 1.0}
        else:
            d_e = (v.co - e).dot((w - a0).normalized())
            k = max(0.0, min(1.0, (d_e + 0.025) / 0.05))
            ws = {f'upper_arm.{S}': 1 - k, f'forearm.{S}': k}
            if (v.co - w).dot((w - e).normalized()) > -0.01: ws = {f'forearm.{S}': 0.5, f'hand.{S}': 0.5}
        for bn, wt in ws.items():
            if wt <= 1e-4: continue
            if bn not in groups: groups[bn] = o.vertex_groups.new(name=bn)
            groups[bn].add([v.index], wt, 'REPLACE')
    o.parent = rig
    am = o.modifiers.new('rig', 'ARMATURE'); am.object = rig
    so = o.modifiers.new('outline', 'SOLIDIFY'); so.thickness = 0.004; so.offset = 1
    so.use_flip_normals = True; so.material_offset = 1; so.use_rim = False

# ---------------------------------------------------------------- animations
for pb in rig.pose.bones: pb.rotation_mode = 'QUATERNION'
def world_rot(pb, axis, deg):
    B = pb.bone.matrix_local.to_3x3()
    return (B.inverted() @ Quaternion(Vector(axis), math.radians(deg)).to_matrix() @ B).to_quaternion()
def pose(keys, hz=0.0):
    for pb in rig.pose.bones: pb.rotation_quaternion = (1, 0, 0, 0); pb.location = (0, 0, 0)
    for name, rots in keys.items():
        pb = rig.pose.bones[name]; q = Quaternion()
        for axis, deg in rots: q = world_rot(pb, axis, deg) @ q
        pb.rotation_quaternion = q
    hb = rig.pose.bones['hips']; hb.location = hb.bone.matrix_local.to_3x3().inverted() @ Vector((0, 0, hz))
def merge(*ds):
    out = {}
    for d in ds:
        for k, v in d.items(): out[k] = out.get(k, []) + v
    return out
def make_action(name, frames):
    rig.animation_data_create()
    act = bpy.data.actions.new(name); act.use_fake_user = True; rig.animation_data.action = act
    for f, keys, hz in frames:
        pose(keys, hz)
        for pb in rig.pose.bones:
            pb.keyframe_insert('rotation_quaternion', frame=f); pb.keyframe_insert('location', frame=f)
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
REST = {'upper_arm.L': [(Y, -8)], 'upper_arm.R': [(Y, 8)]}
make_action('Idle', [(1, REST, 0), (30, merge(REST, {'chest': [(X, -3)], 'head': [(Z, -8), (Y, 4)]}), -0.006), (60, REST, 0)])
up = {'upper_arm.L': [(Y, -100), (X, 25)], 'forearm.L': [(Y, -45)], 'upper_arm.R': [(Y, 8)], 'head': [(Y, -6)], 'chest': [(Y, -4)]}
make_action('Wave', [(1, REST, 0)] + [(12 + 8 * i, merge(up, {'hand.L': [(Y, 25 if i % 2 else -25)], 'forearm.L': [(Y, 10 if i % 2 else -10)]}), 0) for i in range(5)] + [(60, REST, 0)])
def walk_pose(ph):
    a = 24 * math.sin(ph)
    knee = lambda p: max(0, 45 * math.sin(p - 1.3))
    return {'thigh.L': [(X, -a)], 'thigh.R': [(X, a)], 'shin.L': [(X, knee(ph))], 'shin.R': [(X, knee(ph + math.pi))],
            'upper_arm.L': [(Y, -8), (X, a)], 'upper_arm.R': [(Y, 8), (X, -a)],
            'chest': [(Z, 5 * math.sin(ph))], 'hips': [(Z, -4 * math.sin(ph))], 'head': [(Z, -3 * math.sin(ph))]}
make_action('Walk', [(1 + i * 4, walk_pose(i * math.pi / 4), -0.01 * abs(math.cos(i * math.pi / 4))) for i in range(9)])
# presenting: the arm sweeps out, palm forward, like the goblin.png pose
present = {'upper_arm.L': [(Y, -45), (X, 45)], 'forearm.L': [(X, 20)], 'upper_arm.R': [(Y, 12), (X, 15)], 'forearm.R': [(X, 50)],
           'chest': [(Z, -10)], 'head': [(Z, -10), (Y, -8)], 'hips': [(Z, 5)]}
make_action('Present', [(1, REST, 0), (18, present, -0.01), (42, merge(present, {'head': [(Y, 6)]}), -0.01), (60, REST, 0)])
def hop(ph):
    b = math.sin(ph)
    return {'upper_arm.L': [(Y, -25 - 40 * max(0, b)), (X, 20)], 'upper_arm.R': [(Y, 25 + 40 * max(0, b)), (X, 20)],
            'forearm.L': [(Y, -40)], 'forearm.R': [(Y, 40)],
            'thigh.L': [(X, -25 * max(0, -b))], 'shin.L': [(X, 45 * max(0, -b))],
            'thigh.R': [(X, -25 * max(0, -b))], 'shin.R': [(X, 45 * max(0, -b))], 'head': [(X, 8 * b)]}
make_action('Hype', [(1 + i * 4, hop(i * math.pi / 4), 0.05 * max(0, math.sin(i * math.pi / 4)) - 0.03 * max(0, -math.sin(i * math.pi / 4))) for i in range(9)])
rig.animation_data.action = None; pose({})
sc.frame_start, sc.frame_end = 1, 60
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'noah_rigged.blend'))
print('ACTIONS', [a.name for a in bpy.data.actions], 'FACES', len(body.data.polygons))
