import bpy, sys
BLEND, OUT = sys.argv[1], sys.argv[2]
bpy.ops.wm.open_mainfile(filepath=BLEND)
for o in bpy.data.objects:
    if o.type != 'MESH': continue
    for m in [m for m in o.modifiers if m.type == 'SOLIDIFY']: o.modifiers.remove(m)
    if len(o.data.materials) > 1 and o.data.materials[-1].name == 'outline': o.data.materials.pop()
for m in bpy.data.materials:
    if not m.node_tree: continue
    N = m.node_tree.nodes; L = m.node_tree.links
    outs = [n for n in N if n.type == 'OUTPUT_MATERIAL']
    keep = next((n for n in outs if n.target == 'EEVEE'), None)
    if keep:
        for n in outs:
            if n is not keep: N.remove(n)
        keep.target = 'ALL'; keep.is_active_output = True
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_animations=True,
                          export_animation_mode='ACTIONS', export_skins=True, export_apply=False)
print('exported')
