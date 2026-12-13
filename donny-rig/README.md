# Donny: rigged character

Made from one front image (`donnyW_front.png`).

| File | What |
|---|---|
| `donny_rigged.blend` | Blender project: textured mesh (44k faces, 1.6 m tall) + armature, actions Idle / Wave / Walk |
| `donny_rigged.glb` | Same, for Unity, Unreal, Three.js, Roblox, Mixamo-style tools (skin + 3 animations) |
| `donny_texture.png` | Texture atlas (left: front, right: back) |
| `donny_preview.mp4` | Idle, Wave, Walk preview |
| `scripts/` | The pipeline: mesh generation, build/rig, check renders, preview |

Skeleton (22 bones): root, hips, spine, chest, neck, head, shoulder/upper_arm/forearm/hand .L/.R,
thigh/shin/foot/toe .L/.R. Weights are automatic (bone heat); hat, hair and glasses are bound rigidly to `head`.

Known limits: the colour is projected from a single front image, so the sides of the face are
approximate and the back is a simplified version of the front. Fingers and face have no bones.
