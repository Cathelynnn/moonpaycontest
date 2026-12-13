"""Build facial-expression overlay patches for the NOAH x DONNYSZN mascots.

The original artwork (public/noah/donny.png, goblin.png) is never modified.
Each expression is a small RGBA patch: colour = edited face, alpha = where it
differs from the original (feathered). The Puppet shader lays patches over the
base texture, so eyes and mouth combine freely.

Output: public/noah/expr/<name>.png  +  public/noah/expr/index.json (rects)
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.join(os.path.dirname(__file__), '..', 'public', 'noah')
OUT = os.path.join(ROOT, 'expr')
os.makedirs(OUT, exist_ok=True)
SS = 4  # supersampling for drawn shapes
INDEX = {}


def load(name):
    return np.array(Image.open(os.path.join(ROOT, name)).convert('RGBA')).astype(np.float32)


def smooth(pts, n=80):
    """Catmull-Rom through pts -> n points."""
    p = np.array(pts, np.float32)
    p = np.vstack([p[0] * 2 - p[1], p, p[-1] * 2 - p[-2]])
    out = []
    segs = len(p) - 3
    for i in range(segs):
        p0, p1, p2, p3 = p[i:i + 4]
        for t in np.linspace(0, 1, max(2, n // segs), endpoint=i == segs - 1):
            t2, t3 = t * t, t * t * t
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
    return np.array(out)


def resample(c, n):
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]
    s = np.linspace(0, d[-1], n)
    return np.c_[np.interp(s, d, c[:, 0]), np.interp(s, d, c[:, 1])]


def stroke(d, c, widths, fill):
    for (x, y), w in zip(c, widths):
        r = w * SS / 2
        d.ellipse([x * SS - r, y * SS - r, x * SS + r, y * SS + r], fill=fill)


def layer(size):
    im = Image.new('RGBA', (size[0] * SS, size[1] * SS), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.img = im
    return im, d


def S(pts):
    return [(float(x) * SS, float(y) * SS) for x, y in pts]


def down(im, size):
    return np.array(im.resize(size, Image.LANCZOS)).astype(np.float32)


def over(dst, src):
    a = src[..., 3:4] / 255
    out = dst.copy()
    out[..., :3] = src[..., :3] * a + dst[..., :3] * (1 - a)
    out[..., 3:4] = np.maximum(dst[..., 3:4], src[..., 3:4])
    return out


def poly_mask(size, pts, blur=0.0):
    im = Image.new('L', (size[0] * SS, size[1] * SS), 0)
    ImageDraw.Draw(im).polygon(S(pts), fill=255)
    im = im.resize(size, Image.LANCZOS)
    if blur:
        im = im.filter(ImageFilter.GaussianBlur(blur))
    return np.array(im).astype(np.float32) / 255


def save_patch(name, base, edited, rect, feather=1.5):
    x0, y0, x1, y1 = rect
    diff = np.abs(edited - base).max(-1) > 3
    m = Image.fromarray((diff * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))
    m = m.filter(ImageFilter.GaussianBlur(feather))
    a = np.array(m).astype(np.float32)
    rgba = edited.copy()
    rgba[..., 3] = a * (edited[..., 3] / 255)
    crop = rgba[y0:y1, x0:x1]
    Image.fromarray(np.clip(crop, 0, 255).astype(np.uint8)).save(os.path.join(OUT, name + '.png'), optimize=True)
    INDEX[name] = [x0, y0, x1 - x0, y1 - y0]


# ------------------------------------------------------------------ DONNY ---
INK = (12, 10, 14, 255)
SKIN = (251, 204, 191, 255)
TONGUE = (214, 86, 104, 255)
MOUTH_IN = (58, 20, 30, 255)
TEETH = (255, 252, 250, 255)


def donny():
    base = load('donny.png')
    H, W = base.shape[:2]
    size = (W, H)

    # --- mouths: cover the original bar with skin, draw a new mouth ---
    cx, cy = 401, 398
    clean = base.copy()
    cover = poly_mask(size, [(374, 384), (428, 384), (430, 413), (372, 413)], blur=1.0)
    for c in range(3):
        clean[..., c] = clean[..., c] * (1 - cover) + SKIN[c] * cover

    def mouth(name, draw_fn):
        im, d = layer(size)
        draw_fn(d)
        ed = over(clean, down(im, size)) if name != 'm_rest' else base.copy()
        save_patch('donny_' + name, base, ed, (350, 362, 452, 446))

    def ellipse(d, box, fill, outline=None, w=0):
        d.ellipse([v * SS for v in box], fill=fill, outline=outline, width=int(w * SS))

    def open_mouth(d, pts, tongue_box=None, teeth_y=None, top=None):
        d.polygon(S(pts), fill=MOUTH_IN)
        if teeth_y is not None:
            # upper teeth band clipped to the mouth
            m = Image.new('L', d.img.size, 0)
            ImageDraw.Draw(m).polygon(S(pts), fill=255)
            t = Image.new('L', d.img.size, 0)
            ImageDraw.Draw(t).rectangle([0, 0, d.img.size[0], teeth_y * SS], fill=255)
            mask = Image.fromarray(np.minimum(np.array(m), np.array(t)))
            d.img.paste(Image.new('RGBA', d.img.size, TEETH), (0, 0), mask)
        if tongue_box is not None:
            m = Image.new('L', d.img.size, 0)
            ImageDraw.Draw(m).polygon(S(pts), fill=255)
            t = Image.new('L', d.img.size, 0)
            ImageDraw.Draw(t).ellipse([v * SS for v in tongue_box], fill=255)
            mask = Image.fromarray(np.minimum(np.array(m), np.array(t)))
            d.img.paste(Image.new('RGBA', d.img.size, TONGUE), (0, 0), mask)
        ring = resample(np.array(list(pts) + [pts[0]], np.float32), 220)
        stroke(d, ring, np.full(len(ring), 4.2), INK)

    def curve(d, pts, w):
        c = resample(smooth(pts, 60), 160)
        stroke(d, c, np.full(len(c), w), INK)

    def blob(cx_, cy_, rx, ry, top_flat=0.0, n=40):
        a = np.linspace(0, 2 * np.pi, n, endpoint=False)
        y = np.sin(a) * ry
        y = np.where(y < 0, y * (1 - top_flat), y)
        return list(zip(cx_ + np.cos(a) * rx, cy_ + y))

    mouth('m_rest', lambda d: None)
    # closed shapes
    mouth('m_smile', lambda d: curve(d, [(380, 392), (392, 402), (410, 402), (422, 392)], 7.5))
    mouth('m_smirk', lambda d: curve(d, [(382, 401), (397, 402), (411, 399), (422, 390)], 7.5))
    mouth('m_frown', lambda d: curve(d, [(381, 405), (393, 395), (409, 395), (421, 405)], 7.5))
    mouth('m_flat', lambda d: curve(d, [(382, 398), (401, 398), (420, 398)], 7.5))
    # visemes (A I U E O) - same chibi language: flat black + tongue
    mouth('m_A', lambda d: open_mouth(d, blob(cx, 401, 19, 15, top_flat=0.55), tongue_box=(385, 403, 417, 424)))
    mouth('m_E', lambda d: open_mouth(d, blob(cx, 399, 21, 9, top_flat=0.5), teeth_y=396.5, tongue_box=(388, 402, 414, 414)))
    mouth('m_I', lambda d: open_mouth(d, blob(cx, 398, 21, 6.5, top_flat=0.3), teeth_y=397.5))
    mouth('m_O', lambda d: open_mouth(d, blob(cx, 401, 12.5, 14), tongue_box=(391, 406, 411, 422)))
    mouth('m_U', lambda d: open_mouth(d, blob(cx, 399, 8.5, 8.5)))
    mouth('m_shock', lambda d: open_mouth(d, blob(cx, 403, 16, 21), tongue_box=(388, 409, 414, 432)))
    mouth('m_grin', lambda d: open_mouth(d, blob(cx, 397, 23, 11, top_flat=0.85), teeth_y=400, tongue_box=(390, 402, 412, 415)))

    # --- brows ---
    bclean = base.copy()
    dark = base[..., :3].max(-1) < 70
    regions = [
        [(246, 256), (378, 252), (378, 274), (300, 276), (246, 284)],  # left brow area
        [(418, 254), (505, 255), (505, 271), (418, 274)],              # right brow area
    ]
    m = np.zeros((H, W), np.float32)
    for r in regions:
        m = np.maximum(m, poly_mask(size, r))
    erase = (m > 0.5) & dark
    # do not eat the glasses rim outline: only pixels above the white rim
    white = base[..., :3].min(-1) > 225
    rim_top = np.full(W, H)
    ys, xs = np.nonzero(white[250:300])
    for x, y in zip(xs, ys):
        rim_top[x] = min(rim_top[x], y + 250)
    yy = np.arange(H)[:, None]
    erase &= yy < (rim_top[None, :] - 4)
    e = Image.fromarray((erase * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    e = np.array(e).astype(np.float32) / 255
    # keep hair strands: only recolour pixels that are not purple-grey hair
    for c in range(3):
        bclean[..., c] = bclean[..., c] * (1 - e) + SKIN[c] * e

    def bar(d, a, b, w0, w1):
        a, b = np.array(a, float), np.array(b, float)
        n = (b - a)[::-1] * np.array([-1, 1])
        n /= np.linalg.norm(n)
        pts = [a + n * w0 / 2, b + n * w1 / 2, b - n * w1 / 2, a - n * w0 / 2]
        d.polygon(S(pts), fill=INK)

    def brows(name, L, R, orig=False):
        if orig:
            save_patch('donny_' + name, base, base.copy(), (236, 236, 516, 292))
            return
        im, d = layer(size)
        bar(d, *L)
        bar(d, *R)
        ed = over(bclean, down(im, size))
        save_patch('donny_' + name, base, ed, (236, 236, 516, 292))

    brows('b_neutral', None, None, orig=True)
    brows('b_raised', ((256, 262), (372, 248), 12, 11), ((424, 249), (500, 254), 11, 9))
    brows('b_angry', ((258, 262), (374, 272), 11, 14), ((422, 272), (498, 258), 14, 10))
    brows('b_worried', ((258, 272), (370, 256), 11, 12), ((426, 256), (498, 266), 12, 10))
    brows('b_skeptic', ((256, 268), (372, 262), 12, 12), ((424, 254), (500, 248), 11, 9))


# ----------------------------------------------------------------- GOBLIN ---
G_SKIN_TOP = np.array([182, 253, 6], np.float32)
G_SKIN_LOW = np.array([120, 214, 12], np.float32)
G_INK = (8, 6, 10, 255)
G_MOUTH = (34, 6, 30)
G_TONGUE = np.array([236, 46, 214], np.float32)

EYES = {
    # outer corner, upper curve..., inner corner / lower curve (pixel coords)
    'L': dict(c0=(297, 350), c1=(457, 418),
              T=[(306, 306), (330, 285), (360, 280), (398, 302), (432, 340)],
              B=[(310, 395), (340, 423), (385, 441), (430, 442), (452, 432)]),
    'R': dict(c0=(596, 452), c1=(750, 378),
              T=[(625, 418), (660, 388), (700, 364), (735, 352)],
              B=[(625, 474), (670, 484), (715, 474), (742, 440)]),
}


def eye_curves(e, n=60):
    T = resample(smooth([e['c0']] + e['T'] + [e['c1']], 200), n)
    B = resample(smooth([e['c0']] + e['B'] + [e['c1']], 200), n)
    return T, B


def goblin():
    base = load('goblin.png')
    H, W = base.shape[:2]
    size = (W, H)
    RECT_E = (280, 262, 772, 500)

    def eyes(name, f, arch=0.0, tilt=0.0, mode='lid'):
        """mode 'lid': upper lid lowered to fraction f.  'closed' / 'happy':
        whole eye becomes skin with a closed-eye ink line."""
        if f == 0:
            save_patch('goblin_' + name, base, base.copy(), RECT_E)
            return
        ed = base.copy()
        ys = np.arange(H, dtype=np.float32)[:, None]
        for k, e in EYES.items():
            T, B = eye_curves(e)
            n = len(T)
            s_ = np.linspace(0, 1, n)[:, None]
            inner = s_ if k == 'L' else (1 - s_)
            if mode == 'lid':
                ff = np.clip(f + tilt * (inner - 0.5) * 2, 0, 1)
                edge = T + (B - T) * ff
                edge[:, 1:2] += np.sin(np.pi * s_) * arch
            elif mode == 'closed':
                edge = T + (B - T) * 0.66
                edge[:, 1:2] += np.sin(np.pi * s_) * 5
            else:  # happy  ^
                edge = T + (B - T) * 0.6
                edge[:, 1:2] -= np.sin(np.pi * s_) * 14
            opening = poly_mask(size, list(map(tuple, T)) + list(map(tuple, B[::-1])))
            opening = np.array(Image.fromarray((opening * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))).astype(np.float32) / 255
            top = T.copy(); top[:, 1] -= 14
            if mode == 'lid':
                fillm = poly_mask(size, list(map(tuple, top)) + list(map(tuple, edge[::-1]))) * opening
            else:
                fillm = opening
            above = poly_mask(size, list(map(tuple, top)) + list(map(tuple, edge[::-1])))
            # shading: lid (above line) light->mid gradient, below line deeper
            ytop, yedge = T[:, 1].min(), edge[:, 1].max()
            g = np.clip((ys - ytop) / max(yedge - ytop, 1), 0, 1)[..., None]
            lidc = np.array([186, 255, 18], np.float32) * (1 - g) + np.array([128, 222, 8], np.float32) * g
            lowc = np.array([104, 196, 14], np.float32)
            col = lidc * above[..., None] + lowc * (1 - above[..., None])
            for c in range(3):
                ed[..., c] = ed[..., c] * (1 - fillm) + col[..., c] * fillm
            im, d = layer(size)
            # glossy highlight on the lid bulge (same language as the art)
            hl = T + (edge - T) * 0.28
            seg = hl[int(n * 0.22):int(n * 0.7)]
            stroke(d, resample(seg, 80), np.sin(np.linspace(0.15, 2.99, 80)) * 5 + 1, (240, 255, 190, 210))
            if mode == 'lid':
                # soft shadow cast by the lid on the iris
                sh = edge.copy(); sh[:, 1] += 5
                stroke(d, resample(sh, 160), np.full(160, 9), (20, 0, 30, 90))
            # ink line, tapered; outer end gets a lash flick
            c = resample(edge, 200)
            w = np.sin(np.linspace(0.12, 3.02, 200)) * 4.5 + 3.0
            stroke(d, c, w, G_INK)
            outer = c[0] if k == 'L' else c[-1]
            prev = c[8] if k == 'L' else c[-9]
            dirv = (outer - prev) / (np.linalg.norm(outer - prev) + 1e-6)
            perp = np.array([dirv[1], -dirv[0]]) * (1 if k == 'L' else -1)
            flick = [outer + dirv * t * 14 + perp * t * t * 9 for t in np.linspace(0, 1, 30)]
            stroke(d, flick, np.linspace(6, 1.5, 30), G_INK)
            lay = down(im, size)
            lay[..., 3] *= np.clip(opening + 0.0, 0, 1) if mode == 'lid' else np.clip(opening * 1.0 + 0.0, 0, 1)
            # the lash flick may leave the opening
            im2, d2 = layer(size)
            stroke(d2, flick, np.linspace(6, 1.5, 30), G_INK)
            ed = over(over(ed, lay), down(im2, size))
        save_patch('goblin_' + name, base, ed, RECT_E)

    eyes('e_open', 0)
    eyes('e_half', 0.48, arch=4)
    eyes('e_closed', 1, mode='closed')
    eyes('e_squint', 0.3, tilt=0.2)
    eyes('e_happy', 1, mode='happy')

    # --- mouth: jaw drop, keeps the original teeth/lips; inner gap painted ---
    RECT_M = (330, 440, 800, 760)
    # cut line inside the mouth (just under the upper teeth), per column
    cut_pts = [(365, 470), (400, 490), (440, 505), (478, 522), (497, 542), (560, 544), (590, 540), (628, 535), (650, 521), (700, 511), (740, 502), (772, 495)]
    chin_pts = [(368, 520), (450, 580), (560, 604), (650, 596), (720, 572), (770, 540)]
    xs = np.arange(W, dtype=np.float32)
    cut = np.interp(xs, [p[0] for p in cut_pts], [p[1] for p in cut_pts])
    chin = np.interp(xs, [p[0] for p in chin_pts], [p[1] for p in chin_pts])

    def sstep(a, b, x):
        t = np.clip((x - a) / (b - a), 0, 1)
        return t * t * (3 - 2 * t)

    wx = sstep(372, 450, xs) * (1 - sstep(700, 768, xs))

    def mouth(name, D, pinch=0.0):
        if D == 0 and pinch == 0:
            save_patch('goblin_' + name, base, base.copy(), RECT_M)
            return
        ys = np.arange(H, dtype=np.float32)[:, None]
        Dx = (D * wx)[None, :]
        c = cut[None, :]
        ch = chin[None, :] + 6
        fall = 95.0
        # vertical map: dst y -> src y
        src = ys.copy() * np.ones((1, W), np.float32)
        gap = (ys >= c) & (ys < c + Dx)
        below = ys >= c + Dx
        # below the gap, the jaw (down to the chin) moves by D; the neck under
        # the chin absorbs the shift over `fall` px.
        yb = ys - Dx
        t = np.clip((yb - ch) / fall, 0, 1)
        shift = Dx * (1 - t * t * (3 - 2 * t))
        # solve src = y - shift(src) approx by fixed-point (monotonic)
        s = ys - Dx
        for _ in range(6):
            tt = np.clip((s - ch) / fall, 0, 1)
            s = ys - Dx * (1 - tt * tt * (3 - 2 * tt))
        src = np.where(below, s, src)
        srcx = np.broadcast_to(xs[None, :], (H, W)).copy()
        if pinch:
            cx, cy = 562.0, 528.0
            dx = (xs[None, :] - cx) / 215
            dy = (ys - cy - D * 0.5) / (80 + D)
            r = np.sqrt(dx * dx + dy * dy)
            k = pinch * (1 - sstep(0.55, 1.0, r)) * sstep(c - 14, c + 2, ys)
            srcx = cx + (srcx - cx) / np.maximum(1 - k, 0.3)
        # bilinear sample
        x0 = np.clip(np.floor(srcx).astype(int), 0, W - 2)
        y0 = np.clip(np.floor(src).astype(int), 0, H - 2)
        fx = (srcx - x0)[..., None]
        fy = (src - y0)[..., None]
        out = (base[y0, x0] * (1 - fx) * (1 - fy) + base[y0, x0 + 1] * fx * (1 - fy)
               + base[y0 + 1, x0] * (1 - fx) * fy + base[y0 + 1, x0 + 1] * fx * fy)
        # paint the opened gap: dark mouth with a tongue at the bottom
        g = gap & (Dx > 0.5)
        if pinch:
            g = g  # gap columns follow the pinched content implicitly
        rel = np.clip((ys - c) / np.maximum(Dx, 1), 0, 1)
        col = np.zeros((H, W, 4), np.float32)
        top_c = np.array([10, 2, 10], np.float32); bot_c = np.array([70, 8, 66], np.float32)
        col[..., :3] = top_c * (1 - rel[..., None] ** 1.6) + bot_c * rel[..., None] ** 1.6
        col[..., 3] = 255
        gm = Image.fromarray((g * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))
        gm = np.array(gm).astype(np.float32)[..., None] / 255
        out = out * (1 - gm) + col * gm
        out[..., 3] = base[..., 3]  # silhouette unchanged
        save_patch('goblin_' + name, base, out, RECT_M, feather=2.0)

    mouth('m_rest', 0)
    mouth('m_small', 9)       # E / I
    mouth('m_mid', 17)        # A (talking)
    mouth('m_wide', 28)       # A (shout / excited)
    mouth('m_O', 20, pinch=0.18)   # O / U


donny()
goblin()
with open(os.path.join(OUT, 'index.json'), 'w') as f:
    json.dump(INDEX, f, indent=1)
print(len(INDEX), 'patches')
