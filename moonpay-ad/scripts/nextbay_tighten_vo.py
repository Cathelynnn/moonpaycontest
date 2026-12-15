"""Shorten long pauses in the NEXT Bay voiceover without audible cuts.

Only silent stretches (below -40 dBFS for at least 0.25 s) are touched. Each one is
capped to a maximum length, and the cut is made in the middle of the silence with
a 40 ms equal-power crossfade, so breaths and word tails stay intact. The result is
then sped up 3 % with pitch preserved.

Usage (from moonpay-ad/):  python3 scripts/nextbay_tighten_vo.py
In:  public/nextbay/vo_0.mp3 ... vo_6.mp3   (ElevenLabs takes, untouched)
Out: public/nextbay/vo_0.wav ... vo_6.wav   (48 kHz mono, tightened)
"""
import os, re, subprocess
import numpy as np

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, "public", "nextbay")
# Longest pause kept per file. The hook and the closing keep a bit more air for drama.
CAP = {0: 0.55, 1: 0.36, 2: 0.36, 3: 0.34, 4: 0.36, 5: 0.40, 6: 0.50}
TEMPO = 1.03  # +3 % speed, pitch preserved (ffmpeg atempo); not audible as a change
XF = int(0.04 * SR)


def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def silences(p):
    err = subprocess.run(["ffmpeg", "-hide_banner", "-i", p, "-af", "silencedetect=noise=-40dB:d=0.25", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r"silence_start: ([0-9.]+)", err)]
    en = [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", err)]
    return list(zip(st, en))


for i in range(7):
    src = os.path.join(D, f"vo_{i}.mp3")
    x = load(src)
    dur = len(x) / SR
    out, pos, removed = [], 0, 0.0
    for a, b in silences(src):
        if a < 0.05 or b > dur - 0.05:   # leading / trailing silence: handled below
            continue
        L = b - a
        if L <= CAP[i]:
            continue
        cut = L - CAP[i]
        mid = (a + b) / 2
        c0, c1 = int((mid - cut / 2) * SR), int((mid + cut / 2) * SR)
        seg = x[pos:c0 + XF].copy()
        if out:
            seg[:XF] = seg[:XF] * np.sin(np.linspace(0, np.pi / 2, XF)) + out[-1][-XF:] * np.cos(np.linspace(0, np.pi / 2, XF))
            out[-1] = out[-1][:-XF]
        out.append(seg)
        pos = c1
        removed += cut
    tail = x[pos:].copy()
    if out:
        tail[:XF] = tail[:XF] * np.sin(np.linspace(0, np.pi / 2, XF)) + out[-1][-XF:] * np.cos(np.linspace(0, np.pi / 2, XF))
        out[-1] = out[-1][:-XF]
    out.append(tail)
    y = np.concatenate(out)
    # trim leading/trailing silence to 80 ms
    thr = 10 ** (-45 / 20)
    nz = np.where(np.abs(y) > thr)[0]
    y = y[max(0, nz[0] - int(0.08 * SR)): nz[-1] + int(0.15 * SR)]
    dst = os.path.join(D, f"vo_{i}.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                    "-af", f"atempo={TEMPO}", dst],
                   input=y.astype(np.float32).tobytes(), check=True)
    print(f"vo_{i}: {dur:5.2f}s -> {len(y)/SR/TEMPO:5.2f}s (pauses -{removed:.2f}s, then x{TEMPO})")
