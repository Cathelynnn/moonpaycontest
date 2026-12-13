import { useThree } from '@react-three/fiber';
import { useEffect, useMemo, useState } from 'react';
import { continueRender, delayRender, useCurrentFrame } from 'remotion';
import * as THREE from 'three';
import { INTER, interReady } from '../fonts';
import { LH, LW, PX, paintScreen } from '../ui/painter';

// Physical proportions of a modern flagship phone (units ≈ 5 cm).
const SW = 1.44; // screen width
const SH = SW * (LH / LW); // screen height (matches the app layout aspect)
const BEZ = 0.04;
export const PW = SW + BEZ * 2;
export const PH = SH + BEZ * 2;
const PD = 0.17;
const R = 0.2;

function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

// Flat rounded-rect geometry with 0..1 UVs across its bounds.
function plate(w: number, h: number, r: number) {
  const g = new THREE.ShapeGeometry(roundedRect(w, h, r), 24);
  const pos = g.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = pos.getX(i) / w + 0.5;
    uv[i * 2 + 1] = pos.getY(i) / h + 0.5;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

export const Phone: React.FC<{ position: [number, number, number]; rotation: [number, number, number] }> = ({ position, rotation }) => {
  const frame = useCurrentFrame();
  const [handle] = useState(() => delayRender('Loading Inter for the phone screen'));
  const [fontsOk, setFontsOk] = useState(false);

  const { advance } = useThree();

  useEffect(() => {
    interReady()
      .then(() => document.fonts.ready)
      .then(() => setFontsOk(true))
      .catch(() => setFontsOk(true));
  }, []);

  // ThreeCanvas only draws when the frame changes, so once the fonts are in
  // and the screen is painted, draw once more before releasing the frame.
  useEffect(() => {
    if (!fontsOk) return;
    advance(performance.now());
    continueRender(handle);
  }, [fontsOk, advance, handle]);

  const { canvas, ctx, texture } = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = LW * PX;
    c.height = LH * PX;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    return { canvas: c, ctx: c.getContext('2d')!, texture: t };
  }, []);

  // Repaint the app for this frame (deterministic: depends only on `frame`).
  if (fontsOk) {
    paintScreen(ctx, frame, INTER);
    texture.needsUpdate = true;
  }
  void canvas;

  const geo = useMemo(() => {
    const bodyShape = roundedRect(PW - 0.08, PH - 0.08, R - 0.04);
    const body = new THREE.ExtrudeGeometry(bodyShape, {
      depth: PD - 0.08,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 10,
      curveSegments: 40,
    });
    body.translate(0, 0, -(PD - 0.08) / 2);
    body.computeVertexNormals();
    return {
      body,
      front: plate(PW - 0.03, PH - 0.03, R - 0.015),
      screen: plate(SW, SH, R - 0.045),
      back: plate(PW - 0.03, PH - 0.03, R - 0.015),
      bump: new THREE.ExtrudeGeometry(roundedRect(0.62, 0.62, 0.17), {
        depth: 0.025,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.012,
        bevelSegments: 6,
        curveSegments: 24,
      }),
    };
  }, []);

  const mats = useMemo(() => {
    const titanium = new THREE.MeshPhysicalMaterial({
      color: '#a9a6a1',
      metalness: 1,
      roughness: 0.26,
      clearcoat: 0.4,
      clearcoatRoughness: 0.15,
      envMapIntensity: 1.25,
    });
    const blackGlass = new THREE.MeshPhysicalMaterial({
      color: '#020203',
      metalness: 0,
      roughness: 0.05,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      envMapIntensity: 1.1,
    });
    const screen = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false });
    // Additive glass reflection layer over the display
    const glare = new THREE.MeshPhysicalMaterial({
      color: '#000000',
      metalness: 0,
      roughness: 0.04,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      envMapIntensity: 0.5,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const backGlass = new THREE.MeshPhysicalMaterial({
      color: '#3a3a3e',
      metalness: 0.35,
      roughness: 0.42,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1,
    });
    const lensRing = new THREE.MeshPhysicalMaterial({ color: '#c9c6c0', metalness: 1, roughness: 0.18, envMapIntensity: 1.3 });
    const lens = new THREE.MeshPhysicalMaterial({
      color: '#05060a',
      metalness: 0.2,
      roughness: 0.02,
      clearcoat: 1,
      iridescence: 0.8,
      iridescenceIOR: 1.6,
      envMapIntensity: 1.6,
    });
    return { titanium, blackGlass, screen, glare, backGlass, lensRing, lens };
  }, [texture]);

  const zf = PD / 2;
  const lenses: [number, number, number][] = [
    [-0.12, 0.12, 0.13],
    [0.12, 0.12, 0.13],
    [-0.12, -0.12, 0.13],
  ];

  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={geo.body} material={mats.titanium} />
      {/* front */}
      <mesh geometry={geo.front} material={mats.blackGlass} position={[0, 0, zf + 0.001]} />
      <mesh geometry={geo.screen} material={mats.screen} position={[0, 0, zf + 0.002]} />
      <mesh geometry={geo.front} material={mats.glare} position={[0, 0, zf + 0.003]} />
      {/* back */}
      <mesh geometry={geo.back} material={mats.backGlass} position={[0, 0, -zf - 0.001]} rotation={[0, Math.PI, 0]} />
      <group position={[PW / 2 - 0.46, PH / 2 - 0.46, -zf - 0.001]} rotation={[0, Math.PI, 0]}>
        <mesh geometry={geo.bump} material={mats.backGlass} />
        {lenses.map(([x, y, r], i) => (
          <group key={i} position={[x, y, 0.05]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.lensRing}>
              <cylinderGeometry args={[r, r, 0.04, 48]} />
            </mesh>
            <mesh position={[0, 0, 0.021]} material={mats.lens}>
              <circleGeometry args={[r * 0.78, 48]} />
            </mesh>
          </group>
        ))}
        <mesh position={[0.12, -0.12, 0.045]} material={mats.lensRing}>
          <circleGeometry args={[0.035, 24]} />
        </mesh>
      </group>
      {/* side buttons */}
      <mesh position={[PW / 2 + 0.006, 0.55, 0]} material={mats.titanium}>
        <boxGeometry args={[0.03, 0.42, 0.07]} />
      </mesh>
      <mesh position={[PW / 2 + 0.006, 0.02, 0]} material={mats.titanium}>
        <boxGeometry args={[0.03, 0.24, 0.07]} />
      </mesh>
    </group>
  );
};
