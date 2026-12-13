"""Synthesize the score + sound design for the MoonPay spot and mix in the voiceover.

Everything here is generated from scratch with numpy (no samples, no licensed
music).

Usage (from moonpay-ad/):
  python3 scripts/make_audio.py
Outputs:
  public/audio/score.wav  final mix (music + SFX + VO), 48 kHz stereo, 30 s
  out/audio_preview.mp3   same mix, for listening
"""
import json
import os
import subprocess
import sys

import numpy as np

SR = 48000
DUR = 30.0
N = int(SR * DUR)
rng = np.random.default_rng(7)
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

# Must match src/vo.ts
VO_CUTS = [
    ((0.0, 4.75), 3.3),
    ((4.95, 7.2), 9.0),
    ((7.4, 9.2), 14.0),
    ((9.45, 12.05), 17.5),
    ((12.3, 16.85), 20.6),
    ((17.08, 17.95), 25.9),
    ((19.3, 21.7), 27.1),
]


# ---------------------------------------------------------------- helpers
def t_axis(n):
    return np.arange(n) / SR


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def fft_filter(x, fn):
    """Static filter: multiply spectrum by fn(freqs)."""
    n = len(x)
    X = np.fft.rfft(x, n)
    f = np.fft.rfftfreq(n, 1 / SR)
    return np.fft.irfft(X * fn(f), n)


def lowpass(x, fc, order=2):
    return fft_filter(x, lambda f: 1 / np.sqrt(1 + (f / fc) ** (2 * order)))


def highpass(x, fc, order=2):
    return fft_filter(x, lambda f: 1 / np.sqrt(1 + (fc / np.maximum(f, 1e-3)) ** (2 * order)))


def bandpass_sweep(noise, centers, q=1.4, block=2048):
    """Time-varying bandpass by overlap-add of windowed FFT blocks."""
    hop = block // 4
    win = np.hanning(block)
    out = np.zeros(len(noise) + block)
    f = np.fft.rfftfreq(block, 1 / SR)
    for start in range(0, len(noise) - 1, hop):
        seg = noise[start:start + block]
        if len(seg) < block:
            seg = np.pad(seg, (0, block - len(seg)))
        c = centers[min(start + block // 2, len(centers) - 1)]
        bw = c / q
        resp = np.exp(-0.5 * ((f - c) / (bw / 2)) ** 2)
        y = np.fft.irfft(np.fft.rfft(seg * win) * resp, block)
        out[start:start + block] += y * win
    return out[:len(noise)] / 1.5


def env_ad(n, attack, decay_tau):
    t = t_axis(n)
    a = np.clip(t / max(attack, 1e-4), 0, 1)
    return a * np.exp(-np.maximum(t - attack, 0) / decay_tau)


def place(buf, sig, at, gain=1.0, pan=0.0):
    """Add mono or stereo signal into stereo buffer at time `at` (s)."""
    i = int(at * SR)
    if sig.ndim == 1:
        l = np.cos((pan + 1) * np.pi / 4)
        r = np.sin((pan + 1) * np.pi / 4)
        sig = np.stack([sig * l * 1.414, sig * r * 1.414], 1)
    j = min(N, i + len(sig))
    if j > i:
        buf[i:j] += sig[: j - i] * gain


def fft_convolve(x, ir):
    n = len(x) + len(ir) - 1
    size = 1 << (n - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(ir, size), size)[: len(x)]


def make_ir(seconds, tau, bright=6000.0, seed=1):
    r = np.random.default_rng(seed)
    n = int(seconds * SR)
    t = t_axis(n)
    chans = []
    for _ in range(2):
        ir = r.standard_normal(n) * np.exp(-t / tau)
        ir = lowpass(ir, bright, 1)
        ir[: int(0.012 * SR)] *= np.linspace(0, 1, int(0.012 * SR))  # pre-delay softness
        chans.append(ir / np.sqrt(np.sum(ir ** 2)))
    return chans


def reverb(stereo, ir, wet):
    out = stereo.copy()
    for c in range(2):
        out[:, c] = stereo[:, c] * (1 - wet) + fft_convolve(stereo[:, c], ir[c]) * wet
    return out


# ---------------------------------------------------------------- music
def pad_voice(freq, n, bright=0.35, detune_cents=6.0):
    """Warm analog-ish pad voice: detuned additive saws with rolled-off harmonics."""
    t = t_axis(n)
    sig = np.zeros(n)
    for d in (-detune_cents, 0.0, detune_cents):
        f0 = freq * 2 ** (d / 1200)
        ph = rng.uniform(0, 2 * np.pi)
        for h in range(1, 9):
            if f0 * h > 9000:
                break
            amp = (1 / h) * np.exp(-(h - 1) * (1 - bright) * 0.9)
            sig += amp * np.sin(2 * np.pi * f0 * h * t + ph * h)
    # slow movement
    lfo = 1 + 0.08 * np.sin(2 * np.pi * rng.uniform(0.07, 0.13) * t + rng.uniform(0, 6))
    return sig * lfo / 6


def chord(notes, start, end, fade_in=1.6, fade_out=1.8, gain=1.0, bright=0.35):
    n = int((end - start + fade_out) * SR)
    out = np.zeros((n, 2))
    t = t_axis(n)
    env = np.clip(t / fade_in, 0, 1) ** 2
    rel = np.clip((t - (end - start)) / fade_out, 0, 1)
    env = env * np.cos(rel * np.pi / 2)
    for k, m in enumerate(notes):
        v = pad_voice(midi(m), n, bright=bright) * env
        pan = (k / max(len(notes) - 1, 1) - 0.5) * 0.7
        place_local = np.stack([v * np.cos((pan + 1) * np.pi / 4), v * np.sin((pan + 1) * np.pi / 4)], 1)
        out += place_local * 1.414
    return out * gain / len(notes), start


def pluck(freq, n_sec=1.4):
    n = int(n_sec * SR)
    t = t_axis(n)
    s = np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(2 * np.pi * freq * 2 * t) * np.exp(-t / 0.15)
    s += 0.12 * np.sin(2 * np.pi * freq * 3.01 * t) * np.exp(-t / 0.07)
    return s * env_ad(n, 0.004, 0.32)


# ---------------------------------------------------------------- SFX
def whoosh(dur, f_from, f_mid, f_to, pan_from=-0.6, pan_to=0.6, q=1.2):
    n = int(dur * SR)
    t = np.linspace(0, 1, n)
    centers = np.where(t < 0.55, f_from + (f_mid - f_from) * np.clip(t / 0.55, 0, 1) ** 1.6,
                       f_mid + (f_to - f_mid) * np.clip((t - 0.55) / 0.45, 0, 1) ** 0.8)
    noise = rng.standard_normal(n)
    sig = bandpass_sweep(noise, centers, q=q)
    env = np.sin(np.pi * np.clip(t, 0, 1)) ** 1.8
    sig = sig * env
    sig /= np.max(np.abs(sig)) + 1e-9
    pans = pan_from + (pan_to - pan_from) * t
    return np.stack([sig * np.cos((pans + 1) * np.pi / 4), sig * np.sin((pans + 1) * np.pi / 4)], 1) * 1.414


def impact(dur=3.0, f_start=78, f_end=38, tau=0.9):
    n = int(dur * SR)
    t = t_axis(n)
    f = f_end + (f_start - f_end) * np.exp(-t / 0.12)
    ph = 2 * np.cumsum(np.pi * f) / SR
    body = np.sin(ph) * env_ad(n, 0.006, tau)
    thump = lowpass(rng.standard_normal(n), 180, 2) * env_ad(n, 0.002, 0.05) * 3
    air = highpass(rng.standard_normal(n), 2500, 1) * env_ad(n, 0.01, 0.35) * 0.06
    s = body + thump + air
    return s / np.max(np.abs(s))


def shimmer(dur=2.2, lo=2200, hi=7500, count=14, tau=0.7, seed=3):
    r = np.random.default_rng(seed)
    n = int(dur * SR)
    t = t_axis(n)
    out = np.zeros((n, 2))
    for k in range(count):
        f = r.uniform(lo, hi)
        delay = r.uniform(0, 0.35)
        e = np.where(t > delay, env_ad(n, 0.02, tau * r.uniform(0.6, 1.3))[: n] , 0)
        e = np.roll(env_ad(n, 0.015, tau * r.uniform(0.6, 1.3)), int(delay * SR))
        e[: int(delay * SR)] = 0
        v = np.sin(2 * np.pi * f * t + r.uniform(0, 6)) * e * (0.5 + 0.5 * np.sin(2 * np.pi * r.uniform(3, 7) * t))
        pan = r.uniform(-0.8, 0.8)
        out[:, 0] += v * np.cos((pan + 1) * np.pi / 4)
        out[:, 1] += v * np.sin((pan + 1) * np.pi / 4)
    return out / count * 3


def tick(f1=3400, f2=5200, tau=0.035):
    n = int(0.18 * SR)
    t = t_axis(n)
    s = (np.sin(2 * np.pi * f1 * t) + 0.5 * np.sin(2 * np.pi * f2 * t)) * env_ad(n, 0.0008, tau)
    click = highpass(rng.standard_normal(n), 4000, 2) * env_ad(n, 0.0003, 0.004) * 0.6
    s += click
    return s / np.max(np.abs(s))


def bell(freq, dur=2.0, tau=0.7, partials=((1, 1), (2.0, 0.35), (3.01, 0.12), (4.2, 0.06))):
    n = int(dur * SR)
    t = t_axis(n)
    s = np.zeros(n)
    for ratio, amp in partials:
        s += amp * np.sin(2 * np.pi * freq * ratio * t) * np.exp(-t / (tau / ratio ** 0.5))
    s *= np.clip(t / 0.004, 0, 1)
    return s / np.max(np.abs(s))


def metal_tink(freq=1750, dur=1.6):
    return bell(freq, dur, tau=0.55, partials=((1, 1), (2.76, 0.55), (5.40, 0.3), (8.93, 0.15)))


def riser(dur=1.0):
    n = int(dur * SR)
    t = np.linspace(0, 1, n)
    noise = highpass(rng.standard_normal(n), 1800, 2)
    centers = 1500 + 6500 * t ** 2
    noise = bandpass_sweep(noise, centers, q=0.9)
    env = t ** 3
    tone_f = 180 + 520 * t ** 2
    tone = np.sin(2 * np.pi * np.cumsum(tone_f) / SR) * env * 0.25
    s = noise / (np.max(np.abs(noise)) + 1e-9) * env + tone
    s[-int(0.015 * SR):] *= np.linspace(1, 0, int(0.015 * SR))
    return s


def air_breath(dur=3.4):
    n = int(dur * SR)
    t = np.linspace(0, 1, n)
    noise = rng.standard_normal(n)
    sig = bandpass_sweep(noise, 400 + 900 * t, q=0.7)
    sig /= np.max(np.abs(sig))
    return sig * np.sin(np.pi * t) ** 2


def drone(dur, f=36.71):
    n = int(dur * SR)
    t = t_axis(n)
    s = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2 * t + 0.5)
    s *= 1 + 0.15 * np.sin(2 * np.pi * 0.25 * t)
    return s


# ---------------------------------------------------------------- build
def build():
    music = np.zeros((N, 2))
    sfx = np.zeros((N, 2))

    # --- music: pad chords
    progression = [
        ([50, 57, 61, 64, 66], 2.6, 8.9),     # Dmaj9
        ([47, 54, 57, 62, 64], 8.5, 14.4),    # Bm11
        ([43, 50, 54, 57, 59], 14.0, 19.9),   # Gmaj9
        ([45, 52, 59, 62, 64], 19.5, 25.4),   # A6/9 sus
        ([50, 57, 64, 66, 73], 25.9, 30.0),   # Dmaj9 (open, high)
    ]
    for notes, a, b in progression:
        sig, st = chord(notes, a, b, gain=0.55, fade_out=1.6 if b < 29 else 0.01)
        place(music, sig, st)

    # sub bass under the chords
    for root, a, b in [(38, 3.0, 8.9), (35, 8.5, 14.4), (31, 14.0, 19.9), (33, 19.5, 25.2), (38, 26.0, 30.0)]:
        n = int((b - a) * SR)
        t = t_axis(n)
        e = np.clip(t / 1.2, 0, 1) * np.clip((b - a - t) / 1.0, 0, 1)
        place(music, np.sin(2 * np.pi * midi(root) * t) * e, a, gain=0.09)

    # gentle pulse: muted plucks, 90 bpm eighths, 8s → 24.8s
    arp = {0: [62, 69, 73, 76], 1: [59, 66, 69, 74], 2: [55, 62, 66, 69], 3: [57, 64, 69, 71]}
    eighth = 60 / 90 / 2
    tpos = 8.0
    k = 0
    while tpos < 24.8:
        sect = 0 if tpos < 8.5 else 1 if tpos < 14.0 else 2 if tpos < 19.5 else 3
        notes = arp[sect]
        m = notes[k % len(notes)]
        vel = 0.55 if k % 2 == 0 else 0.35
        fade = np.clip((tpos - 8.0) / 2.0, 0, 1) * np.clip((24.8 - tpos) / 1.5, 0, 1)
        place(music, pluck(midi(m)), tpos, gain=0.11 * vel * fade, pan=0.35 * np.sin(k * 1.3))
        tpos += eighth
        k += 1

    # opening drone + air
    d = drone(4.0)
    d *= np.clip(t_axis(len(d)) / 2.5, 0, 1) * np.clip((4.0 - t_axis(len(d))) / 1.2, 0, 1)
    place(music, d, 0.0, gain=0.22)

    # --- SFX
    place(sfx, air_breath(3.4), 0.0, gain=0.10)
    sfx_w = whoosh(1.7, 300, 2600, 900, -0.7, 0.7)
    place(sfx, sfx_w, 1.0, gain=0.16)
    place(sfx, impact(3.2, 80, 38, 0.9), 2.98, gain=0.55)
    place(sfx, shimmer(2.0, 2600, 8000, 16, 0.55, seed=11), 5.55, gain=0.20)

    place(sfx, tick(3400, 5200), 10.2, gain=0.2, pan=0.15)  # $1,000 chip tap
    place(sfx, tick(3300, 5050), 12.8, gain=0.14)  # Next
    for at, f in [(17.8, 3350), (18.05, 3480), (18.3, 3400)]:  # swap keypad 0 . 5
        place(sfx, tick(f, f * 1.53), at, gain=0.13, pan=0.1)

    place(sfx, bell(1318.5, 1.8, 0.6) * 0.7, 11.4, gain=0.12)  # E6
    place(sfx, bell(1975.5, 1.8, 0.5) * 0.5, 11.46, gain=0.10)  # B6
    place(sfx, whoosh(0.55, 500, 2400, 1600, 0.0, 0.0, q=1.6), 13.2, gain=0.10)
    place(sfx, metal_tink(1750, 1.6), 15.6, gain=0.14)
    place(sfx, whoosh(1.1, 350, 2200, 700, 0.7, -0.7), 16.6, gain=0.14)

    rv = whoosh(0.55, 600, 1400, 3200, -0.2, 0.2)[::-1].copy()
    place(sfx, rv, 17.75, gain=0.09)

    # orbit swell
    n = int(1.8 * SR)
    tt = np.linspace(0, 1, n)
    sw = bandpass_sweep(rng.standard_normal(n), 200 + 500 * tt, q=0.8)
    sw = sw / np.max(np.abs(sw)) * np.sin(np.pi * tt) ** 2 + np.sin(2 * np.pi * 55 * t_axis(n)) * np.sin(np.pi * tt) * 0.4
    place(sfx, sw, 20.2, gain=0.14, pan=-0.3)

    place(sfx, bell(1568, 1.4, 0.35) , 22.6, gain=0.11, pan=-0.35)  # tag pop G6
    place(sfx, bell(1174.7, 2.0, 0.7), 23.8, gain=0.12, pan=-0.2)   # sent: D6
    place(sfx, bell(1760.0, 2.0, 0.7), 23.93, gain=0.10, pan=-0.1)  # then A6

    place(sfx, riser(1.0), 25.0, gain=0.16)
    place(sfx, impact(4.0, 70, 34, 1.4), 26.0, gain=0.62)
    place(sfx, shimmer(3.6, 1800, 7000, 22, 1.2, seed=5), 26.0, gain=0.24)
    place(sfx, bell(587.3, 3.6, 1.8) * 0.6, 26.0, gain=0.07)  # D5 body under the logo

    # --- reverb
    ir_hall = make_ir(3.2, 0.75, 6500, seed=2)
    for c in range(2):
        music[:, c] = highpass(music[:, c], 70, 1) * 0.6 + music[:, c] * 0.4
    music = reverb(music, ir_hall, 0.32)
    ir_sfx = make_ir(2.4, 0.5, 8000, seed=4)
    sfx = reverb(sfx, ir_sfx, 0.28)

    # --- voiceover
    vo_path = os.path.join(ROOT, 'public', 'audio', 'vo.mp3')
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', vo_path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    vo_src = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    vo = np.zeros(N)
    duck = np.zeros(N)
    for (a, b), at in VO_CUTS:
        seg = vo_src[int(a * SR):int(b * SR)].copy()
        f = int(0.02 * SR)
        seg[:f] *= np.linspace(0, 1, f)
        seg[-f:] *= np.linspace(1, 0, f)
        i = int(at * SR)
        j = min(N, i + len(seg))
        vo[i:j] += seg[: j - i]
        duck[i:j] = 1
    # smooth the duck envelope (attack 120 ms, release 400 ms)
    sm = np.zeros(N)
    acc = 0.0
    a_c = 1 - np.exp(-1 / (0.12 * SR))
    r_c = 1 - np.exp(-1 / (0.40 * SR))
    for i in range(0, N, 64):  # control rate
        target = duck[i]
        acc += (target - acc) * (1 - (1 - (a_c if target > acc else r_c)) ** 64)
        sm[i:i + 64] = acc
    music_gain = (1 - 0.6 * sm) * 0.56  # bed sits ~5 dB lower, ducks a further ~8 dB under the voice
    vo_light = reverb(np.stack([vo, vo], 1), make_ir(1.2, 0.25, 7000, seed=9), 0.06)

    mix = music * music_gain[:, None] + sfx * (1 - 0.2 * sm)[:, None] + vo_light * 0.9

    for c in range(2):
        mix[:, c] = highpass(mix[:, c], 28, 2)
    # fade in / out
    fi = int(0.4 * SR)
    mix[:fi] *= np.linspace(0, 1, fi)[:, None]
    fo = int(1.6 * SR)
    mix[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.5

    return mix, music, sfx


def write_wav(path, stereo):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    pcm = np.clip(stereo, -1, 1)
    data = (pcm * 32767).astype('<i2').tobytes()
    import wave
    with wave.open(path, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data)


if __name__ == '__main__':
    mix, music, sfx = build()
    peak = np.max(np.abs(mix))
    tmp = os.path.join(ROOT, 'out', 'mix_raw.wav')
    write_wav(tmp, mix / peak * 0.7)
    final = os.path.join(ROOT, 'public', 'audio', 'score.wav')
    # broadcast-style loudness for social video: -14 LUFS, -1 dBTP
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af',
                    'loudnorm=I=-14:TP=-1.0:LRA=9', '-ar', str(SR), '-ac', '2', final], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', final, '-b:a', '256k',
                    os.path.join(ROOT, 'out', 'audio_preview.mp3')], check=True)
    if '--stems' in sys.argv:
        write_wav(os.path.join(ROOT, 'out', 'stem_music.wav'), music / (np.max(np.abs(music)) + 1e-9) * 0.7)
        write_wav(os.path.join(ROOT, 'out', 'stem_sfx.wav'), sfx / (np.max(np.abs(sfx)) + 1e-9) * 0.7)
    print('wrote', final)
