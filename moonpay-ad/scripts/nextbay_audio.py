"""Music, sound design and final mix for the NEXT Bay ad.

Everything except the voice is synthesized here with numpy (no samples, no licensed
music). Timing comes from src/nextbay/cues.json (see scripts/nextbay_cues.py).

Usage (from moonpay-ad/):
  python3 scripts/nextbay_tighten_vo.py   # once, after new voice takes
  python3 scripts/nextbay_cues.py         # once, after new word timings
  python3 scripts/nextbay_audio.py
Out:
  public/nextbay/mix.wav        48 kHz stereo, full length (voice + music + SFX)
"""
import json, os, subprocess
import numpy as np

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = json.load(open(os.path.join(ROOT, "src", "nextbay", "cues.json")))
Q = D["cues"]
DUR = D["duration"]
N = int(SR * DUR)
rng = np.random.default_rng(11)


# ---------------------------------------------------------------- helpers
def ta(n):
    return np.arange(n) / SR


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def ffilt(x, fn):
    X = np.fft.rfft(x)
    return np.fft.irfft(X * fn(np.fft.rfftfreq(len(x), 1 / SR)), len(x))


def lowpass(x, fc, order=2):
    return ffilt(x, lambda f: 1 / np.sqrt(1 + (f / fc) ** (2 * order)))


def highpass(x, fc, order=2):
    return ffilt(x, lambda f: 1 / np.sqrt(1 + (fc / np.maximum(f, 1e-3)) ** (2 * order)))


def bandpass(x, fc, q=2.0):
    return ffilt(x, lambda f: np.exp(-0.5 * ((f - fc) / (fc / q / 2)) ** 2))


def env(n, a, tau):
    t = ta(n)
    return np.clip(t / max(a, 1e-4), 0, 1) * np.exp(-np.maximum(t - a, 0) / tau)


def norm(x):
    return x / (np.max(np.abs(x)) + 1e-9)


def place(buf, sig, at, gain=1.0, pan=0.0):
    i = int(round(at * SR))
    if sig.ndim == 1:
        l, r = np.cos((pan + 1) * np.pi / 4) * 1.414, np.sin((pan + 1) * np.pi / 4) * 1.414
        sig = np.stack([sig * l, sig * r], 1)
    if i < 0:
        sig, i = sig[-i:], 0
    j = min(len(buf), i + len(sig))
    if j > i:
        buf[i:j] += sig[: j - i] * gain


def conv(x, ir):
    n = len(x) + len(ir) - 1
    size = 1 << (n - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(ir, size), size)[: len(x)]


def reverb(st, seconds=1.6, tau=0.5, wet=0.2, seed=2):
    r = np.random.default_rng(seed)
    n = int(seconds * SR)
    out = st.copy()
    for c in range(2):
        ir = lowpass(r.standard_normal(n) * np.exp(-ta(n) / tau), 5000, 1)
        ir /= np.sqrt(np.sum(ir ** 2))
        out[:, c] = st[:, c] * (1 - wet) + conv(st[:, c], ir) * wet
    return out


# ---------------------------------------------------------------- instruments
def kick(dur=0.45):
    n = int(dur * SR)
    t = ta(n)
    f = 45 + 110 * np.exp(-t / 0.035)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.16)
    s += lowpass(rng.standard_normal(n), 3000) * env(n, 0.001, 0.006) * 0.4
    return norm(s)


def snare(dur=0.3):
    n = int(dur * SR)
    t = ta(n)
    body = np.sin(2 * np.pi * 190 * t) * env(n, 0.001, 0.05)
    nz = bandpass(rng.standard_normal(n), 3500, 0.8) * env(n, 0.001, 0.09)
    clap = np.zeros(n)
    for d in (0, 0.011, 0.022):
        k = int(d * SR)
        clap[k:] += bandpass(rng.standard_normal(n - k), 1600, 1.5) * env(n - k, 0.001, 0.03)
    return norm(body * 0.6 + nz + clap * 0.7)


def hat(dur=0.08, open_=False):
    n = int((0.3 if open_ else dur) * SR)
    s = highpass(rng.standard_normal(n), 7500, 2) * env(n, 0.001, 0.09 if open_ else 0.018)
    return norm(s)


def bass_note(m, dur):
    n = int(dur * SR)
    t = ta(n)
    f = midi(m)
    s = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t) + 0.08 * np.sin(2 * np.pi * 3 * f * t)
    e = np.clip(t / 0.01, 0, 1) * np.clip((dur - t) / 0.05, 0, 1)
    return s * e * 0.9


def epiano(m, dur, bright=1.0):
    n = int((dur + 0.6) * SR)
    t = ta(n)
    f = midi(m)
    s = np.sin(2 * np.pi * f * t + 0.8 * bright * np.sin(2 * np.pi * f * t) * np.exp(-t / 0.4))
    s += 0.2 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.3)
    e = np.clip(t / 0.005, 0, 1) * np.exp(-t / 1.2) * np.clip((dur + 0.5 - t) / 0.5, 0, 1)
    return s * e


def pluck(m, dur=0.5):
    n = int(dur * SR)
    t = ta(n)
    f = midi(m)
    s = np.sign(np.sin(2 * np.pi * f * t)) * 0.3 + np.sin(2 * np.pi * f * t)
    s = lowpass(s, 2600, 1)
    return s * env(n, 0.003, 0.14)


def pad(notes, dur, bright=0.3):
    n = int(dur * SR)
    t = ta(n)
    s = np.zeros(n)
    for m in notes:
        for d in (-7, 0, 7):
            f = midi(m) * 2 ** (d / 1200)
            for h in range(1, 7):
                s += np.sin(2 * np.pi * f * h * t + rng.uniform(0, 6)) / h * np.exp(-(h - 1) * (1 - bright))
    e = np.clip(t / 1.2, 0, 1) * np.clip((dur - t) / 1.2, 0, 1)
    return s * e / (len(notes) * 6)


# ---------------------------------------------------------------- SFX
def tick(f=2400, tau=0.02):
    n = int(0.12 * SR)
    t = ta(n)
    return norm(np.sin(2 * np.pi * f * t) * env(n, 0.0005, tau) + bandpass(rng.standard_normal(n), f, 2) * env(n, 0.0005, 0.006) * 0.5)


def pop_sfx(f=700):
    n = int(0.18 * SR)
    t = ta(n)
    ff = f * (1 + 1.2 * np.exp(-t / 0.015))
    return norm(np.sin(2 * np.pi * np.cumsum(ff) / SR) * env(n, 0.001, 0.04))


def chime(notes=(84, 91), gap=0.08, tau=0.35):
    n = int(1.2 * SR)
    s = np.zeros(n)
    for k, m in enumerate(notes):
        i = int(k * gap * SR)
        t = ta(n - i)
        f = midi(m)
        s[i:] += (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2.01 * f * t) * np.exp(-t / 0.1)) * env(n - i, 0.002, tau)
    return norm(s)


def whoosh(dur=0.6, f0=500, f1=3500):
    n = int(dur * SR)
    x = np.linspace(0, 1, n)
    nz = rng.standard_normal(n)
    out = np.zeros(n)
    blk, hop = 2048, 512
    win = np.hanning(blk)
    fr = np.fft.rfftfreq(blk, 1 / SR)
    acc = np.zeros(n + blk)
    for s in range(0, n, hop):
        seg = nz[s:s + blk]
        if len(seg) < blk:
            seg = np.pad(seg, (0, blk - len(seg)))
        c = f0 * (f1 / f0) ** x[min(s + blk // 2, n - 1)]
        resp = np.exp(-0.5 * ((fr - c) / (c / 2.4)) ** 2)
        acc[s:s + blk] += np.fft.irfft(np.fft.rfft(seg * win) * resp, blk) * win
    out = acc[:n] * np.sin(np.pi * x) ** 1.5
    return norm(out)


def riser(dur=1.4):
    n = int(dur * SR)
    t = ta(n)
    x = t / dur
    f = 200 * (8 ** x)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3
    return norm((whoosh(dur, 300, 9000) + tone) * x ** 2)


def impact(dur=1.6, f0=90, f1=36, tau=0.5):
    n = int(dur * SR)
    t = ta(n)
    f = f1 + (f0 - f1) * np.exp(-t / 0.08)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.003, tau)
    s += lowpass(rng.standard_normal(n), 250) * env(n, 0.001, 0.05) * 2
    s += highpass(rng.standard_normal(n), 3000) * env(n, 0.002, 0.2) * 0.08
    return norm(s)


def glitch(dur=0.55):
    n = int(dur * SR)
    s = np.zeros(n)
    k = 0
    while k < n:
        L = int(rng.uniform(0.01, 0.05) * SR)
        f = rng.uniform(80, 1800)
        seg = np.sign(np.sin(2 * np.pi * f * ta(min(L, n - k)))) * rng.uniform(0.3, 1)
        s[k:k + len(seg)] = seg
        k += L + int(rng.uniform(0, 0.012) * SR)
    s = bandpass(s, 1200, 0.6) + highpass(rng.standard_normal(n), 4000) * 0.15
    return norm(s * np.linspace(1, 0.4, n))


def coin(f=2900):
    n = int(0.8 * SR)
    t = ta(n)
    s = sum(np.sin(2 * np.pi * f * r * t) * np.exp(-t / (0.25 / r)) / r for r in (1, 1.51, 2.24, 3.03))
    s2 = np.zeros(n)
    i = int(0.07 * SR)
    s2[i:] = s[: n - i] * 0.6
    return norm((s + s2) * env(n, 0.001, 0.4))


def clunk():
    n = int(0.6 * SR)
    t = ta(n)
    s = lowpass(rng.standard_normal(n), 900) * env(n, 0.001, 0.03) * 2
    s += np.sin(2 * np.pi * 140 * t) * env(n, 0.001, 0.09)
    i = int(0.09 * SR)
    s[i:] += lowpass(rng.standard_normal(n - i), 1800) * env(n - i, 0.001, 0.02)
    s += bandpass(rng.standard_normal(n), 2600, 3) * env(n, 0.001, 0.05) * 0.5
    return norm(s)


def buzz():
    n = int(0.35 * SR)
    t = ta(n)
    s = np.sign(np.sin(2 * np.pi * 110 * t)) * 0.5 + np.sin(2 * np.pi * 220 * t)
    return norm(lowpass(s, 1500) * np.clip(t / 0.01, 0, 1) * np.clip((0.35 - t) / 0.05, 0, 1))


def notif():
    return chime((88, 93), 0.07, 0.18)


def typing(nkeys, gap=0.11):
    n = int((nkeys * gap + 0.2) * SR)
    s = np.zeros(n)
    for k in range(nkeys):
        i = max(0, int((k * gap + rng.uniform(-0.01, 0.01)) * SR))
        c = tick(rng.uniform(1800, 3200), 0.012)[: n - i]
        s[i:i + len(c)] += c * rng.uniform(0.6, 1.0)
    return s


def cascade(dur=1.3):
    n = int((dur + 0.6) * SR)
    s = np.zeros(n)
    for k in range(14):
        i = int(k / 14 * dur * SR)
        c = (coin(rng.uniform(2500, 4200)) * (0.5 + 0.5 * (1 - k / 14)))[: n - i]
        s[i:i + len(c)] += c
    return norm(s)


def shimmer(dur=2.4):
    n = int(dur * SR)
    s = np.zeros(n)
    for k in range(18):
        i = int(rng.uniform(0, 0.6) * SR)
        f = rng.uniform(2400, 8000)
        t = ta(n - i)
        s[i:] += np.sin(2 * np.pi * f * t) * np.exp(-t / rng.uniform(0.3, 0.9)) * rng.uniform(0.3, 1)
    return norm(s)


# ---------------------------------------------------------------- music
BPM = 100
BEAT = 60 / BPM
BAR = 4 * BEAT
# C – G – Am – F, voiced around middle C
PROG = [(48, [60, 64, 67, 71]), (43, [59, 62, 67, 71]), (45, [57, 60, 64, 67]), (41, [57, 60, 65, 69])]
MEL = [76, 74, 72, 74, 79, 76, 74, 72]


def music():
    m = np.zeros((N, 2))
    drums = np.zeros((N, 2))
    t0 = Q["meet"]
    # hook: dark drone + slow heartbeat
    hook_end = Q["meet"]
    place(m, pad([45, 52, 57], hook_end + 0.5, 0.15), 0.0, 2.4)
    for k in range(int(hook_end / (BEAT * 2))):
        at = 0.6 + k * BEAT * 2
        if at < hook_end - 1.6:
            place(drums, lowpass(kick(), 400), at, 1.5)
    # main groove from "Meet" to the end
    zero_drops = [Q["sellzero"], Q["zero1"]]
    tips = (Q["cantfind"] - 0.3, Q["endname"] - 0.3)
    tutorial = (Q["step1"], Q["cantfind"])
    end_at = Q["sec6_end"] + 1.2
    nbars = int((end_at - t0) / BAR) + 1
    kk, sn, hh, oh = kick(), snare(), hat(), hat(open_=True)
    for b in range(nbars):
        bt = t0 + b * BAR
        if bt > end_at:
            break
        root, ch = PROG[b % 4]
        in_tips = tips[0] <= bt < tips[1]
        in_tut = tutorial[0] <= bt < tutorial[1]
        g = 0.75 if in_tut else 1.0
        # chords: e-piano stabs on 1 and the "and" of 2
        for off, dur in ((0, BEAT * 1.4), (BEAT * 1.5, BEAT * 2.3)):
            for k2, note in enumerate(ch):
                place(m, epiano(note, dur, 0.7), bt + off + k2 * 0.008, 0.11 * g, pan=(k2 - 1.5) * 0.25)
        # bass
        for off, dur in ((0, BEAT * 1.5), (BEAT * 1.5, BEAT), (BEAT * 2.5, BEAT * 1.4)):
            place(m, bass_note(root - 12 + (12 if off == BEAT * 2.5 else 0), dur), bt + off, 0.42 * g)
        # light melody on bars 2 and 4 outside the tutorial parts
        if not in_tut and b % 2 == 1:
            for k2, note in enumerate(MEL[(b % 4) // 2 * 4:(b % 4) // 2 * 4 + 4]):
                place(m, pluck(note), bt + k2 * BEAT * 0.5 + BEAT * 2, 0.16, pan=0.3)
        # drums
        for beat in range(4):
            at = bt + beat * BEAT
            if in_tips:
                if beat == 0:
                    place(drums, kk, at, 0.6)
                if beat == 2:
                    place(drums, sn, at, 0.32)
                continue
            if beat in (0, 2) or (beat == 3 and b % 2 == 1):
                place(drums, kk, at if beat != 3 else at + BEAT * 0.5, 0.85 * g)
            if beat in (1, 3):
                place(drums, sn, at, 0.48 * g)
            for e in (0, 0.5):
                place(drums, hh, at + e * BEAT, (0.16 if e == 0 else 0.1) * g, pan=0.25)
            if beat == 3 and b % 4 == 3:
                place(drums, oh, at + BEAT * 0.5, 0.12 * g, pan=0.25)
    # drops: silence the groove briefly before each "zero" moment
    for z in zero_drops:
        a, b = int((z - 0.55) * SR), int((z - 0.02) * SR)
        ramp = np.linspace(1, 0, b - a)[:, None]
        m[a:b] *= ramp
        drums[a:b] *= ramp
    # final chord
    place(m, pad([48, 55, 60, 64, 67], 3.5, 0.45), end_at - 0.2, 0.5)
    mix = m + drums
    # ending fade
    fe = int((DUR - 0.8) * SR)
    mix[fe:] *= np.linspace(1, 0, N - fe)[:, None]
    return reverb(mix, 1.4, 0.35, 0.12)


def sfx():
    s = np.zeros((N, 2))
    # hook
    for k, c in enumerate(["post1", "post2", "post3", "post4", "post5"]):
        place(s, pop_sfx(520), Q[c], 0.45, pan=-0.2 + 0.1 * k)
    t = Q["flood"]
    gap = 0.32
    while t < Q["freeze"] - 0.1:
        place(s, notif(), t, 0.16, pan=rng.uniform(-0.6, 0.6))
        t += gap
        gap = max(0.09, gap * 0.82)
    place(s, glitch(), Q["sec0_end"] + 0.15, 0.55)
    # into NEXT Bay
    place(s, riser(1.3), Q["meet"] - 1.3, 0.35)
    place(s, impact(1.8, 110, 40, 0.5), Q["meet"], 0.8)
    place(s, shimmer(1.8), Q["meet"] + 0.05, 0.18)
    for k, c in enumerate(["cat1", "cat2", "cat3", "cat4"]):
        place(s, pop_sfx(600 + 120 * k), Q[c], 0.42, pan=-0.45 + 0.3 * k)
    place(s, whoosh(0.6, 600, 2400), Q["held"] - 0.4, 0.22, pan=-0.4)
    place(s, coin(), Q["held"] + 0.5, 0.4)
    place(s, clunk(), Q["done"] + 0.1, 0.7)
    place(s, buzz(), Q["runoff"], 0.25, pan=0.5)
    # chapters + scene transitions
    for c in ["step1", "step2", "step3"]:
        place(s, whoosh(0.5, 800, 5000), Q[c] - 0.35, 0.3)
        place(s, impact(1.2, 140, 50, 0.25), Q[c], 0.75)
        place(s, whoosh(0.5, 4000, 900), Q[c] + 1.2, 0.18)
    for c in ["cantfind", "endname"]:
        place(s, whoosh(0.5, 800, 4000), Q[c] - 0.4, 0.28)
    # sign up
    for c in ["google", "line", "apple"]:
        place(s, tick(2200), Q[c], 0.35)
    place(s, tick(1600, 0.03), Q["apple"] + 0.7, 0.5)
    for c, d in (("accept", 0.6), ("recovery", 0.5), ("passcode", 0.6)):
        place(s, chime((84, 88), 0.06, 0.2), Q[c] + d, 0.3)
    for i in range(6):
        place(s, tick(3000, 0.01), Q["passcode"] + i * 0.08, 0.22)
    place(s, chime((79, 84, 88), 0.07, 0.4), Q["wallet"], 0.4)
    place(s, chime((76, 72), 0.12, 0.25), Q["double"], 0.35)
    for c in ["telegram", "discord"]:
        place(s, tick(1900, 0.02), Q[c] + 0.2, 0.4)
    place(s, pop_sfx(820), Q["optional"], 0.35)
    # buy
    place(s, typing(4, 0.12), Q["find"] + 0.2, 0.4)
    for i in range(4):
        place(s, pop_sfx(560 + 80 * i), Q["find"] + 0.8 + i * 0.12, 0.25)
    place(s, tick(1600, 0.03), Q["pick"] + 0.2, 0.5)
    place(s, whoosh(0.3, 1500, 4000), Q["chat"] + 0.35, 0.18)
    place(s, notif(), Q["chat"] + 1.2, 0.3)
    place(s, tick(1600, 0.03), Q["pay"] - 0.15, 0.5)
    place(s, tick(2400), Q["usdt"], 0.3)
    place(s, tick(2400), Q["cash"], 0.3)
    place(s, notif(), Q["sends"] + 0.5, 0.32)
    place(s, whoosh(0.5, 3000, 700), Q["refund"] - 0.1, 0.2)
    place(s, coin(2600), Q["refund"] + 0.25, 0.3)
    place(s, tick(1600, 0.03), Q["confirm"] + 0.1, 0.5)
    place(s, chime((84, 88, 91), 0.07, 0.4), Q["confirm"] + 0.2, 0.4)
    place(s, whoosh(0.8, 800, 2500), Q["only"] + 0.3, 0.2, pan=0.4)
    place(s, coin(), Q["only"] + 1.15, 0.4, pan=0.5)
    # sell
    tap_post = max(Q["postlisting"] + 0.15, Q["step3"] + 2.0)
    place(s, tick(1600, 0.03), tap_post, 0.5)
    for c, k in (("choose", 4), ("server", 8), ("price", 12), ("quantity", 6), ("title", 14), ("description", 16)):
        place(s, typing(k, 0.05), Q[c] + (0.3 if c == "choose" else 0), 0.22)
    for c in ["s_cur", "s_item", "s_acc", "s_boost"]:
        place(s, tick(2300), Q[c], 0.3)
    for i in range(3):
        place(s, pop_sfx(640 + 90 * i), Q["photos"] + i * 0.12, 0.3)
    place(s, tick(1600, 0.03), Q["postit"] + 0.1, 0.5)
    place(s, chime((84, 88, 91), 0.07, 0.4), Q["postit"] + 0.4, 0.38)
    place(s, chime((86, 91, 86), 0.09, 0.2), Q["buyer"], 0.38)
    place(s, whoosh(0.3, 1500, 4000), Q["send"] + 0.3, 0.2)
    place(s, chime((84, 88), 0.06, 0.2), Q["once"] + 0.6, 0.3)
    place(s, chime((84, 88), 0.06, 0.2), Q["three"] + 0.5, 0.3)
    place(s, tick(1600, 0.03), Q["claim"] + 0.2, 0.5)
    place(s, cascade(1.2), Q["funds"], 0.32)
    place(s, impact(2.2, 120, 34, 0.7), Q["sellzero"], 0.95)
    place(s, shimmer(1.6), Q["sellzero"] + 0.05, 0.2)
    # tips
    place(s, tick(1600, 0.03), Q["request"] + 0.2, 0.45)
    place(s, notif(), Q["come"], 0.28, pan=0.3)
    place(s, notif(), Q["come"] + 0.45, 0.24, pan=0.4)
    place(s, clunk(), Q["onemore"] + 0.05, 0.5)
    place(s, chime((72, 67), 0.14, 0.3), Q["report"], 0.3)
    # end card
    place(s, impact(2.0, 100, 38, 0.6), Q["endname"], 0.7)
    place(s, shimmer(2.6), Q["endname"] + 0.05, 0.3)
    place(s, pop_sfx(700), Q["zero1"], 0.45)
    place(s, pop_sfx(860), Q["zero2"], 0.45)
    place(s, shimmer(1.8), Q["worry"] + 0.3, 0.18)
    return s


def load_vo():
    v = np.zeros(N)
    for i, off in enumerate(D["offsets"]):
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(ROOT, "public", "nextbay", f"vo_{i}.wav"),
                              "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
        x = np.frombuffer(raw, np.float32)
        a = int(off * SR)
        b = min(N, a + len(x))
        v[a:b] += x[: b - a]
    return v


def main():
    vo = load_vo()
    # gentle voice polish: low cut + a touch of presence
    vo = highpass(vo, 80, 2)
    vo = vo + 0.15 * bandpass(vo, 3500, 1.0)
    # ducking envelope from the voice
    win = int(0.05 * SR)
    lvl = np.sqrt(np.convolve(vo ** 2, np.ones(win) / win, mode="same"))
    act = np.clip(lvl / 0.03, 0, 1)
    att, rel = np.exp(-1 / (0.03 * SR)), np.exp(-1 / (0.35 * SR))
    sm = np.zeros(N)
    acc = 0.0
    # vectorised one-pole smoothing in blocks for speed
    step = 240
    for k in range(0, N, step):
        target = act[k:k + step].max()
        coef = att ** step if target > acc else rel ** step
        acc = target + (acc - target) * coef
        sm[k:k + step] = acc
    duck = 1 - 0.5 * sm  # about -6 dB under the voice

    mus = music() * duck[:, None] * 0.125  # bed sits ~15 dB under the voice while it speaks
    fx = sfx() * 0.8
    voice = np.stack([vo, vo], 1) * 1.0
    mix = voice + mus + fx
    peak = np.max(np.abs(mix))
    mix = np.tanh(mix / peak * 1.2) / np.tanh(1.2) * 0.89  # soft limit, about -1 dBFS
    out = os.path.join(ROOT, "public", "nextbay", "mix.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s16le", out],
                   input=mix.astype(np.float32).tobytes(), check=True)
    print("wrote", out, f"{DUR:.1f}s")


if __name__ == "__main__":
    main()
