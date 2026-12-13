import bpy, sys, math
from mathutils import Vector
BLEND, OUT, MODE = sys.argv[1], sys.argv[2], sys.argv[3]
RES = int(sys.argv[4]) if len(sys.argv) > 4 else 512
bpy.ops.wm.open_mainfile(filepath=BLEND)
sc = bpy.context.scene
rig = bpy.data.objects['Donny_Rig']; body = bpy.data.objects['Donny']
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 16; sc.cycles.use_denoising = True
sc.render.resolution_x = sc.render.resolution_y = RES
sc.view_settings.view_transform = 'Standard'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (0.82, 0.84, 0.88, 1); bg.inputs[1].default_value = 0.9
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sun.data.energy = 2.5
sun.rotation_euler = (math.radians(50), 0, math.radians(-30)); sc.collection.objects.link(sun)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'; cam.data.ortho_scale = 1.85
C = Vector((0, 0, 0.8))
def shoot(name, ang, elev=0):
    a = math.radians(ang); e = math.radians(elev); d = 5
    cam.location = C + Vector((math.sin(a) * math.cos(e) * d, -math.cos(a) * math.cos(e) * d, math.sin(e) * d))
    cam.rotation_euler = (math.pi / 2 - e, 0, a)
    sc.render.filepath = f'{OUT}_{name}.png'; bpy.ops.render.render(write_still=True)

if MODE == 'rest':
    for n, a in [('front', 0), ('side', 90), ('back', 180), ('q', -35)]: shoot(n, a)
elif MODE == 'bones':
    # sticks for every bone, drawn in front of a ghosted body
    m = bpy.data.materials.new('bone'); m.use_nodes = True
    em = m.node_tree.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value = (1, 0.15, 0.05, 1)
    m.node_tree.links.new(em.outputs[0], m.node_tree.nodes['Material Output'].inputs[0])
    for b in rig.data.bones:
        if b.name == 'root': continue
        h, t = b.head_local, b.tail_local
        bpy.ops.mesh.primitive_cylinder_add(radius=0.008, depth=(t - h).length, location=(h + t) / 2)
        c = bpy.context.object; c.rotation_mode = 'QUATERNION'
        c.rotation_quaternion = (t - h).to_track_quat('Z', 'Y'); c.data.materials.append(m)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.016, location=h); bpy.context.object.data.materials.append(m)
        c.visible_shadow = False
    body.visible_camera = True
    mat = body.data.materials[0]; nt = mat.node_tree
    bsdf = nt.nodes['Principled BSDF']; bsdf.inputs['Alpha'].default_value = 0.35
    for n, a in [('front', 0), ('side', 90)]: shoot(n, a)
elif ':' in MODE:  # an action: MODE = name:frame,frame,...
    act, frames = MODE.split(':')
    rig.animation_data.action = bpy.data.actions[act]
    for f in frames.split(','):
        sc.frame_set(int(f)); shoot(f'{act}_{f}', -30 if act != 'Walk' else -70, 5)
if MODE == 'face':
    cam.data.ortho_scale = 0.6; C.z = 1.25
    for n, a in [('f', 0), ('s', 90), ('q', -60)]: shoot(n, a)
