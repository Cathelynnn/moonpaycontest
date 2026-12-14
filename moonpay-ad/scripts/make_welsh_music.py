"""Synthesize the music + SFX bed for the "Short Legs, Full Send" WELSH Christmas clip.

Everything is generated from scratch with numpy: original melody, no samples,
no existing carols. 150 BPM bouncy Christmas swing in F major, 18 s, cut to the
scene plan (times must match src/welsh/timeline.ts):

  0.0  night intro      : celesta + soft sleigh bells, "breaking news" sting
  3.5  gift box         : box shakes (tremolo), POP at 4.6, groove kicks in
  7.5  sleigh           : whoosh, full groove, sleigh bells on 8ths
  10.3 gift drops       : three falling plinks + soft thuds
  13.0 end card         : final chord rings out, bell sparkle

Usage (from moonpay-ad/):  python3 scripts/make_welsh_music.py
Output: public/welsh/music.wav (48 kHz stereo)
"""
import os
import subprocess

import numpy as np

SR = 48000
DUR = 18.0
N = int(SR * DUR)
BPM = 150
BEAT = 60 / BPM
BAR = BEAT * 4
S2, POP, S3, DROPS, S4 = 3.5, 4.6, 7.5, (10.3, 10.9, 11.5), 13.0
rng = np.random.default_rng(25)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def tax(n):
    return np.arange(n) / SR


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def filt(x, lo=None, hi=None, order=2):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    g = np.ones_like(f)
    if hi:
        g /= np.sqrt(1 + (f / hi) ** (2 * order))
    if lo:
        g /= np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** (2 * order))
    return np.fft.irfft(X * g, len(x))


L = np.zeros(N)
R = np.zeros(N)


def place(sig, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N or i < 0:
        return
    sig = sig[: N - i] * gain
    L[i:i + len(sig)] += sig * np.sqrt((1 - pan) / 2)
    R[i:i + len(sig)] += sig * np.sqrt((1 + pan) / 2)


# ---------- instruments ----------
def celesta(f, dur=0.9):
    n = int(SR * dur)
    t = tax(n)
    s = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 9)
         + 0.18 * np.sin(2 * np.pi * 4.02 * f * t) * np.exp(-t * 14))
    return s * np.exp(-t * 4.5) * np.minimum(t / 0.002, 1)


def glock(f, dur=1.4):
    n = int(SR * dur)
    t = tax(n)
    s = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 6) \
        + 0.25 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t * 12)
    return s * np.exp(-t * 3.2) * np.minimum(t / 0.001, 1)


def pizz(f, dur=0.3):
    n = int(SR * dur)
    t = tax(n)
    s = np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2 * f * t) + 0.15 * np.sin(2 * np.pi * 3 * f * t)
    return np.tanh(1.4 * s) * np.exp(-t * 11) * np.minimum(t / 0.003, 1)


def pad(freqs, dur):
    n = int(SR * dur)
    t = tax(n)
    s = sum(np.sin(2 * np.pi * f * (1 + d) * t + rng.uniform(0, 6))
            for f in freqs for d in (-0.003, 0, 0.003))
    env = np.minimum(t / 0.4, 1) * np.minimum((dur - t) / 0.6, 1).clip(0)
    return filt(s, hi=1800) * env / (3 * len(freqs))


def sleigh(dur=0.16):
    n = int(SR * dur)
    t = tax(n)
    nz = filt(rng.standard_normal(n), lo=6000, hi=12000)
    jingle = sum(np.sin(2 * np.pi * f * t) for f in (5200, 6900, 8300)) * 0.25
    return (nz + jingle) * np.exp(-t * 32)


def kick():
    n = int(SR * 0.35)
    t = tax(n)
    f = 45 + 110 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)


def snap():
    n = int(SR * 0.18)
    t = tax(n)
    return filt(rng.standard_normal(n), lo=1500, hi=7000) * np.exp(-t * 28) + \
        0.4 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30)


def pop():
    n = int(SR * 0.4)
    t = tax(n)
    f = 300 + 900 * (1 - np.exp(-t * 25))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 12)


def boing(dur=0.6):
    n = int(SR * dur)
    t = tax(n)
    f = 220 * (1 + 0.5 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 4))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5)


def whoosh(dur=1.2):
    n = int(SR * dur)
    t = tax(n)
    nz = rng.standard_normal(n)
    out = np.zeros(n)
    blk = 2048
    for s in range(0, n, blk):
        fc = 400 + 5000 * np.sin(np.pi * (s / n)) ** 2
        seg = nz[s:s + blk]
        out[s:s + len(seg)] = filt(seg, lo=fc * 0.5, hi=fc) if len(seg) > 64 else 0
    return out * np.sin(np.pi * t / dur) ** 2


def fall(dur=0.55):
    n = int(SR * dur)
    t = tax(n)
    f = 1600 * np.exp(-t * 2.2)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.6 * np.minimum((dur - t) / 0.05, 1)


def thud():
    n = int(SR * 0.25)
    t = tax(n)
    return np.sin(2 * np.pi * np.cumsum(70 + 60 * np.exp(-t * 40)) / SR) * np.exp(-t * 14) + \
        0.3 * filt(rng.standard_normal(n), hi=900) * np.exp(-t * 25)


def sting():
    """'Breaking news' two-note stab."""
    out = np.zeros(int(SR * 0.9))
    for i, m in enumerate((65, 72)):
        s = sum(np.sin(2 * np.pi * midi(m + k) * tax(int(SR * 0.45)) * h) / h
                for k in (0, 4, 7) for h in (1, 2))
        s *= np.exp(-tax(len(s)) * 6)
        out[int(i * 0.18 * SR):int(i * 0.18 * SR) + len(s)] += s[:len(out) - int(i * 0.18 * SR)]
    return out


# ---------- harmony: F  Dm  Bb  C (I vi IV V), 1 chord per bar ----------
PROG = [(53, [65, 69, 72]), (50, [62, 65, 69]), (46, [58, 62, 65]), (48, [60, 64, 67])]

# Original melody (scale degrees as MIDI), 8th-note grid per bar; None = rest.
MEL = [
    [72, None, 74, 72, 69, None, 65, None],
    [69, 70, 72, None, 74, None, 72, None],
    [70, None, 69, 67, 65, None, 67, 69],
    [72, None, None, 67, 72, None, None, None],
]

# Intro: celesta arpeggio + pad, light sleigh bells
for b in range(int(S2 / BAR) + 1):
    root, ch = PROG[b % 4]
    t0 = b * BAR
    if t0 < S2:
        place(pad([midi(m) for m in ch], BAR + 0.3), t0, 0.5)
    for i in range(8):
        t = t0 + i * BEAT / 2
        if t < S2 - 0.05:
            place(celesta(midi(ch[i % 3] + (12 if i >= 4 else 0))), t, 0.18, pan=0.3 * np.sin(i))
            if i % 2 == 0:
                place(sleigh(), t, 0.10, pan=0.4)
place(sting(), 0.15, 0.22)

# Gift box: tension (repeated note tremolo celesta + rising pizz), pop, then groove
t = S2
k = 0
while t < POP - 0.02:
    place(celesta(midi(72 + (k % 2) * 5), 0.25), t, 0.10 + 0.06 * (t - S2), pan=-0.2)
    t += BEAT / 4 * (1 - 0.35 * (t - S2) / (POP - S2))
    k += 1
place(pop(), POP, 0.5)
place(boing(), POP + 0.05, 0.25, pan=0.2)

# Main groove from POP to S4 (bars aligned to S2 + BAR grid)
g0 = POP + 0.05
bar = 0
while g0 + bar * BAR < S4:
    t0 = g0 + bar * BAR
    root, ch = PROG[bar % 4]
    full = t0 >= S3 - 0.1
    # bass: root-fifth bounce
    for i, off in enumerate((0, 7, 12, 7)):
        place(pizz(midi(root - 12 + off)), t0 + i * BEAT, 0.42)
    # drums
    for i in range(4):
        if i % 2 == 0:
            place(kick(), t0 + i * BEAT, 0.55 if full else 0.4)
        else:
            place(snap(), t0 + i * BEAT, 0.22 if full else 0.15, pan=0.1)
    # sleigh bells on 8ths (swung)
    for i in range(8):
        sw = 0.04 if i % 2 else 0
        place(sleigh(), t0 + i * BEAT / 2 + sw, 0.13 if full else 0.07, pan=0.45 * (-1) ** i)
    # chord stabs on off-beats
    for i in (1, 3):
        for m in ch:
            place(celesta(midi(m), 0.35), t0 + i * BEAT + BEAT / 2, 0.06)
    # melody (glock) in the sleigh section
    if full:
        for i, m in enumerate(MEL[bar % 4]):
            if m is not None:
                place(glock(midi(m + 12)), t0 + i * BEAT / 2 + (0.04 if i % 2 else 0), 0.17, pan=-0.15)
    bar += 1

place(whoosh(1.3), S3 - 0.5, 0.35)
for d in DROPS:
    place(fall(), d, 0.12, pan=0.3)
    place(thud(), d + 0.55, 0.35)
    place(glock(midi(84)), d + 0.58, 0.12)

# End card: big F chord + sparkle run, then a little 'woof-ish' boing button
endch = [53, 65, 69, 72, 77]
place(pad([midi(m) for m in endch], DUR - S4), S4, 0.9)
for m in endch:
    place(glock(midi(m + 12), 3.0), S4, 0.09)
place(kick(), S4, 0.6)
for i, m in enumerate([77, 81, 84, 89, 93]):
    place(celesta(midi(m), 1.2), S4 + 0.25 + i * 0.08, 0.12, pan=0.5 - 0.25 * i)
for i in range(16):
    place(sleigh(0.2), S4 + i * BEAT / 2, 0.08 * (1 - i / 16), pan=0.4 * (-1) ** i)
place(boing(0.5), S4 + 2.6, 0.18)

# ---------- master ----------
mix = np.stack([L, R])
mix = filt(mix[0], lo=30), filt(mix[1], lo=30)
mix = np.stack(mix)
fade = np.ones(N)
fn = int(SR * 0.8)
fade[-fn:] = np.linspace(1, 0, fn)
mix *= fade
mix = np.tanh(mix / np.max(np.abs(mix)) * 1.6) * 0.89

os.makedirs(os.path.join(ROOT, 'public', 'welsh'), exist_ok=True)
raw = os.path.join(ROOT, 'public', 'welsh', '_music.raw')
(mix.T * 32767).astype('<i2').tofile(raw)
out = os.path.join(ROOT, 'public', 'welsh', 'music.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', raw, out],
               check=True)
os.remove(raw)
print('wrote', out)
