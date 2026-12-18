"""Sound for a Ni Idea short: voice + a very soft original beat + effects, all placed from words.json.

usage (Opuscar's Python): /root/lemo-opuscar/.venv/bin/python mix.py <reel dir> <style> <out.wav>
  style: one of STYLES below (tempo, key, lead instrument)

- The beat sits about 16 dB under the voice and ducks while he talks.
- Every held pause (a silence of 0.5 s or more inside the take) is a "bomb": the music drops out in the gap and
  comes back on the reveal word with a sub thump and a pop.
- A whoosh leads into every scene change; "Joder" gets a short scratch; "Comenta" gets a soft ding.
"""
import json, sys, subprocess
import numpy as np, soundfile as sf
sys.path.insert(0, "/root/lemo-opuscar")
from core.audio import sampler as S
from core.audio.sfx import SR, add, compress, ding, hp, limit, lp, noise, env_exp, t_, pop, thump, whoosh, norm

STYLES = {
    # bpm, chord roots (midi) per bar, chord quality, lead instrument, octave of the lead
    "voz":         dict(bpm=92,  prog=[57, 53, 48, 55], inst="kalimba"),
    "monster":     dict(bpm=140, prog=[52, 52, 48, 50], inst="marimba", half=True),
    "gordo":       dict(bpm=104, prog=[48, 57, 53, 55], inst="glockenspiel"),
    "escalofrios": dict(bpm=84,  prog=[53, 55, 57, 52], inst="piano"),
    "tripas":      dict(bpm=110, prog=[55, 52, 48, 50], inst="marimba"),
}

reel, style, out = sys.argv[1], sys.argv[2], sys.argv[3]
st = STYLES[style]
W = json.load(open(f"{reel}/words.json"))
voice, sr = sf.read(f"{reel}/voice.mp3") if False else (None, None)
# decode the mp3 with ffmpeg at the mix rate
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{reel}/voice.mp3", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True).stdout
voice = np.frombuffer(raw, np.float32).astype(np.float64)
DUR = max(W["duration"], len(voice) / SR) + 0.6
N = int(DUR * SR)
words = W["words"]

# ---------------------------------------------------------------- events
bombs = []   # (gap start, reveal time)
for a, b in W["silences"]:
    if b - a >= 0.9 and a > 0.3 and b < W["duration"] - 0.5:
        bombs.append((a, b))
scene_starts = [words[s["firstWord"]]["t"] for s in W["scenes"][1:]]
joder = [w["t"] for w in words if w["w"].lower().strip(",.!¡") == "joder"]
comenta = [w["t"] for w in words if "comenta" in w["w"].lower()]

# ---------------------------------------------------------------- voice
v = voice / (np.abs(voice).max() + 1e-9) * 0.9
v = compress(v, thr=0.22, ratio=3.0)
v = v / (np.abs(v).max() + 1e-9) * 0.9
vbuf = np.zeros((N, 2)); add(vbuf, v, 0.0, 0.72)

# envelope of the voice for ducking (50 ms window)
win = int(0.05 * SR)
venv = np.sqrt(np.convolve(np.pad(v, (0, max(0, N - len(v))))[:N] ** 2, np.ones(win) / win, "same"))
venv = venv / (venv.max() + 1e-9)

# ---------------------------------------------------------------- beat
beat = 60 / st["bpm"]
half = st.get("half", False)
mus = np.zeros((N, 2))
def kick():
    d = .4; tt = t_(d); f = 48 + 90 * np.exp(-tt / .03)
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .12))
def clap():
    d = .2; x = hp(noise(d), 1200) * (env_exp(d, .05) + .6 * np.pad(env_exp(d - .012, .03), (int(.012 * SR), 0))[:len(t_(d))])
    return norm(x)
def hat():
    d = .05; return norm(hp(noise(d), 7000) * env_exp(d, .012))
S.seed(3)
bars = int(DUR / (4 * beat)) + 1
K, C, H = kick(), clap(), hat()
for bar in range(bars):
    t0 = bar * 4 * beat
    root = st["prog"][bar % len(st["prog"])]
    minor = bar % len(st["prog"]) in (0, 3) if style != "gordo" else False
    chord = [root, root + (3 if minor else 4), root + 7, root + (10 if minor else 11)]
    for k in range(4):
        tb = t0 + k * beat
        if half:
            if k == 0: add(mus, K, tb, .55)
            if k == 2: add(mus, C, tb, .22, .1)
        else:
            if k in (0, 2): add(mus, K, tb, .5)
            if k in (1, 3): add(mus, C, tb, .2, .1)
        for h in (0, .5): add(mus, H, tb + h * beat, .07 + .04 * (h == .5), -.3)
    # the lead: a broken chord, one note per eighth, soft
    for e in range(8):
        p = chord[[0, 2, 1, 3, 2, 1, 3, 2][e]] + 12
        try:
            n = S.note(st["inst"], p, beat * .9, vel=.45)
            add(mus, np.asarray(n, np.float64), t0 + e * beat / 2 + 0.003, .16, (-.25 if e % 2 else .25))
        except Exception:
            pass
    # a warm sub bass on the root
    d = 4 * beat * .95; tt = t_(d)
    b = np.sin(2 * np.pi * 440 * 2 ** ((root - 12 - 69) / 12) * tt) * np.minimum(1, tt / .02) * np.minimum(1, (d - tt) / .1)
    b = b + 0.25 * np.sin(2 * 2 * np.pi * 440 * 2 ** ((root - 12 - 69) / 12) * tt)
    add(mus, b, t0, .1)
mus = mus / (np.abs(mus).max() + 1e-9)

# gain: ducked under the voice, out in every bomb gap, a short fade in at the start and out at the end
g = 0.30 - 0.14 * np.clip(venv * 1.6, 0, 1)
tt = np.arange(N) / SR
for a, b in bombs:
    g *= 1 - np.clip((tt - a) / 0.08, 0, 1) * np.clip((b - tt) / 0.02, 0, 1)
g *= np.clip(tt / 0.3, 0, 1) * np.clip((DUR - tt) / 1.0, 0, 1)
mus *= g[:, None]

# ---------------------------------------------------------------- effects
fx = np.zeros((N, 2))
for a, b in bombs:
    add(fx, thump(1.0, 52), b - 0.01, .55)
    add(fx, pop(1.0), b - 0.02, .12, .2)
for t in scene_starts:
    add(fx, whoosh(.38), t - 0.33, .2, -.2)
for t in joder:
    d = .14; x = lp(noise(d), 2500) * np.sin(np.pi * t_(d) / d) * np.sin(2 * np.pi * 9 * t_(d)) ** 2
    add(fx, norm(x), t - 0.04, .15)
for t in comenta:
    add(fx, ding(1.0), t, .08, .3)

mix = vbuf + mus * 0.42 + fx
for ch in range(2): mix[:, ch] = limit(mix[:, ch], .95)
sf.write(out, mix.astype(np.float32), SR)
print(f"{out}: {DUR:.1f} s, {len(bombs)} bombs, {len(scene_starts)} whooshes, {len(joder)} joder, voice RMS {20*np.log10(np.sqrt((vbuf**2).mean())+1e-9):.1f} dB, music RMS {20*np.log10(np.sqrt(((mus*0.55)**2).mean())+1e-9):.1f} dB")
