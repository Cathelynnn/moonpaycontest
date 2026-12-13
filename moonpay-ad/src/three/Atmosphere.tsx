import { useThree } from '@react-three/fiber';
import { useMemo } from 'react';
import { interpolate, random, useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import { FPS, s } from '../timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// ------------------------------------------------------------ dust particles
const dustVert = /* glsl */ `
  attribute vec4 aSeed;
  uniform float uTime;
  uniform float uScale;
  varying float vTw;
  void main() {
    vec3 p = position;
    p.y += mod(uTime * (0.05 + aSeed.x * 0.06) + aSeed.y * 9.0, 9.0) - 4.5;
    p.x += sin(uTime * 0.21 + aSeed.z * 6.283) * 0.25;
    p.z += cos(uTime * 0.17 + aSeed.w * 6.283) * 0.2;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = (0.6 + aSeed.x * 2.2) * uScale / -mv.z;
    gl_Position = projectionMatrix * mv;
    vTw = 0.45 + 0.55 * sin(uTime * (0.8 + aSeed.w * 1.6) + aSeed.y * 40.0);
  }
`;
const dustFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vTw;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(uColor, a * a * uOpacity * vTw);
  }
`;

const Dust: React.FC<{ opacity: number }> = ({ opacity }) => {
  const frame = useCurrentFrame();
  const { gl, size } = useThree();
  const { geo, mat } = useMemo(() => {
    const n = 900;
    const pos = new Float32Array(n * 3);
    const seed = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (random(`dx${i}`) - 0.5) * 12;
      pos[i * 3 + 1] = 0;
      pos[i * 3 + 2] = (random(`dz${i}`) - 0.5) * 16 - 2;
      for (let k = 0; k < 4; k++) seed[i * 4 + k] = random(`ds${i}-${k}`);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
    const m = new THREE.ShaderMaterial({
      vertexShader: dustVert,
      fragmentShader: dustFrag,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uScale: { value: 1 },
        uOpacity: { value: 1 },
        uColor: { value: new THREE.Color('#f3dfb8') },
      },
    });
    return { geo: g, mat: m };
  }, []);
  mat.uniforms.uTime.value = frame / FPS;
  mat.uniforms.uScale.value = size.height * gl.getPixelRatio() * 0.03;
  mat.uniforms.uOpacity.value = opacity;
  return <points geometry={geo} material={mat} frustumCulled={false} />;
};

// ------------------------------------------------------------ volumetric beam
const beamVert = /* glsl */ `
  varying vec2 vUv;
  varying float vFres;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vec3 n = normalize(mat3(modelMatrix) * normal);
    vec3 v = normalize(cameraPosition - wp.xyz);
    vFres = abs(dot(n, v));
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;
const beamFrag = /* glsl */ `
  uniform float uIntensity;
  uniform float uTime;
  uniform vec3 uColor;
  varying vec2 vUv;
  varying float vFres;
  void main() {
    float along = vUv.y;                      // 1 at the source, 0 at the far end
    float fall = pow(along, 0.8) * smoothstep(0.0, 0.3, along);
    float soft = pow(vFres, 2.2);              // soft edges
    float flick = 0.9 + 0.1 * sin(uTime * 0.7 + vUv.x * 12.0);
    gl_FragColor = vec4(uColor, fall * soft * uIntensity * flick * 0.6);
  }
`;

const Beam: React.FC<{ intensity: number; position: [number, number, number]; rotation: [number, number, number]; color: string; length?: number; radius?: number }> = ({
  intensity,
  position,
  rotation,
  color,
  length = 16,
  radius = 3.2,
}) => {
  const frame = useCurrentFrame();
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: beamVert,
        fragmentShader: beamFrag,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: { uIntensity: { value: 0 }, uTime: { value: 0 }, uColor: { value: new THREE.Color(color) } },
      }),
    [color],
  );
  mat.uniforms.uIntensity.value = intensity;
  mat.uniforms.uTime.value = frame / FPS;
  return (
    <mesh position={position} rotation={rotation} material={mat}>
      {/* apex at +y (source), wide end at -y */}
      <coneGeometry args={[radius, length, 64, 1, true]} />
    </mesh>
  );
};

// ------------------------------------------------------------ light trails
const trailVert = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const trailFrag = /* glsl */ `
  uniform float uHead;
  uniform float uLen;
  uniform float uOpacity;
  uniform vec3 uColor;
  varying vec2 vUv;
  void main() {
    float d = uHead - vUv.x;                       // distance behind the head
    if (d < 0.0 || d > uLen) discard;
    float tail = pow(1.0 - d / uLen, 2.4);
    float head = exp(-d * 160.0) * 2.5;
    float across = 1.0 - abs(vUv.y - 0.5) * 2.0;
    gl_FragColor = vec4(uColor * (1.0 + head), (tail + head) * across * uOpacity);
  }
`;

const Trail: React.FC<{ points: [number, number, number][]; head: number; len: number; opacity: number; color: string; radius?: number }> = ({
  points,
  head,
  len,
  opacity,
  color,
  radius = 0.007,
}) => {
  const { geo, mat } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
    const g = new THREE.TubeGeometry(curve, 600, radius, 8, false);
    const m = new THREE.ShaderMaterial({
      vertexShader: trailVert,
      fragmentShader: trailFrag,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uHead: { value: 0 }, uLen: { value: 0.3 }, uOpacity: { value: 1 }, uColor: { value: new THREE.Color(color) } },
    });
    return { geo: g, mat: m };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const halo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
    return new THREE.TubeGeometry(curve, 600, radius * 7, 8, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const haloMat = useMemo(() => mat.clone(), [mat]);
  for (const m of [mat, haloMat]) {
    m.uniforms.uHead.value = head;
    m.uniforms.uLen.value = len;
  }
  mat.uniforms.uOpacity.value = opacity;
  haloMat.uniforms.uOpacity.value = opacity * 0.14;
  return (
    <>
      <mesh geometry={geo} material={mat} frustumCulled={false} />
      <mesh geometry={halo} material={haloMat} frustumCulled={false} />
    </>
  );
};

// ------------------------------------------------------------ glass geometry
const Glass: React.FC<{ opacity: number }> = ({ opacity }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const mat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        metalness: 0,
        roughness: 0.06,
        transmission: 1,
        thickness: 0.6,
        ior: 1.5,
        clearcoat: 1,
        clearcoatRoughness: 0.04,
        attenuationColor: new THREE.Color('#e6dcff'),
        attenuationDistance: 3,
        specularIntensity: 1,
        envMapIntensity: 1.4,
        transparent: true,
      }),
    [],
  );
  mat.opacity = opacity;
  const items: { p: [number, number, number]; r: [number, number]; s: number; g: 'ico' | 'oct' | 'torus' | 'ring' }[] = [
    { p: [-2.1, 2.3, -2.5], r: [0.11, 0.07], s: 0.42, g: 'oct' },
    { p: [2.3, -2.0, -1.8], r: [-0.08, 0.1], s: 0.5, g: 'ico' },
    { p: [1.9, 2.9, -4.5], r: [0.06, -0.05], s: 0.55, g: 'torus' },
    { p: [-2.4, -2.9, -3.5], r: [0.05, 0.09], s: 0.62, g: 'ring' },
  ];
  return (
    <group>
      {items.map((it, i) => (
        <mesh
          key={i}
          material={mat}
          position={[it.p[0], it.p[1] + Math.sin(t * 0.4 + i) * 0.12, it.p[2]]}
          rotation={[t * it.r[0] + i, t * it.r[1] + i * 2, 0]}
          scale={it.s}
        >
          {it.g === 'ico' && <icosahedronGeometry args={[1, 0]} />}
          {it.g === 'oct' && <octahedronGeometry args={[1, 0]} />}
          {it.g === 'torus' && <torusGeometry args={[0.8, 0.22, 48, 96]} />}
          {it.g === 'ring' && <torusGeometry args={[0.9, 0.035, 24, 160]} />}
        </mesh>
      ))}
    </group>
  );
};

// ------------------------------------------------------------ composite
export const Atmosphere: React.FC = () => {
  const frame = useCurrentFrame();

  const beamIn = interpolate(frame, [0, s(1.5), s(3), s(25), s(26.5)], [0, 0.7, 1, 1, 0.35], clamp);
  const dust = interpolate(frame, [0, s(1.2), s(25.5), s(27)], [0, 1, 1, 0.5], clamp);

  // Trail 1 sweeps through the prologue; trail 2 circles the phone during the reveal;
  // trail 3 draws a gold arc into the logo.
  const head1 = interpolate(frame, [s(0.3), s(4.2)], [0, 1.45], clamp);
  const head2 = interpolate(frame, [s(4.6), s(8.4)], [0, 1.35], clamp);
  const head3 = interpolate(frame, [s(20.6), s(24.6)], [0, 1.35], clamp);
  const glass = interpolate(frame, [s(0.5), s(3)], [0, 1], clamp);

  const sweep: [number, number, number][] = [
    [-5.5, 3.2, -2],
    [-2.2, 1.6, 0.5],
    [0, 0.5, 2.2],
    [2.2, -0.9, 1.0],
    [5.5, -2.8, -1.5],
  ];
  const orbit: [number, number, number][] = Array.from({ length: 40 }, (_, i) => {
    const a = (i / 39) * Math.PI * 2.1 - Math.PI * 0.6;
    return [Math.cos(a) * 1.65, Math.sin(a * 0.5) * 0.9 - 0.2 + (i / 39) * 0.6, Math.sin(a) * 1.0];
  });
  const arc: [number, number, number][] = Array.from({ length: 30 }, (_, i) => {
    const a = (i / 29) * Math.PI * 1.6 + Math.PI * 0.4;
    return [Math.cos(a) * 2.4 - 0.4, 1.9 - (i / 29) * 3.6, Math.sin(a) * 1.4 - 0.6];
  });

  return (
    <group>
      <Beam intensity={beamIn} position={[-2.6, 6.2, -3]} rotation={[0.18, 0, -0.42]} color="#fff1dc" />
      <Beam intensity={beamIn * 0.55} position={[3.2, 6.8, -5]} rotation={[0.1, 0, 0.34]} color="#e3e6ff" radius={2.4} />
      <Dust opacity={dust} />
      <Glass opacity={glass} />
      <Trail points={sweep} head={head1} len={0.45} opacity={1} color="#f1d39c" radius={0.014} />
      <Trail points={orbit} head={head2} len={0.35} opacity={0.75} color="#efe3c8" radius={0.005} />
      <Trail points={arc} head={head3} len={0.3} opacity={0.6} color="#f1d39c" radius={0.005} />
    </group>
  );
};
