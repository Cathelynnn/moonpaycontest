import { useLoader } from '@react-three/fiber';
import { useMemo } from 'react';
import { staticFile } from 'remotion';
import * as THREE from 'three';
import EXPR from '../../public/noah/expr/index.json';

export type ExprName = keyof typeof EXPR;

// Mesh-deformation puppet: the artwork itself is never redrawn. A finely
// subdivided plane carries the original PNG, and soft-weighted "bones" bend
// regions of it (head nod, arm wave, antenna wobble), like puppet-pin warping.

export type Bone = {
  pivot: [number, number]; // in image UV (0..1, v down from top)
  center: [number, number]; // region centre (UV)
  radius: [number, number]; // region radii (UV)
  angle: number; // radians, applied fully at the centre, fading to 0 at the edge
  offset?: [number, number]; // extra translation in UV units (same weighting)
};

const MAX_BONES = 6;

const vert = /* glsl */ `
  uniform vec2 uSize;               // image size in px
  uniform float uBend;              // sideways bend, px at the top
  uniform float uSquash;            // + = squash, - = stretch (around the feet)
  uniform float uBreath;            // torso breathing amount
  uniform vec2 uBreathRange;        // v range of the torso
  uniform vec2 uPivot[${MAX_BONES}];
  uniform vec2 uCenter[${MAX_BONES}];
  uniform vec2 uRadius[${MAX_BONES}];
  uniform float uAngle[${MAX_BONES}];
  uniform vec2 uOffset[${MAX_BONES}];
  uniform int uCount;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec2 t = vec2(uv.x, 1.0 - uv.y);       // v down from the top, like the art
    vec2 p = t * uSize;                     // pixel space
    for (int i = 0; i < ${MAX_BONES}; i++) {
      if (i >= uCount) break;
      vec2 d = (t - uCenter[i]) / uRadius[i];
      float w = 1.0 - smoothstep(0.35, 1.0, length(d));
      float a = uAngle[i] * w;
      vec2 pv = uPivot[i] * uSize;
      vec2 r = p - pv;
      r = vec2(r.x * cos(a) - r.y * sin(a), r.x * sin(a) + r.y * cos(a));
      p = pv + r + uOffset[i] * uSize * w;
    }
    float h = 1.0 - t.y;                    // 0 at the feet, 1 at the top
    // breathing: a gentle swell of the torso
    float bw = smoothstep(uBreathRange.x, mix(uBreathRange.x, uBreathRange.y, 0.5), t.y) * (1.0 - smoothstep(mix(uBreathRange.x, uBreathRange.y, 0.5), uBreathRange.y, t.y));
    p.x += (p.x - uSize.x * 0.5) * uBreath * bw;
    p.y -= uBreath * bw * uSize.y * 0.15 * h;
    // bend from the feet up
    p.x += uBend * h * h;
    // squash & stretch anchored at the feet
    p.y = uSize.y - (uSize.y - p.y) * (1.0 - uSquash);
    p.x = uSize.x * 0.5 + (p.x - uSize.x * 0.5) * (1.0 + uSquash * 0.6);
    vec2 local = vec2(p.x / uSize.x - 0.5, 1.0 - p.y / uSize.y); // feet at y=0
    vec3 pos = vec3(local.x * (uSize.x / uSize.y), local.y, 0.0);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const frag = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform vec3 uTint;
  uniform float uTintAmt;
  uniform sampler2D uO1;
  uniform sampler2D uO2;
  uniform vec4 uR1;   // overlay rect in UV, v down: x, y, w, h
  uniform vec4 uR2;
  uniform float uOn1;
  uniform float uOn2;
  varying vec2 vUv;
  vec4 overlay(vec4 c, sampler2D o, vec4 r, float on) {
    vec2 t = vec2(vUv.x, 1.0 - vUv.y);
    vec2 q = (t - r.xy) / r.zw;
    if (on < 0.5 || q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0) return c;
    vec4 p = texture2D(o, vec2(q.x, 1.0 - q.y));
    return vec4(mix(c.rgb, p.rgb, p.a), c.a);
  }
  void main() {
    vec4 c = texture2D(uMap, vUv);
    c = overlay(c, uO1, uR1, uOn1);
    c = overlay(c, uO2, uR2, uOn2);
    c.rgb = mix(c.rgb, uTint, uTintAmt);
    gl_FragColor = vec4(c.rgb, c.a * uOpacity);
    if (gl_FragColor.a < 0.01) discard;
  }
`;

export type PuppetProps = {
  src: string;
  size: [number, number];
  height: number; // world height
  position?: [number, number, number];
  rotation?: number;
  bones?: Bone[];
  bend?: number;
  squash?: number;
  breath?: number;
  breathRange?: [number, number];
  opacity?: number;
  tint?: string;
  tintAmt?: number;
  flip?: boolean;
  renderOrder?: number;
  /** every expression patch this puppet may use (preloaded once) */
  exprLibrary?: ExprName[];
  /** active patches, max 2 (e.g. brows + mouth, eyes + mouth) */
  expr?: ExprName[];
};

export const Puppet: React.FC<PuppetProps> = ({
  src,
  size,
  height,
  position = [0, 0, 0],
  rotation = 0,
  bones = [],
  bend = 0,
  squash = 0,
  breath = 0,
  breathRange = [0.3, 0.6],
  opacity = 1,
  tint = '#ffffff',
  tintAmt = 0,
  flip = false,
  renderOrder = 0,
  exprLibrary = [],
  expr = [],
}) => {
  const tex = useLoader(THREE.TextureLoader, staticFile(src));
  const lib = useLoader(
    THREE.TextureLoader,
    exprLibrary.map((n) => staticFile(`noah/expr/${n}.png`)),
  );
  lib.forEach((t) => {
    t.colorSpace = THREE.NoColorSpace;
  });
  tex.colorSpace = THREE.NoColorSpace; // pass the artwork colours through untouched
  tex.anisotropy = 8;
  const geo = useMemo(() => new THREE.PlaneGeometry(1, 1, 96, 128), []);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uMap: { value: tex },
          uSize: { value: new THREE.Vector2(...size) },
          uBend: { value: 0 },
          uSquash: { value: 0 },
          uBreath: { value: 0 },
          uBreathRange: { value: new THREE.Vector2(0.3, 0.6) },
          uPivot: { value: Array.from({ length: MAX_BONES }, () => new THREE.Vector2()) },
          uCenter: { value: Array.from({ length: MAX_BONES }, () => new THREE.Vector2()) },
          uRadius: { value: Array.from({ length: MAX_BONES }, () => new THREE.Vector2(1, 1)) },
          uAngle: { value: new Array(MAX_BONES).fill(0) },
          uOffset: { value: Array.from({ length: MAX_BONES }, () => new THREE.Vector2()) },
          uCount: { value: 0 },
          uOpacity: { value: 1 },
          uTint: { value: new THREE.Color('#ffffff') },
          uTintAmt: { value: 0 },
          uO1: { value: null },
          uO2: { value: null },
          uR1: { value: new THREE.Vector4() },
          uR2: { value: new THREE.Vector4() },
          uOn1: { value: 0 },
          uOn2: { value: 0 },
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tex],
  );
  const u = mat.uniforms;
  u.uBend.value = bend * size[1];
  u.uSquash.value = squash;
  u.uBreath.value = breath;
  (u.uBreathRange.value as THREE.Vector2).set(...breathRange);
  bones.slice(0, MAX_BONES).forEach((b, i) => {
    u.uPivot.value[i].set(...b.pivot);
    u.uCenter.value[i].set(...b.center);
    u.uRadius.value[i].set(...b.radius);
    u.uAngle.value[i] = b.angle;
    u.uOffset.value[i].set(...(b.offset ?? [0, 0]));
  });
  u.uCount.value = Math.min(bones.length, MAX_BONES);
  u.uOpacity.value = opacity;
  (u.uTint.value as THREE.Color).set(tint);
  u.uTintAmt.value = tintAmt;
  [0, 1].forEach((i) => {
    const name = expr[i];
    const k = name ? exprLibrary.indexOf(name) : -1;
    const on = u[`uOn${i + 1}`];
    if (k < 0 || !name) {
      on.value = 0;
      return;
    }
    const [x, y, w, h] = EXPR[name];
    u[`uO${i + 1}`].value = lib[k];
    (u[`uR${i + 1}`].value as THREE.Vector4).set(x / size[0], y / size[1], w / size[0], h / size[1]);
    on.value = 1;
  });

  return (
    <mesh geometry={geo} material={mat} position={position} rotation={[0, 0, rotation]} scale={[height * (flip ? -1 : 1), height, 1]} renderOrder={renderOrder} />
  );
};
