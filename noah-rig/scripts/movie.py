import bpy, sys, math, runpy
from mathutils import Vector
BLEND, OUT = sys.argv[1], sys.argv[2]
PLAN = sys.argv[3] if len(sys.argv) > 3 else 'Idle,Wave,Walk,Dance'
sys.argv = [sys.argv[0], BLEND, '/dev/null', 'none', '720']
ns = runpy.run_path(sys.argv[0].replace('movie.py', 'look.py'))   # scene setup (world, shadow, camera)
sc = bpy.context.scene; rig = ns['rig']; cam = sc.camera; HH = ns['HH']
sc.render.resolution_x = sc.render.resolution_y = 720
cam.data.type = 'PERSP'; cam.data.lens = 68
def place(ang, d=None, h=None, tz=None):
    d = d or HH * 2.06; h = h or HH * 0.53; tz = tz or HH * 0.5
    a = math.radians(ang)
    cam.location = Vector((math.sin(a) * d, -math.cos(a) * d, h))
    direction = Vector((0, 0, tz)) - cam.location
    cam.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
n = 0
def shot(act, frames, angs):
    global n
    rig.animation_data.action = bpy.data.actions[act]
    for f, ang in zip(frames, angs):
        sc.frame_set(f); place(ang)
        sc.render.filepath = f'{OUT}/f{n:04d}.png'; bpy.ops.render.render(write_still=True); n += 1
for name in PLAN.split(','):
    if name == 'Idle': shot('Idle', [1 + (i % 60) for i in range(72)], [-180 + i * 5 for i in range(72)])
    elif name == 'Walk': shot('Walk', [1 + (i % 32) for i in range(64)], [-70 + i * 0.6 for i in range(64)])
    elif name in ('Dance', 'Hype'): shot(name, [1 + (i % 32 if name == 'Hype' else i % 64) for i in range(64)], [-15] * 64)
    else: shot(name, range(1, 61), [-20] * 60)
print('frames', n)
