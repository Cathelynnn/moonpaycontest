import * as THREE from 'three';

// Small deterministic PRNG so the moon looks the same on every load.
function mulberry32(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Procedural equirectangular moon: colour map + bump map drawn on canvases.
 * No network assets needed, so the scene works offline and loads instantly.
 */
export function createMoonTextures(size = 1024) {
  const w = size;
  const h = size / 2;
  const rand = mulberry32(7);

  const color = document.createElement('canvas');
  const bump = document.createElement('canvas');
  color.width = bump.width = w;
  color.height = bump.height = h;
  const c = color.getContext('2d');
  const b = bump.getContext('2d');

  // Base tone
  c.fillStyle = '#9d9aa8';
  c.fillRect(0, 0, w, h);
  b.fillStyle = '#808080';
  b.fillRect(0, 0, w, h);

  // Large dark "maria" patches
  for (let i = 0; i < 18; i++) {
    const x = rand() * w;
    const y = h * (0.2 + rand() * 0.6);
    const r = (0.05 + rand() * 0.12) * w;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(52,50,66,0.5)');
    g.addColorStop(1, 'rgba(58,56,72,0)');
    c.fillStyle = g;
    for (const dx of [-w, 0, w]) {
      c.beginPath();
      c.ellipse(x + dx, y, r * 1.4, r, 0, 0, Math.PI * 2);
      c.fill();
    }
  }

  // Fine grain
  const img = c.getImageData(0, 0, w, h);
  const bimg = b.getImageData(0, 0, w, h);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (rand() - 0.5) * 22;
    img.data[i] += n;
    img.data[i + 1] += n;
    img.data[i + 2] += n + 2;
    const bn = (rand() - 0.5) * 40;
    bimg.data[i] = bimg.data[i + 1] = bimg.data[i + 2] = 128 + bn;
  }
  c.putImageData(img, 0, 0);
  b.putImageData(bimg, 0, 0);

  // Craters: soft dark floor + faint ejecta in colour, a bowl with a raised rim in the bump map.
  const crater = (x, y, r, depth) => {
    const sx = 1 / Math.max(0.35, Math.cos((y / h - 0.5) * Math.PI)); // widen near poles
    for (const dx of [-w, 0, w]) {
      const cx = x + dx;
      // colour: subtle, mostly lets lighting from the bump map do the work
      let g = c.createRadialGradient(cx, y, 0, cx, y, r * 1.6);
      g.addColorStop(0, `rgba(48,46,60,${0.22 * depth})`);
      g.addColorStop(0.55, `rgba(70,68,82,${0.12 * depth})`);
      g.addColorStop(0.68, `rgba(210,208,222,${0.1 * depth})`);
      g.addColorStop(1, 'rgba(210,208,222,0)');
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(cx, y, r * 1.6 * sx, r * 1.6, 0, 0, Math.PI * 2);
      c.fill();
      // height: bowl + rim, blended so overlapping craters stay soft
      g = b.createRadialGradient(cx, y, 0, cx, y, r * 1.25);
      g.addColorStop(0, `rgba(30,30,30,${0.75 * depth})`);
      g.addColorStop(0.62, `rgba(90,90,90,${0.45 * depth})`);
      g.addColorStop(0.8, `rgba(205,205,205,${0.55 * depth})`);
      g.addColorStop(1, 'rgba(128,128,128,0)');
      b.fillStyle = g;
      b.beginPath();
      b.ellipse(cx, y, r * 1.25 * sx, r * 1.25, 0, 0, Math.PI * 2);
      b.fill();
    }
  };
  // Many tiny, some medium, a handful of large craters
  for (let i = 0; i < 900; i++) {
    const u = rand();
    const r = u < 0.85 ? 1.2 + rand() * 3.5 : u < 0.97 ? 5 + rand() * 9 : 14 + rand() * 18;
    crater(rand() * w, h * (0.04 + rand() * 0.92), r * (size / 1024), 0.5 + rand() * 0.5);
  }

  const map = new THREE.CanvasTexture(color);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.anisotropy = 8;
  return { map, bumpMap };
}

/** Coin face: metallic radial gradient with an engraved glyph. */
export function createCoinFace({ glyph, from, to, ink = 'rgba(20,16,32,0.85)' }) {
  const s = 512;
  const cv = document.createElement('canvas');
  cv.width = cv.height = s;
  const ctx = cv.getContext('2d');

  const g = ctx.createRadialGradient(s * 0.38, s * 0.32, s * 0.05, s / 2, s / 2, s * 0.55);
  g.addColorStop(0, to);
  g.addColorStop(1, from);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);

  // Engraved rings
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(s / 2, s / 2, s * 0.43, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(s / 2, s / 2, s * 0.4, 0, Math.PI * 2);
  ctx.stroke();

  // Glyph with a fake emboss (light + shadow offset)
  ctx.font = `600 ${s * 0.46}px "Inter Variable", "Helvetica Neue", Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fillText(glyph, s / 2 - 4, s / 2 - 2);
  ctx.fillStyle = ink;
  ctx.fillText(glyph, s / 2, s / 2 + 4);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
