import bpy, sys, math, runpy
from mathutils import Vector
BLEND, OUT = sys.argv[1], sys.argv[2]
sys.argv = [sys.argv[0], BLEND, '/dev/null', 'none', '720']
ns = runpy.run_path(sys.argv[0].replace('movie.py', 'look.py'))   # scene setup (world, shadow, camera)
sc = bpy.context.scene; rig = bpy.data.objects['Donny_Rig']; cam = sc.camera
sc.render.resolution_x = sc.render.resolution_y = 720
cam.data.type = 'PERSP'; cam.data.lens = 68
def place(ang, d=3.3, h=0.85, tz=0.8):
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
shot('Idle', [1 + (i % 60) for i in range(72)], [-180 + i * 5 for i in range(72)])   # turntable
shot('Wave', range(1, 61), [-20] * 60)
shot('Walk', [1 + (i % 32) for i in range(64)], [-70 + i * 0.6 for i in range(64)])
shot('Dance', [1 + (i % 64) for i in range(64)], [-15] * 64)
print('frames', n)
