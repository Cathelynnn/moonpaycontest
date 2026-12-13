# Donny: rigged toon character

Rebuilt in Blender from parts, following the front reference (`donnyW_front.png`), with toon shading and outlines.

| File | What |
|---|---|
| `donny_rigged.blend` | Blender project: character parts, armature, actions Idle / Wave / Walk / Dance. Renders the toon look in Cycles. |
| `donny_rigged.glb` | Same rig and the 4 animations for Unity, Unreal, Three.js and similar (flat colours, no outline). |
| `donny_decals.png` | Hat, band, shirt and pants prints, projected onto the front of those parts. |
| `donny_preview.mp4` | Turntable, Wave, Walk, Dance. |
| `donny_turnaround.png` | Front, 3/4, side, back. |
| `scripts/donny.py` | The build: `python donny.py donny_decals.png <out_dir>` with Blender's Python (bpy). |

Skeleton (22 bones): root, hips, spine, chest, neck, head, shoulder / upper_arm / forearm / hand .L/.R,
thigh / shin / foot / toe .L/.R. Weights are set by hand: hat, hair and glasses follow `head`; arms bend at the elbow, legs at the knee.

Limits: no finger or face bones; the back of the hat and shirt are plain because the reference only shows the front.
