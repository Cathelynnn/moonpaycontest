"""Rebuild Donny from simple parts, toon shaded, rigged and animated.
usage: python donny.py <front_dilated.png> <out_dir>
Coordinates come from the 1024x1024 front reference: W(px, py) -> metres.
"""
import bpy, bmesh, sys, math, os, random
from mathutils import Vector, Matrix, Quaternion, Euler

IMG, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
random.seed(7)
K = 1.6 / 891.0
def W(px, py, y=0.0): return Vector(((px - 517) * K, y, (954 - py) * K))
def wx(px): return (px - 517) * K
def wz(py): return (954 - py) * K

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

# ---------------------------------------------------------------- materials
img = bpy.data.images.load(IMG); img.pack()
LIGHT = Vector((-0.45, -0.75, 0.55)).normalized()

def srgb(c):  # 0-255 sRGB -> linear
    return tuple(((v / 255) / 12.92 if v / 255 <= 0.04045 else (((v / 255) + 0.055) / 1.055) ** 2.4) for v in c) + (1,)

MATS = {}
def toon(name, rgb=None, use_image=False, shadow=0.68, spec=False):
    """flat two-tone shading as emission (works in Cycles without lights).
    The glTF export later reads the base colour from a Principled node kept in the tree."""
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; N = nt.nodes; L = nt.links
    bsdf = N['Principled BSDF']; out = N['Material Output']
    if use_image:
        t = N.new('ShaderNodeTexImage'); t.image = img; t.interpolation = 'Linear'
        col = t.outputs['Color']; L.new(col, bsdf.inputs['Base Color'])
    else:
        bsdf.inputs['Base Color'].default_value = srgb(rgb)
        rgbn = N.new('ShaderNodeRGB'); rgbn.outputs[0].default_value = srgb(rgb); col = rgbn.outputs[0]
    bsdf.inputs['Roughness'].default_value = 0.8
    geo = N.new('ShaderNodeNewGeometry')
    dot = N.new('ShaderNodeVectorMath'); dot.operation = 'DOT_PRODUCT'
    dot.inputs[1].default_value = LIGHT
    L.new(geo.outputs['Normal'], dot.inputs[0])
    ramp = N.new('ShaderNodeValToRGB'); ramp.color_ramp.interpolation = 'CONSTANT'
    e0, e1 = ramp.color_ramp.elements
    e0.position = 0.0; e0.color = (shadow, shadow * 0.97, shadow * 1.04, 1)
    e1.position = 0.12; e1.color = (1, 1, 1, 1)
    if spec:
        e2 = ramp.color_ramp.elements.new(0.93); e2.color = (1.35, 1.35, 1.35, 1)
    L.new(dot.outputs['Value'], ramp.inputs['Fac'])
    mul = N.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'
    mul.inputs['Factor'].default_value = 1.0
    L.new(col, mul.inputs['A']); L.new(ramp.outputs['Color'], mul.inputs['B'])
    em = N.new('ShaderNodeEmission'); L.new(mul.outputs['Result'], em.inputs['Color'])
    L.new(em.outputs[0], out.inputs['Surface'])
    out.target = 'CYCLES'
    # a second output that the glTF exporter follows
    out2 = N.new('ShaderNodeOutputMaterial'); out2.target = 'EEVEE'
    L.new(bsdf.outputs[0], out2.inputs['Surface'])
    MATS[name] = m
    return m

ORANGE = (250, 96, 8); GREEN = (78, 92, 30); PURPLE = (112, 88, 140); SKIN = (255, 224, 212)
WHITE = (248, 246, 250); PANTS = (44, 37, 46); BLACK = (24, 20, 26); LENS = (30, 26, 36)
toon('skin', SKIN, shadow=0.8); toon('hair', PURPLE, shadow=0.62); toon('hat', GREEN)
toon('band', ORANGE); toon('white', WHITE, shadow=0.8); toon('pants', PANTS, shadow=0.7)
toon('black', BLACK); toon('lens', LENS, spec=True); toon('orange', ORANGE)
toon('decal', use_image=True, shadow=0.75)
toon('blush', (255, 196, 190), shadow=0.85)

ol = bpy.data.materials.new('outline'); ol.use_nodes = True
nt = ol.node_tree; N = nt.nodes
geo = N.new('ShaderNodeNewGeometry'); mix = N.new('ShaderNodeMixShader')
tr = N.new('ShaderNodeBsdfTransparent'); em = N.new('ShaderNodeEmission')
em.inputs['Color'].default_value = (0.03, 0.02, 0.035, 1)
nt.links.new(geo.outputs['Backfacing'], mix.inputs['Fac'])
nt.links.new(em.outputs[0], mix.inputs[1]); nt.links.new(tr.outputs[0], mix.inputs[2])
nt.links.new(mix.outputs[0], N['Material Output'].inputs['Surface'])

# ---------------------------------------------------------------- helpers
PARTS = []   # (object, bone or weight function)
def finish(o, mat, bone, outline=0.006, smooth=True, subsurf=0):
    o.data.materials.append(MATS[mat])
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
    if subsurf:
        m = o.modifiers.new('sub', 'SUBSURF'); m.levels = m.render_levels = subsurf
    if outline:
        o.data.materials.append(ol)
        s = o.modifiers.new('outline', 'SOLIDIFY'); s.thickness = outline; s.offset = 1
        s.use_flip_normals = True; s.material_offset = 1; s.use_rim = False
    PARTS.append((o, bone)); return o

def new_obj(name, bm):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); return o

def ellipsoid(name, c, r, seg=32, ring=16, rot=None):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=ring, radius=1.0)
    M = Matrix.Translation(c) @ (rot.to_matrix().to_4x4() if rot else Matrix()) @ Matrix.Diagonal((r[0], r[1], r[2], 1))
    bmesh.ops.transform(bm, matrix=M, verts=bm.verts)
    return new_obj(name, bm)

def loft(name, rings, seg=24, cap=True):
    """rings: list of (center Vector, rx, ry) stacked along their order (z or x)."""
    bm = bmesh.new(); loops = []
    for c, rx, ry, axis in rings:
        lp = []
        for i in range(seg):
            a = 2 * math.pi * i / seg
            if axis == 'z': p = c + Vector((math.cos(a) * rx, math.sin(a) * ry, 0))
            else: p = c + Vector((0, math.sin(a) * ry, math.cos(a) * rx))   # along x
            lp.append(bm.verts.new(p))
        loops.append(lp)
    for a, b in zip(loops, loops[1:]):
        for i in range(seg):
            bm.faces.new((a[i], a[(i + 1) % seg], b[(i + 1) % seg], b[i]))
    if cap:
        bm.faces.new(list(reversed(loops[0]))); bm.faces.new(loops[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return new_obj(name, bm)

def rounded_box(name, c, size, bevel=0.3, rot=0.0):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.bevel(bm, geom=list(bm.verts) + list(bm.edges), offset=bevel * 0.5, segments=3, affect='EDGES', profile=0.5)
    M = Matrix.Translation(c) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Diagonal((size[0], size[1], size[2], 1))
    bmesh.ops.transform(bm, matrix=M, verts=bm.verts)
    return new_obj(name, bm)

def project_front(o, swatch_px, front_dot=-0.25, clamp=(0, 1024)):
    """UV: faces facing the camera take the reference image, the rest a flat swatch."""
    me = o.data
    bm = bmesh.new(); bm.from_mesh(me)
    uv = bm.loops.layers.uv.new('UVMap')
    sw = (swatch_px[0] / 1024, 1 - swatch_px[1] / 1024)
    for f in bm.faces:
        if f.normal.y < front_dot:
            for l in f.loops:
                co = o.matrix_world @ l.vert.co
                px = co.x / K + 517; py = min(max(954 - co.z / K, clamp[0]), clamp[1])
                l[uv].uv = (px / 1024, 1 - py / 1024)
        else:
            for l in f.loops: l[uv].uv = sw
    bm.to_mesh(me); bm.free()

# ---------------------------------------------------------------- head
HEAD_C = Vector((0, 0.0, wz(268)))
face = finish(ellipsoid('Face', HEAD_C + Vector((0, -0.005, -0.005)), (0.150, 0.145, 0.150)), 'skin', 'head')
for s in (-1, 1):
    finish(ellipsoid(f'Ear.{s}', Vector((s * 0.150, 0.01, wz(282))), (0.022, 0.016, 0.032)), 'skin', 'head', outline=0.004)
    finish(ellipsoid(f'Blush.{s}', Vector((s * 0.088, -0.128, wz(305))), (0.026, 0.008, 0.014)), 'blush', 'head', outline=0)

# glasses: oval clout-goggle rims
def oval_ring(name, c, rx, rz, thick, depth, seg=40):
    bm = bmesh.new(); outer, inner, outer_b, inner_b = [], [], [], []
    for i in range(seg):
        a = 2 * math.pi * i / seg
        ca, sa = math.cos(a), math.sin(a)
        outer.append(bm.verts.new(c + Vector((ca * rx, 0, sa * rz))))
        inner.append(bm.verts.new(c + Vector((ca * (rx - thick), 0, sa * (rz - thick)))))
        outer_b.append(bm.verts.new(c + Vector((ca * rx, depth, sa * rz))))
        inner_b.append(bm.verts.new(c + Vector((ca * (rx - thick), depth, sa * (rz - thick)))))
    for i in range(seg):
        j = (i + 1) % seg
        bm.faces.new((outer[i], outer[j], inner[j], inner[i]))
        bm.faces.new((outer_b[j], outer_b[i], inner_b[i], inner_b[j]))
        bm.faces.new((outer[j], outer[i], outer_b[i], outer_b[j]))
        bm.faces.new((inner[i], inner[j], inner_b[j], inner_b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = new_obj(name, bm)
    bev = o.modifiers.new('bev', 'BEVEL'); bev.width = 0.004; bev.segments = 2
    return o
GY = -0.165
for s, cx in ((-1, 466), (1, 568)):
    c = Vector((wx(cx), GY, wz(271)))
    finish(oval_ring(f'Rim.{s}', c, 0.098, 0.072, 0.024, 0.03), 'white', 'head', outline=0.004)
    lens = ellipsoid(f'Lens.{s}', c + Vector((0, 0.012, 0)), (0.078, 0.008, 0.052))
    finish(lens, 'lens', 'head', outline=0)
    finish(ellipsoid(f'Glint.{s}', c + Vector((-0.03, -0.0, 0.022)), (0.016, 0.004, 0.01)), 'white', 'head', outline=0)
    # temple arm back to the ear
    finish(rounded_box(f'Temple.{s}', Vector((s * 0.165, -0.05, wz(266))), (0.016, 0.22, 0.02), bevel=0.5), 'white', 'head', outline=0.003)
    # brow: thick flat bar above the lens, inner end a little lower
    b = rounded_box(f'Brow.{s}', Vector((wx(cx + (-8 if s < 0 else 6)), GY - 0.012, wz(237))), (0.085, 0.012, 0.016), bevel=0.4)
    b.rotation_euler = (0, s * math.radians(-6), 0)
    finish(b, 'black', 'head', outline=0)
finish(rounded_box('Mouth', Vector((0, -0.142, wz(318))), (0.036, 0.01, 0.011), bevel=0.3), 'black', 'head', outline=0)

# ---------------------------------------------------------------- hat
BAND_LO, BAND_HI = wz(218), wz(162)
band = loft('Band', [(Vector((0, 0.01, BAND_LO)), 0.243, 0.215, 'z'), (Vector((0, 0.01, BAND_LO + 0.005)), 0.247, 0.219, 'z'),
                     (Vector((0, 0.01, BAND_HI - 0.005)), 0.25, 0.222, 'z'), (Vector((0, 0.01, BAND_HI)), 0.246, 0.218, 'z')], seg=48)
project_front(band, (420, 195), front_dot=-0.35, clamp=(160, 222))
finish(band, 'decal', 'head')
dome_rings = []
for i in range(11):
    t = i / 10.0; a = t * math.pi / 2
    dome_rings.append((Vector((0, 0.01 + 0.015 * t, BAND_HI - 0.005 + math.sin(a) * (wz(66) - BAND_HI))),
                       0.238 * math.cos(a) + 0.004, 0.212 * math.cos(a) + 0.004, 'z'))
dome = loft('Dome', dome_rings[:-1] + [(dome_rings[-1][0], 0.02, 0.02, 'z')], seg=48)
project_front(dome, (452, 110), front_dot=-0.3, clamp=(0, 157))
finish(dome, 'decal', 'head')
finish(ellipsoid('Nub', W(486, 72, 0.02), (0.028, 0.026, 0.02)), 'hat', 'head', outline=0.004)

# ---------------------------------------------------------------- hair
hair_parts = []
hm = ellipsoid('HairMass', Vector((0, 0.045, wz(262))), (0.205, 0.175, 0.165))
hair_parts.append(hm)
def spike(base, direction, length, radius, twist=0.0):
    d = direction.normalized()
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=7, radius1=radius, radius2=0.0, depth=length)
    # cone points along +Z; move base to origin
    bmesh.ops.translate(bm, vec=Vector((0, 0, length / 2)), verts=bm.verts)
    bmesh.ops.scale(bm, vec=Vector((1.0, 0.55, 1.0)), verts=bm.verts)
    q = Vector((0, 0, 1)).rotation_difference(d)
    bmesh.ops.rotate(bm, matrix=q.to_matrix(), verts=bm.verts)
    bmesh.ops.translate(bm, vec=base, verts=bm.verts)
    o = new_obj('spike', bm); hair_parts.append(o); return o
HC = Vector((0, 0.045, wz(262)))
# fringe that fills the forehead under the band
hair_parts.append(ellipsoid('Fringe', Vector((0, -0.085, BAND_LO + 0.004)), (0.232, 0.124, 0.062)))
# chunky locks around the sides and back, three irregular layers
for row, (zoff, down, ln, rad, n) in enumerate([(0.05, 0.35, 0.11, 0.08, 16), (-0.03, 0.7, 0.14, 0.085, 18), (-0.1, 1.2, 0.13, 0.075, 14)]):
    for i in range(n):
        ang = math.radians(-58 + (i + 0.5 * (row % 2)) * (296 / n) + random.uniform(-6, 6))
        if 240 < math.degrees(ang) % 360 < 300: continue           # leave the face open
        ca, sa = math.cos(ang), math.sin(ang)
        side = abs(ca)
        base = HC + Vector((ca * 0.17, sa * 0.14, zoff + random.uniform(-0.015, 0.015)))
        d = Vector((ca * (1.0 if row < 2 else 0.6), sa * 0.9, -down - 0.3 * (1 - side) * (row > 0)))
        d += Vector((random.uniform(-.2, .2), random.uniform(-.1, .1), random.uniform(-.15, .15)))
        spike(base, d, ln * random.uniform(0.75, 1.35) + 0.03 * side, rad * random.uniform(0.85, 1.15))
# front locks hanging beside the cheeks
for sd in (-1, 1):
    for dx, dz, ln in [(0.135, -0.01, 0.17), (0.16, -0.06, 0.15), (0.115, 0.03, 0.13)]:
        spike(Vector((sd * (dx + 0.01), -0.06, wz(250) + dz)), Vector((sd * 0.45, -0.05, -1)), ln, 0.06)
bpy.ops.object.select_all(action='DESELECT')
for o in hair_parts: o.select_set(True)
bpy.context.view_layer.objects.active = hm
bpy.ops.object.join()
hair = bpy.context.object; hair.name = 'Hair'
finish(hair, 'hair', 'head', smooth=True, outline=0.005)

# ---------------------------------------------------------------- neck, torso, arms
finish(loft('Neck', [(Vector((0, 0.01, wz(395))), 0.034, 0.032, 'z'), (Vector((0, 0.01, wz(330))), 0.034, 0.032, 'z')]), 'skin', 'neck', outline=0.004)
tz = [(565, 0.137, 0.088), (540, 0.133, 0.088), (500, 0.118, 0.085), (450, 0.104, 0.082), (415, 0.10, 0.078), (392, 0.085, 0.07), (384, 0.05, 0.05)]
shirt = loft('Shirt', [(Vector((0, 0.005, wz(p))), rx, ry, 'z') for p, rx, ry in tz], seg=32)
project_front(shirt, (470, 545), front_dot=-0.3)
finish(shirt, 'decal', 'torso')

ARM_Z = wz(407)
for s in (-1, 1):
    rings = []
    for xpx, r in [(32, 0.03), (60, 0.034), (110, 0.031), (170, 0.027), (200, 0.026), (250, 0.023), (262, 0.022)]:
        rings.append((Vector((s * (0.06 + xpx * K * 0.0 + xpx * K), 0.0, ARM_Z + 0.002)), r, r * 0.92, 'x'))
    arm = loft(f'Arm.{s}', rings, seg=16)
    finish(arm, 'skin', f'arm.{s}', outline=0.004)
    # mitten hand, fingers together, thumb forward
    hx = 0.06 + 262 * K
    hand = ellipsoid(f'Hand.{s}', Vector((s * (hx + 0.04), -0.004, ARM_Z)), (0.05, 0.016, 0.032))
    finish(hand, 'skin', f'hand.{s}', outline=0.004)
    th = ellipsoid(f'Thumb.{s}', Vector((s * (hx + 0.012), -0.022, ARM_Z + 0.008)), (0.022, 0.011, 0.011),
                   rot=Euler((0, 0, s * 0.5)))
    finish(th, 'skin', f'hand.{s}', outline=0.003)
    finish(ellipsoid(f'Shoulder.{s}', Vector((s * 0.085, 0.0, ARM_Z + 0.002)), (0.035, 0.034, 0.034)), 'skin', 'torso', outline=0.004)

# ---------------------------------------------------------------- pants
WAIST = wz(560)
finish(loft('Waist', [(Vector((0, 0.005, WAIST - 0.06)), 0.142, 0.095, 'z'), (Vector((0, 0.005, WAIST + 0.012)), 0.14, 0.093, 'z')], seg=32),
       'pants', 'hips')
LEGX_TOP, LEGX_BOT = 0.068, 0.17
for s in (-1, 1):
    rings = []
    n = 22
    for i in range(n + 1):
        t = i / n
        z = WAIST - 0.03 - t * (WAIST - 0.03 - wz(905))
        x = s * (LEGX_TOP + (LEGX_BOT - LEGX_TOP) * t ** 1.3)
        r = 0.078 + 0.04 * t
        if t > 0.55:                                    # stacked folds at the hem
            r += 0.012 * math.sin((t - 0.55) * 52) ** 2
        rings.append((Vector((x, 0.0, z)), r, r * 0.88, 'z'))
    leg = loft(f'Leg.{s}', rings, seg=24)
    project_front(leg, (470, 780), front_dot=-0.4)
    finish(leg, 'decal', f'leg.{s}')
    # cargo pocket on the outside of the thigh
    pk = rounded_box(f'Pocket.{s}', Vector((s * 0.165, -0.02, wz(680))), (0.03, 0.10, 0.12), bevel=0.4)
    finish(pk, 'pants', f'leg.{s}', outline=0.004)
    finish(rounded_box(f'Flap.{s}', Vector((s * 0.17, -0.02, wz(642))), (0.034, 0.105, 0.03), bevel=0.4), 'pants', f'leg.{s}', outline=0.003)
# chain from the waist to the left pocket
for i in range(9):
    t = i / 8
    p = Vector((0.095 + 0.07 * t, -0.08 - 0.02 * math.sin(t * math.pi), WAIST - 0.03 - 0.17 * t - 0.05 * math.sin(t * math.pi)))
    bm = bmesh.new()
    bmesh.ops.create_circle(bm, cap_ends=False, segments=10, radius=0.011)
    o = new_obj(f'Link{i}', bm)
    sk = o.modifiers.new('sk', 'SKIN')
    o.location = p; o.rotation_euler = (math.pi / 2 if i % 2 else 0, 0.3, 0)
    tor = ellipsoid(f'Chain{i}', p, (0.012, 0.004, 0.008), seg=12, ring=8,
                    rot=Euler((0, 0, math.pi / 2 if i % 2 else 0)))
    bpy.data.objects.remove(o)
    finish(tor, 'orange', 'hips', outline=0.002)

# ---------------------------------------------------------------- shoes
for s in (-1, 1):
    c = Vector((s * 0.185, -0.045, 0.0)); rot = s * math.radians(-14)
    R = Matrix.Rotation(rot, 4, 'Z')
    SS = 1.15
    def at(v): return c + (R @ (Vector(v) * SS).to_4d()).to_3d()
    finish(rounded_box(f'Sole.{s}', at((0, 0, 0.022)), (0.1898, 0.3795, 0.0517), bevel=0.5, rot=rot), 'white', f'foot.{s}')
    finish(rounded_box(f'Upper.{s}', at((0, 0.01, 0.075)), (0.1725, 0.3450, 0.1035), bevel=0.7, rot=rot), 'black', f'foot.{s}')
    finish(rounded_box(f'Stripe.{s}', at((0, 0.0, 0.06)), (0.1794, 0.1150, 0.0345), bevel=0.4, rot=rot), 'white', f'foot.{s}', outline=0)
    finish(rounded_box(f'Panel.{s}', at((0, 0.07, 0.085)), (0.1794, 0.1035, 0.0575), bevel=0.4, rot=rot), 'orange', f'foot.{s}', outline=0)
    finish(rounded_box(f'Tongue.{s}', at((0, -0.035, 0.115)), (0.0805, 0.1725, 0.0345), bevel=0.6, rot=rot), 'orange', f'foot.{s}', outline=0.003)
    finish(rounded_box(f'Collar.{s}', at((0, 0.08, 0.125)), (0.1495, 0.1265, 0.0575), bevel=0.6, rot=rot), 'black', f'foot.{s}', outline=0.003)

# ---------------------------------------------------------------- armature
J = {
    'hips': Vector((0, 0.005, WAIST - 0.04)), 'spine': Vector((0, 0.005, wz(500))), 'chest': Vector((0, 0.005, wz(430))),
    'neck': Vector((0, 0.01, wz(388))), 'head': Vector((0, 0.01, wz(345))), 'head_top': Vector((0, 0.01, wz(80))),
}
for s, S in ((1, 'L'), (-1, 'R')):
    J[f'shoulder.{S}'] = Vector((s * 0.02, 0.0, wz(395)))
    J[f'upper_arm.{S}'] = Vector((s * 0.085, 0.0, ARM_Z))
    J[f'forearm.{S}'] = Vector((s * (0.06 + 165 * K), 0.0, ARM_Z))
    J[f'hand.{S}'] = Vector((s * (0.06 + 262 * K), 0.0, ARM_Z))
    J[f'hand_tip.{S}'] = Vector((s * (0.06 + 262 * K + 0.09), 0.0, ARM_Z))
    J[f'thigh.{S}'] = Vector((s * 0.075, 0.0, WAIST - 0.06))
    J[f'shin.{S}'] = Vector((s * 0.12, -0.01, wz(745)))
    J[f'foot.{S}'] = Vector((s * 0.17, 0.0, 0.10))
    J[f'toe.{S}'] = Vector((s * 0.17, -0.0, 0.10)) + Matrix.Rotation(s * math.radians(-14), 3, 'Z') @ Vector((0, -0.12, -0.06))
    J[f'toe_tip.{S}'] = J[f'toe.{S}'] + Matrix.Rotation(s * math.radians(-14), 3, 'Z') @ Vector((0, -0.08, 0))

arm_data = bpy.data.armatures.new('Donny_Rig')
rig = bpy.data.objects.new('Donny_Rig', arm_data); sc.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode='EDIT')
eb = arm_data.edit_bones
def bone(name, head, tail, parent=None, connect=False):
    b = eb.new(name); b.head = J[head] if isinstance(head, str) else head
    b.tail = J[tail] if isinstance(tail, str) else tail
    if parent: b.parent = eb[parent]; b.use_connect = connect
    b.align_roll(Vector((0, -1, 0)) if not name.startswith(('foot', 'toe')) else Vector((0, 0, 1)))
    return b
bone('root', Vector((0, 0, 0)), Vector((0, 0.25, 0)))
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

# ---------------------------------------------------------------- skinning (explicit weights)
def smooth(e0, e1, x):
    t = max(0.0, min(1.0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t)
def weights(spec, co):
    side = 'L' if co.x > 0 else 'R'
    if spec == 'head': return {'head': 1}
    if spec == 'neck': w = smooth(wz(370), wz(335), co.z); return {'neck': 1 - w, 'head': w}
    if spec == 'hips': return {'hips': 1}
    if spec == 'torso':
        if abs(co.x) > 0.06 and co.z > wz(430):           # shoulder caps
            w = smooth(0.06, 0.11, abs(co.x)); return {'chest': 1 - w, f'upper_arm.{side}': w}
        w = smooth(wz(560), wz(470), co.z); return {'spine': 1 - w, 'chest': w}
    if spec.startswith('arm'):
        S = 'L' if spec.endswith('1') and not spec.endswith('-1') else 'R'
        ax = abs(co.x); e = 0.06 + 165 * K
        if ax < 0.10:
            w = smooth(0.07, 0.10, ax); return {'chest': 1 - w, f'upper_arm.{S}': w}
        w = smooth(e - 0.035, e + 0.035, ax); return {f'upper_arm.{S}': 1 - w, f'forearm.{S}': w}
    if spec.startswith('hand'):
        S = 'L' if spec.endswith('.1') else 'R'; return {f'hand.{S}': 1}
    if spec.startswith('leg'):
        S = 'L' if spec.endswith('.1') else 'R'
        if co.z > WAIST - 0.08:
            w = smooth(WAIST - 0.02, WAIST - 0.08, co.z); return {'hips': 1 - w, f'thigh.{S}': w}
        w = smooth(J[f'shin.{S}'].z + 0.05, J[f'shin.{S}'].z - 0.05, co.z)
        if co.z < 0.17: w2 = smooth(0.17, 0.11, co.z); return {f'shin.{S}': 1 - w2, f'foot.{S}': w2}
        return {f'thigh.{S}': 1 - w, f'shin.{S}': w}
    if spec.startswith('foot'):
        S = 'L' if spec.endswith('.1') else 'R'; return {f'foot.{S}': 1}
    raise ValueError(spec)

bpy.context.view_layer.update()
for o, spec in PARTS:
    # apply object transforms so vertex coords are world coords
    for v in o.data.vertices: v.co = o.matrix_world @ v.co
    o.matrix_world = Matrix()
    groups = {}
    for v in o.data.vertices:
        for b, w in weights(spec, v.co).items():
            if w <= 1e-4: continue
            if b not in groups: groups[b] = o.vertex_groups.new(name=b)
            groups[b].add([v.index], w, 'REPLACE')
    o.parent = rig
    m = o.modifiers.new('rig', 'ARMATURE'); m.object = rig
    # armature first, then subsurf/bevel/outline
    o.modifiers.move(len(o.modifiers) - 1, 0)

# ---------------------------------------------------------------- animation
for pb in rig.pose.bones: pb.rotation_mode = 'QUATERNION'
def world_rot(pb, axis, deg):
    B = pb.bone.matrix_local.to_3x3()
    return (B.inverted() @ Quaternion(Vector(axis), math.radians(deg)).to_matrix() @ B).to_quaternion()
def pose(keys, hips_z=0.0):
    for pb in rig.pose.bones: pb.rotation_quaternion = (1, 0, 0, 0); pb.location = (0, 0, 0)
    for name, rots in keys.items():
        pb = rig.pose.bones[name]; q = Quaternion()
        for axis, deg in rots: q = world_rot(pb, axis, deg) @ q
        pb.rotation_quaternion = q
    rig.pose.bones['root'].location = (0, 0, 0)
    hb = rig.pose.bones['hips']; hb.location = hb.bone.matrix_local.to_3x3().inverted() @ Vector((0, 0, hips_z))
def merge(*ds):
    out = {}
    for d in ds:
        for k, v in d.items(): out[k] = out.get(k, []) + v
    return out
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
ARMS_DOWN = {'upper_arm.L': [(Y, 74)], 'upper_arm.R': [(Y, -74)], 'forearm.L': [(Y, 8), (X, -10)], 'forearm.R': [(Y, -8), (X, -10)],
             'hand.L': [(Z, 0)], 'hand.R': [(Z, 0)]}
def make_action(name, frames):
    rig.animation_data_create()
    act = bpy.data.actions.new(name); act.use_fake_user = True
    rig.animation_data.action = act
    for f, keys, hz in frames:
        pose(keys, hz)
        for pb in rig.pose.bones:
            pb.keyframe_insert('rotation_quaternion', frame=f); pb.keyframe_insert('location', frame=f)
    return act
make_action('Idle', [
    (1, merge(ARMS_DOWN, {'chest': [(X, 0)]}), 0.0),
    (30, merge(ARMS_DOWN, {'chest': [(X, -3)], 'head': [(Z, 7), (X, -3)], 'upper_arm.L': [(X, -4)], 'upper_arm.R': [(X, -4)]}), -0.006),
    (60, merge(ARMS_DOWN, {'chest': [(X, 0)]}), 0.0)])
up = {'upper_arm.L': [(Y, -25)], 'forearm.L': [(Y, -75)], 'upper_arm.R': [(Y, -74)], 'forearm.R': [(Y, -8)], 'head': [(Y, -6)], 'chest': [(Y, -3)]}
make_action('Wave', [(1, ARMS_DOWN, 0)] + [(12 + 8 * i, merge(up, {'forearm.L': [(Y, 22 if i % 2 else -12)]}), 0) for i in range(5)] + [(60, ARMS_DOWN, 0)])
def walk_pose(ph):
    a = 26 * math.sin(ph)
    k = lambda p: -max(0, 40 * math.sin(p - 1.3))
    return merge(ARMS_DOWN, {
        'thigh.L': [(X, a)], 'thigh.R': [(X, -a)], 'shin.L': [(X, k(ph))], 'shin.R': [(X, k(ph + math.pi))],
        'foot.L': [(X, 0.4 * a)], 'foot.R': [(X, -0.4 * a)],
        'upper_arm.L': [(X, -0.8 * a)], 'upper_arm.R': [(X, 0.8 * a)],
        'chest': [(Z, 5 * math.sin(ph))], 'hips': [(Z, -4 * math.sin(ph))], 'head': [(Z, -3 * math.sin(ph))]})
make_action('Walk', [(1 + i * 4, walk_pose(i * math.pi / 4), -0.012 * abs(math.cos(i * math.pi / 4))) for i in range(9)])
def dance_pose(ph):
    b = math.sin(ph)
    return merge({'upper_arm.L': [(Y, 40), (X, -30 * b)], 'upper_arm.R': [(Y, -40), (X, 30 * b)],
                  'forearm.L': [(Z, 70)], 'forearm.R': [(Z, -70)],
                  'chest': [(Z, 12 * b)], 'hips': [(Z, -8 * b)], 'head': [(Y, 8 * b)],
                  'thigh.L': [(X, 12 * max(0, b))], 'shin.L': [(X, -20 * max(0, b))],
                  'thigh.R': [(X, 12 * max(0, -b))], 'shin.R': [(X, -20 * max(0, -b))]})
make_action('Dance', [(1 + i * 4, dance_pose(i * math.pi / 4), -0.03 * abs(math.sin(i * math.pi / 2))) for i in range(17)])
rig.animation_data.action = None
pose({})

bpy.context.scene.frame_start, bpy.context.scene.frame_end = 1, 64
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'donny_rigged.blend'))
print('PARTS', len(PARTS), 'ACTIONS', [a.name for a in bpy.data.actions])
