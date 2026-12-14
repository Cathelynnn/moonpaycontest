"""Synthesizes the music bed and every sound effect for the NOAH verify video.
Everything is generated from math, so there is nothing to license.
Run: python3 scripts/make_audio.py  ->  public/audio/*.wav
"""
import os, wave
import numpy as np

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "audio")
rng = np.random.default_rng(7)


def save(name, x, peak=0.9):
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    m = np.max(np.abs(x)) or 1.0
    x = x / m * peak
    with wave.open(os.path.join(OUT, name), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())


def t(d): return np.arange(int(SR * d)) / SR
def env(d, a=0.005, r=None):
    n = int(SR * d); e = np.ones(n); na = max(1, int(SR * a)); e[:na] = np.linspace(0, 1, na)
    if r is None: r = d - a
    nr = max(1, int(SR * r)); e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e
def lp(x, cutoff):  # one-pole low-pass
    a = np.exp(-2 * np.pi * cutoff / SR); y = np.zeros_like(x); s = 0.0
    for i, v in enumerate(x): s = (1 - a) * v + a * s; y[i] = s
    return y
def hp(x, cutoff): return x - lp(x, cutoff)
def noise(d): return rng.uniform(-1, 1, int(SR * d))
def note(m): return 440 * 2 ** ((m - 69) / 12)

# ---------- SFX ----------
# whoosh: filtered noise swelling up and down
d = 0.6; n = noise(d); sweep = np.sin(np.linspace(0, np.pi, len(n)))
save("whoosh.wav", lp(n, 2500) * sweep ** 2 * 0.8)
# soft UI click
d = 0.06; x = np.sin(2 * np.pi * 1800 * t(d)) * np.exp(-t(d) * 90) + noise(d) * np.exp(-t(d) * 200) * 0.3
save("click.wav", x, 0.5)
# typing ticks (8 quick clicks)
seq = np.zeros(int(SR * 0.7))
for i in range(8):
    s = int(SR * i * 0.08); c = noise(0.02) * np.exp(-t(0.02) * 300)
    seq[s:s + len(c)] += hp(c, 2000)
save("type.wav", seq, 0.4)
# freeze hit: deep boom + tape stop
d = 1.4; f = 55 * np.exp(-t(d) * 1.5); ph = 2 * np.pi * np.cumsum(f) / SR
boom = np.sin(ph) * np.exp(-t(d) * 2.5) + lp(noise(d), 300) * np.exp(-t(d) * 6) * 0.6
save("freeze.wav", boom, 0.95)
# glitch: stuttered bitcrushed noise + square blips
d = 0.5; g = np.zeros(int(SR * d))
for i in range(10):
    s = int(rng.uniform(0, d - 0.04) * SR); L = int(SR * rng.uniform(0.01, 0.04))
    fr = rng.uniform(200, 1600); seg = np.sign(np.sin(2 * np.pi * fr * np.arange(L) / SR)) * 0.5 + rng.uniform(-1, 1, L) * 0.4
    g[s:s + L] += seg
save("glitch.wav", g, 0.6)
# rewind: fast pitched-down-to-up warble
d = 0.9; f = 300 + 1500 * (t(d) / d) ** 2; ph = 2 * np.pi * np.cumsum(f) / SR
rw = (np.sin(ph) * 0.4 + lp(noise(d), 4000) * 0.4) * (0.6 + 0.4 * np.sin(2 * np.pi * 18 * t(d)))
save("rewind.wav", rw * env(d, 0.05, 0.2), 0.6)
# land: thud + small bounce
d = 0.5; f = 120 * np.exp(-t(d) * 8) + 40; ph = 2 * np.pi * np.cumsum(f) / SR
save("land.wav", np.sin(ph) * np.exp(-t(d) * 9) + lp(noise(d), 600) * np.exp(-t(d) * 25) * 0.5, 0.9)
# check (positive): two-tone soft chime
d = 0.35; ch = (np.sin(2 * np.pi * note(84) * t(d)) * np.exp(-t(d) * 12) + np.sin(2 * np.pi * note(91) * t(d)) * np.exp(-np.maximum(t(d) - 0.07, 0) * 10) * (t(d) > 0.07))
save("check.wav", ch, 0.45)
# flag (negative): low buzzy double blip
d = 0.3; fl = np.sign(np.sin(2 * np.pi * 150 * t(d))) * ((t(d) % 0.15) < 0.09) * np.exp(-t(d) * 4)
save("flag.wav", lp(fl, 1800), 0.45)
# warn: single mid tone
d = 0.3; save("warn.wav", np.sin(2 * np.pi * 520 * t(d)) * np.exp(-t(d) * 9), 0.4)
# pop (NOAH badge / bubble)
d = 0.18; f = 400 + 900 * np.exp(-t(d) * 30); ph = 2 * np.pi * np.cumsum(f) / SR
save("pop.wav", np.sin(ph) * np.exp(-t(d) * 22), 0.6)
# logo ting: bright digital bell with tail (NOAH sound logo)
d = 1.8; tt = t(d)
bell = sum(np.sin(2 * np.pi * note(m) * tt) * a * np.exp(-tt * k) for m, a, k in [(88, 1, 2.2), (95, 0.5, 3), (100, 0.25, 4)])
bell += np.sin(2 * np.pi * note(64) * tt) * 0.5 * np.exp(-tt * 1.5)
save("ting.wav", bell, 0.6)
# riser
d = 1.5; f = 200 + 1800 * (t(d) / d) ** 2; ph = 2 * np.pi * np.cumsum(f) / SR
save("riser.wav", (np.sin(ph) * 0.3 + hp(noise(d), 3000) * 0.5) * (t(d) / d) ** 2, 0.5)

# room hum: low fan drone with faint city noise
d = 8.0; tt = t(d)
hum = np.sin(2 * np.pi * 60 * tt) * 0.3 + np.sin(2 * np.pi * 120 * tt) * 0.15 + lp(noise(d), 400) * 0.5
save("hum.wav", hum * env(d, 1.0, 1.0), 0.35)
# suck: rising vacuum whoosh into the screen
d = 2.0; f = 80 + 900 * (t(d) / d) ** 3; ph = 2 * np.pi * np.cumsum(f) / SR
suck = (np.sin(ph) * 0.4 + (lp(noise(d), 1500) * (1 - t(d) / d) + lp(noise(d), 6000) * (t(d) / d)) * 0.8) * (t(d) / d) ** 1.5
save("suck.wav", suck * env(d, 0.05, 0.08), 0.9)

# ---------- MUSIC ----------
# Minimal lo-fi bed, 96 BPM, Am - F - C - G, soft pad + plucky keys + light drums.
BPM = 96; beat = 60 / BPM; bars = 22; L = int(SR * beat * 4 * bars)
mus = np.zeros((L, 2))
chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
def add(buf, x, start, pan=0.0, g=1.0):
    s = int(start * SR); e = min(len(buf), s + len(x)); x = x[: e - s] * g
    buf[s:e, 0] += x * (1 - pan) ; buf[s:e, 1] += x * (1 + pan)
for bar in range(bars):
    ch = chords[bar % 4]; t0 = bar * 4 * beat; d = 4 * beat
    tt = t(d)
    pad = sum(np.sin(2 * np.pi * note(m) * tt + 0.3 * np.sin(2 * np.pi * 0.3 * tt)) + 0.3 * np.sin(2 * np.pi * note(m) * 2.003 * tt) for m in ch)
    add(mus, lp(pad, 1200) * env(d, 0.4, 0.8), t0, 0, 0.09)
    bass = np.sin(2 * np.pi * note(ch[0] - 12) * t(beat * 2))
    for b in (0, 2):
        add(mus, bass * env(beat * 2, 0.01, 0.6), t0 + b * beat, 0, 0.22)
    for i, m in enumerate([ch[2] + 12, ch[1] + 12, ch[0] + 24, ch[1] + 12]):
        k = np.sin(2 * np.pi * note(m) * t(0.5)) * np.exp(-t(0.5) * 7)
        add(mus, k, t0 + (i * 1.0 + 0.5) * beat, 0.3 if i % 2 else -0.3, 0.07)
    for b in range(4):
        tb = t0 + b * beat
        if b in (0, 2):
            f = 50 + 90 * np.exp(-t(0.4) * 30); ph = 2 * np.pi * np.cumsum(f) / SR
            add(mus, np.sin(ph) * np.exp(-t(0.4) * 9), tb, 0, 0.35)
        if b in (1, 3):
            sn = hp(noise(0.25), 1200) * np.exp(-t(0.25) * 18)
            add(mus, sn, tb, 0, 0.12)
        for h in (0, 0.5):
            hh = hp(noise(0.05), 7000) * np.exp(-t(0.05) * 70)
            add(mus, hh, tb + h * beat, 0.2, 0.05 if h else 0.07)
# gentle vinyl crackle
cr = np.zeros(L); idx = rng.integers(0, L, 900); cr[idx] = rng.uniform(-1, 1, 900)
mus[:, 0] += lp(cr, 3000) * 0.05; mus[:, 1] += lp(cr, 3000) * 0.05
# fade in/out
fi = int(SR * 1.5); fo = int(SR * 3)
mus[:fi] *= np.linspace(0, 1, fi)[:, None]; mus[-fo:] *= np.linspace(1, 0, fo)[:, None]
save("music.wav", mus, 0.8)
print("ok", round(L / SR, 1), "s music")
