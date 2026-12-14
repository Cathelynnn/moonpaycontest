"""Cuts the two ElevenLabs takes into one file per line and writes a mouth-movement envelope.
Line boundaries come from a speech-to-text pass (word timestamps), padded slightly.
Run: python3 scripts/cut_voice.py  (needs ffmpeg via `npx remotion ffmpeg`)
"""
import json, os, subprocess, wave
import numpy as np

ROOT = os.path.join(os.path.dirname(__file__), "..")
V = os.path.join(ROOT, "public", "voice")
# raw_a = NOAH take, raw_b = DONNY take; (start, end) in seconds
LINES = {
    "N01": ("a", 0.00, 3.15), "N02": ("a", 3.25, 7.35), "N03": ("a", 7.45, 11.45), "N04": ("a", 11.60, 13.60),
    "N05": ("a", 14.00, 18.85), "N06": ("a", 19.15, 26.05), "N07": ("a", 26.30, 28.84),
    "D01": ("b", 0.00, 5.40), "D02": ("b", 5.60, 8.35), "D03": ("b", 8.40, 8.95), "D04": ("b", 9.30, 12.50),
    "D05": ("b", 12.80, 15.00), "D06": ("b", 15.20, 16.70), "D07": ("b", 16.80, 19.35), "D08": ("b", 19.45, 21.80),
    "D09": ("b", 21.95, 24.30), "D10": ("b", 24.55, 26.25), "D11": ("b", 26.50, 30.20),
}
env = {}
SR = 44100
raw = {}
for src in "ab":
    tmp = os.path.join(V, f"_raw_{src}.wav")
    subprocess.run(["npx", "remotion", "ffmpeg", "-v", "error", "-y", "-i", os.path.join(V, f"raw_{src}.mp3"), "-ac", "1", "-ar", str(SR), tmp], check=True, cwd=ROOT)
    w = wave.open(tmp)
    raw[src] = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(np.float64) / 32768
    os.remove(tmp)
for name, (src, s, e) in LINES.items():
    a = raw[src][int(s * SR): int(e * SR)].copy()
    fi, fo = int(0.02 * SR), int(0.08 * SR)
    a[:fi] *= np.linspace(0, 1, fi)
    a[-fo:] *= np.linspace(1, 0, fo)
    with wave.open(os.path.join(V, f"{name}.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((a * 32767).astype("<i2").tobytes())
    hop = SR // 30
    rms = np.array([np.sqrt((a[i:i + hop] ** 2).mean()) for i in range(0, len(a) - hop + 1, hop)])
    m = rms / (np.percentile(rms, 95) or 1)
    env[name] = {"dur": round(len(a) / SR, 3), "mouth": [round(float(min(1, x)), 2) for x in m]}
json.dump(env, open(os.path.join(ROOT, "src", "voice.json"), "w"))
print({k: v["dur"] for k, v in env.items()})
