"""Synthesize the music bed for the NOAH "Welcome to The Nest" video.

Everything is generated from scratch with numpy (no samples, no licensed music).
Playful sci-fi / lo-fi synth, 100 BPM, 80 s, laid out against the scene plan
(section times are the constants below):

  lore      : mysterious pad + sparkle, no drums
  crew      : soft kick/hat enters, arp starts
  portal    : riser, drop-out during the fall, groove kicks in at the landing
  main      : full lo-fi groove (Scout / Games / Gallery)
  TV        : filtered, drums thin out (mystery)
  end card  : warm swell, final chord rings out

Usage (from moonpay-ad/):  python3 scripts/make_noah_music.py
Output: public/noah/music.wav (48 kHz stereo)
"""
import os
import subprocess

import numpy as np

SR = 48000
DUR = 80.0
# section times (s), must match src/noah/video/timeline.ts
CREW, ARP0, RISE, FALL, LAND, TV, END = 10.6, 11.8, 20.0, 21.4, 22.5, 65.3, 69.2
N = int(SR * DUR)
BPM = 100
BEAT = 60 / BPM
BAR = BEAT * 4
rng = np.random.default_rng(11)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def tax(n):
    return np.arange(n) / SR


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def lowpass(x, fc, order=2):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (f / fc) ** (2 * order)), len(x))


def highpass(x, fc, order=2):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (fc / np.maximum(f, 1e-3)) ** (2 * order)), len(x))


def sweep_lp(x, fc_curve, block=4096):
    """Time-varying lowpass via overlap-add."""
    hop = block // 4
    win = np.hanning(block)
    out = np.zeros(len(x) + block)
    f = np.fft.rfftfreq(block, 1 / SR)
    for s in range(0, len(x), hop):
        seg = x[s:s + block]
        if len(seg) < block:
            seg = np.pad(seg, (0, block - len(seg)))
        fc = fc_curve[min(s + block // 2, len(fc_curve) - 1)]
        out[s:s + block] += np.fft.irfft(np.fft.rfft(seg * win) / np.sqrt(1 + (f / fc) ** 4), block) * win
    return out[:len(x)] / 1.5


def adsr(n, a, d, s, r_start, r):
    t = tax(n)
    e = np.where(t < a, t / max(a, 1e-4), s + (1 - s) * np.exp(-(t - a) / max(d, 1e-4)))
    rel = np.clip((t - r_start) / max(r, 1e-4), 0, 1)
    return e * (1 - rel)


def place(buf, sig, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N:
        return
    if sig.ndim == 1:
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        sig = np.stack([sig * l * 1.414, sig * r * 1.414], 1)
    j = min(N, i + len(sig))
    buf[i:j] += sig[: j - i] * gain


def curve(points):
    """Piecewise-linear automation over the whole track: [(sec, value), ...]."""
    t = tax(N)
    xs, ys = zip(*points)
    return np.interp(t, xs, ys)


# ------------------------------------------------------------ instruments
def pad_note(freqs, dur):
    n = int(dur * SR)
    t = tax(n)
    x = np.zeros(n)
    for f in freqs:
        for det in (-0.12, 0.0, 0.12):
            ph = rng.uniform(0, 2 * np.pi)
            ff = f * 2 ** (det / 12)
            # soft saw: sum of a few harmonics
            for h in range(1, 7):
                x += np.sin(2 * np.pi * ff * h * t + ph * h) / h ** 1.3
    x /= len(freqs) * 3 * 2.2
    return x * adsr(n, 0.6, 1.0, 0.85, dur - 0.7, 0.7)


def epiano(f, dur, vel=1.0):
    n = int(dur * SR)
    t = tax(n)
    mod = np.sin(2 * np.pi * f * t) * 1.6 * np.exp(-t * 5)
    x = np.sin(2 * np.pi * f * t + mod) + 0.25 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 3)
    trem = 1 + 0.12 * np.sin(2 * np.pi * 4.5 * t)
    return x * np.exp(-t * 1.6) * trem * adsr(n, 0.004, 1, 1, dur - 0.08, 0.08) * vel


def pluck(f, dur=0.28):
    n = int(dur * SR)
    t = tax(n)
    sq = np.sign(np.sin(2 * np.pi * f * t)) * 0.5 + 0.5 * np.sin(2 * np.pi * f * 2.003 * t)
    sq = lowpass(sq, 2600, 2)
    return sq * np.exp(-t * 11) * adsr(n, 0.003, 1, 1, dur - 0.03, 0.03)


def bass(f, dur):
    n = int(dur * SR)
    t = tax(n)
    x = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 6)
    return np.tanh(1.4 * x) * adsr(n, 0.008, 0.4, 0.7, dur - 0.06, 0.06)


def kick():
    n = int(0.45 * SR)
    t = tax(n)
    f = 46 + 110 * np.exp(-t * 32)
    ph = 2 * np.pi * np.cumsum(f) / SR
    click = rng.standard_normal(n) * np.exp(-t * 400) * 0.25
    return (np.sin(ph) * np.exp(-t * 7.5) + click) * 0.95


def snare():
    n = int(0.3 * SR)
    t = tax(n)
    nz = highpass(rng.standard_normal(n), 1800) * np.exp(-t * 16)
    tone = np.sin(2 * np.pi * 190 * t) * np.exp(-t * 28)
    return (nz * 0.55 + tone * 0.5) * 0.75


def hat(open_=False):
    n = int((0.22 if open_ else 0.06) * SR)
    t = tax(n)
    nz = highpass(rng.standard_normal(n), 7500, 3)
    return nz * np.exp(-t * (14 if open_ else 70)) * 0.35


def sparkle(f):
    n = int(1.2 * SR)
    t = tax(n)
    return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 3.01 * t)) * np.exp(-t * 3.5) * 0.3


# ------------------------------------------------------------ arrangement
# Dm9 - G13 - Cmaj9 - Am9   (lo-fi ii-V-I-vi in C)
CHORDS = [
    (38, [62, 65, 69, 72, 76]),   # Dm9
    (43, [59, 64, 65, 69, 71]),   # G13 (voiced)
    (36, [59, 62, 64, 67, 71]),   # Cmaj9
    (45, [60, 64, 67, 71, 72]),   # Am9
]
ARP = [0, 2, 4, 3, 1, 3, 4, 2]

pads = np.zeros((N, 2))
keys = np.zeros((N, 2))
arp = np.zeros((N, 2))
low = np.zeros((N, 2))
drums = np.zeros((N, 2))
fx = np.zeros((N, 2))

n_bars = int(np.ceil(END / BAR))
for b in range(n_bars):
    t0 = b * BAR
    if t0 >= END:
        break
    root, notes = CHORDS[b % 4]
    # pad: always (bed of the whole piece)
    pd = min(BAR + 0.6, END - t0 + 0.5)
    place(pads, pad_note([midi(m) for m in notes[:4]], pd), t0, 0.5, pan=-0.2)
    place(pads, pad_note([midi(m + 12) for m in notes[2:]], pd), t0, 0.22, pan=0.3)

    # e-piano comping from the crew section on
    if CREW <= t0:
        for k, beat in enumerate((0, 1.5, 2.5)):
            at = t0 + beat * BEAT
            if at >= END - 0.2 or FALL <= at < LAND:
                continue
            vel = (1.0, 0.7, 0.8)[k]
            for j, m in enumerate(notes[1:]):
                place(keys, epiano(midi(m), BEAT * 1.4, vel), at + j * 0.012, 0.11, pan=-0.3 + j * 0.15)

    # arpeggio 8ths
    for s in range(8):
        at = t0 + s * BEAT / 2
        if at < ARP0 or at >= END or FALL - 0.4 <= at < LAND:
            continue
        m = notes[ARP[s] % len(notes)] + 12
        place(arp, pluck(midi(m)), at, 0.16, pan=0.45 if s % 2 else -0.45)

    # bass from landing on
    for beat, dur in ((0, 1.4), (1.5, 0.45), (2, 1.0), (3.5, 0.45)):
        at = t0 + beat * BEAT
        if at < LAND or at >= END:
            continue
        f = midi(root) * (2 if beat == 3.5 else 1)
        place(low, bass(f, min(dur * BEAT, END - at)), at, 0.42)

    # drums
    for s in range(16):
        at = t0 + s * BEAT / 4
        if at >= END or FALL <= at < LAND:
            continue
        full = LAND <= at < TV
        thin = CREW <= at < FALL or TV <= at < END
        if not (full or thin):
            continue
        swing = 0.035 if s % 2 else 0.0
        if s in (0, 10) or (full and s == 7):
            place(drums, kick(), at + swing, 0.55 if full else 0.35)
        if full and s in (4, 12):
            place(drums, snare(), at + swing, 0.42, pan=0.05)
        if s % 2 == 0 and (full or s % 4 == 2):
            place(drums, hat(open_=(s == 14 and full)), at + swing, 0.5 if full else 0.3, pan=0.25)

# end card: big Cmaj9 that rings out
notes = [55, 60, 64, 67, 71, 74]
place(pads, pad_note([midi(m) for m in notes[:4]], DUR - END), END, 0.55, pan=-0.2)
place(pads, pad_note([midi(m + 12) for m in notes[2:]], DUR - END), END, 0.25, pan=0.3)
for j, m in enumerate(notes):
    place(keys, epiano(midi(m), 6.5, 1.0), END + j * 0.05, 0.14, pan=-0.4 + j * 0.16)
place(low, bass(midi(36), DUR - END), END, 0.45)
# gentle sparkle arpeggio over the end card
for i, at in enumerate(np.arange(END + 0.6, DUR - 2.5, BEAT)):
    place(fx, sparkle(midi([84, 88, 91, 95, 91, 88][i % 6])), at, 0.08, pan=np.sin(i) * 0.6)

# sparkles in the lore intro
for i, at in enumerate(np.arange(0.4, CREW - 0.2, BEAT * 1.5)):
    place(fx, sparkle(midi([84, 88, 91, 86, 93, 89, 96][i % 7])), at, 0.12, pan=np.sin(i) * 0.6)

# portal riser into the fall, then breath, then landing hit
n = int((FALL - RISE) * SR)
rise = sweep_lp(rng.standard_normal(n), np.linspace(300, 9000, n)) * np.linspace(0, 1, n) ** 2
rise += np.sin(2 * np.pi * np.cumsum(np.linspace(110, 880, n)) / SR) * np.linspace(0, 0.35, n)
place(fx, rise * 0.35, RISE)
n = int(2.5 * SR)
t = tax(n)
place(fx, (np.sin(2 * np.pi * 55 * t) * np.exp(-t * 2.2)) * 0.5, LAND)

# swell into the end card
n = int(2.0 * SR)
swell = highpass(rng.standard_normal(n), 3000) * np.linspace(0, 1, n) ** 3
place(fx, swell * 0.25, END - 2.0)

# vinyl crackle, very light
crackle = np.zeros(N)
idx = rng.integers(0, N, int(58 * DUR))
crackle[idx] = rng.uniform(-1, 1, len(idx))
crackle = highpass(lowpass(crackle, 6000), 900) * 0.35
fx += np.stack([crackle, np.roll(crackle, 371)], 1) * 0.5

# ------------------------------------------------------------ mix
# filter automation: closed in lore + TV section, open in the main groove
fc = curve([(0, 1400), (CREW, 2200), (RISE, 3000), (FALL, 900), (LAND, 9000),
            (TV, 9000), (TV + 0.4, 1500), (END, 1500), (END + 0.3, 12000), (DUR, 12000)])
music_body = keys + arp + low
for c in range(2):
    music_body[:, c] = sweep_lp(music_body[:, c], fc)

# sidechain pump from kick (lo-fi feel)
pump = np.ones(N)
for b in range(n_bars):
    for s in (0, 10, 7):
        at = b * BAR + s * BEAT / 4
        if LAND <= at < TV:
            i = int(at * SR)
            m = int(0.35 * SR)
            j = min(N, i + m)
            pump[i:j] = np.minimum(pump[i:j], 1 - 0.35 * np.exp(-tax(j - i) * 9))
mix = (pads * 0.9 + music_body) * pump[:, None] + drums + fx

# simple stereo reverb on everything except drums/low
ir_n = int(2.2 * SR)
it = tax(ir_n)
wet = np.zeros_like(mix)
src = pads + keys + arp + fx
for c in range(2):
    ir = rng.standard_normal(ir_n) * np.exp(-it / 0.55)
    ir = lowpass(ir, 5000, 1)
    ir /= np.sqrt(np.sum(ir ** 2))
    size = 1 << (N + ir_n).bit_length()
    wet[:, c] = np.fft.irfft(np.fft.rfft(src[:, c], size) * np.fft.rfft(ir, size), size)[:N]
mix += wet * 0.22

# master: fade out tail, soft clip
master = curve([(0, 0), (0.3, 1), (DUR - 2.5, 1), (DUR, 0)])
mix *= master[:, None]
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
mix /= np.max(np.abs(mix)) / 0.89

out = os.path.join(ROOT, 'public', 'noah', 'music.wav')
pcm = (mix * 32767).astype('<i2')
raw = out + '.raw'
pcm.tofile(raw)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', raw,
                '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', str(SR), out], check=True)
os.remove(raw)
print('wrote', out)
