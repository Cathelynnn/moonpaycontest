# NOAH: rigged toon alien

Made from the four turnaround drawings in `moonpay-ad/public/noah/turn/`.

| File | What |
|---|---|
| `noah_rigged.blend` | Blender project: mesh, armature, actions Idle / Wave / Walk / Present / Hype. Renders the toon look in Cycles. |
| `noah_rigged.glb` | Same rig and the 5 animations for Unity, Unreal, Three.js and similar (textured, no outline). |
| `noah_texture.png` | Texture atlas: front, back, left and right views. |
| `noah_preview.mp4` | Turntable, Wave, Walk, Present, Hype. |
| `noah_turnaround.png` | Front, 3/4, side, back. |
| `scripts/` | `gen_noah.py` (shape from the 4 views), `noah.py` (texture, arms, rig, animations), render and export helpers. |

How it is built: the body shape comes from the four drawings (Hunyuan3D-2mv), coloured by projecting
the drawings back onto it (the head uses only the front and back drawings, because the side drawings
show the ears differently). The generated arms were fused to the body, so they are cut away and replaced
with modelled sleeves and fists that bend cleanly.

Skeleton: the same 22 bones as Donny, so animations can be shared. Limits: no finger or face bones;
the sides of the head are approximate.
