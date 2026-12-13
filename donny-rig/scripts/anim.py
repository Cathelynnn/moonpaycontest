import bpy, sys, math
from mathutils import Vector
BLEND, OUT = sys.argv[1], sys.argv[2]
bpy.ops.wm.open_mainfile(filepath=BLEND)
sc = bpy.context.scene; rig = bpy.data.objects['Donny_Rig']
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 12; sc.cycles.use_denoising = True
sc.render.resolution_x, sc.render.resolution_y = 720, 720
sc.view_settings.view_transform = 'AgX'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (0.75, 0.78, 0.84, 1); bg.inputs[1].default_value = 0.8
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sun.data.energy = 3; sun.data.angle = 0.3
sun.rotation_euler = (math.radians(50), 0, math.radians(-35)); sc.collection.objects.link(sun)
bpy.ops.mesh.primitive_plane_add(size=400); fl = bpy.context.object
m = bpy.data.materials.new('floor'); m.use_nodes = True
m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.6, 0.62, 0.67, 1); fl.data.materials.append(m)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.lens = 50
def place(ang):
    a = math.radians(ang); C = Vector((0, 0, 0.78)); d = 3.5
    cam.location = C + Vector((math.sin(a) * d, -math.cos(a) * d, 0.35))
    cam.rotation_euler = (math.radians(84), 0, a)
n = 0
for act, frames, ang in [('Idle', range(1, 61, 2), -25), ('Wave', range(1, 61, 2), -20), ('Walk', list(range(1, 33)) * 2, -75)]:
    rig.animation_data.action = bpy.data.actions[act]
    for f in frames:
        sc.frame_set(f); place(ang)
        sc.render.filepath = f'{OUT}/f{n:04d}.png'; bpy.ops.render.render(write_still=True); n += 1
print('frames', n)
