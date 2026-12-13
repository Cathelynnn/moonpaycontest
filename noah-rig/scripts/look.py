import bpy, sys, math
from mathutils import Vector
BLEND, OUT, MODE = sys.argv[1], sys.argv[2], sys.argv[3]
RES = int(sys.argv[4]) if len(sys.argv) > 4 else 640
bpy.ops.wm.open_mainfile(filepath=BLEND)
sc = bpy.context.scene; rig = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
HH = max((o.matrix_world @ __import__('mathutils').Vector(c)).z for o in bpy.data.objects if o.type == 'MESH' for c in o.bound_box)
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 10; sc.cycles.use_denoising = False
sc.cycles.transparent_max_bounces = 16; sc.cycles.max_bounces = 2
sc.render.filter_size = 1.2
sc.render.resolution_x = sc.render.resolution_y = RES
sc.view_settings.view_transform = 'Standard'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (0.86, 0.80, 0.74, 1)
# soft contact shadow under the feet
bpy.ops.mesh.primitive_circle_add(vertices=48, radius=0.42, fill_type='TRIFAN', location=(0, -0.02, 0.001))
sh = bpy.context.object; sh.scale = (1, 0.6, 1)
m = bpy.data.materials.new('shadow'); m.use_nodes = True; nt = m.node_tree
tc = nt.nodes.new('ShaderNodeTexCoord'); g = nt.nodes.new('ShaderNodeTexGradient'); g.gradient_type = 'SPHERICAL'
mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (2.4, 4.0, 1)
nt.links.new(tc.outputs['Object'], mp.inputs[0]); nt.links.new(mp.outputs[0], g.inputs[0])
mx = nt.nodes.new('ShaderNodeMixShader'); tr = nt.nodes.new('ShaderNodeBsdfTransparent'); em = nt.nodes.new('ShaderNodeEmission')
em.inputs[0].default_value = (0.55, 0.47, 0.42, 1)
nt.links.new(g.outputs['Fac'], mx.inputs[0]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(em.outputs[0], mx.inputs[2])
nt.links.new(mx.outputs[0], nt.nodes['Material Output'].inputs[0]); sh.data.materials.append(m)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
def shoot(name, ang, C=None, scale=None, elev=4, persp=False):
    C = C or (0, 0, HH / 2); scale = scale or HH * 1.1
    a = math.radians(ang); e = math.radians(elev); d = 6
    if persp:
        cam.data.type = 'PERSP'; cam.data.lens = 50; d = 3.4
    else:
        cam.data.type = 'ORTHO'; cam.data.ortho_scale = scale
    C = Vector(C)
    cam.location = C + Vector((math.sin(a) * math.cos(e) * d, -math.cos(a) * math.cos(e) * d, math.sin(e) * d))
    cam.rotation_euler = (math.pi / 2 - e, 0, a)
    sc.render.filepath = f'{OUT}_{name}.png'; bpy.ops.render.render(write_still=True)
if MODE == 'none': pass
elif MODE == 'turn':
    for n, a in [('front', 0), ('q', -35), ('side', -90), ('back', 180)]: shoot(n, a)
elif MODE == 'face':
    for n, a in [('f', 0), ('q', -40), ('s', -90)]: shoot(n, a, C=(0, 0, HH * 0.78), scale=HH * 0.42, elev=2)
else:
    act, frames = MODE.split(':')
    rig.animation_data.action = bpy.data.actions[act]
    for f in frames.split(','):
        sc.frame_set(int(f)); shoot(f'{act}_{f}', -30 if act != 'Walk' else -70)
