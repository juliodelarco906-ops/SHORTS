import json, subprocess, sys
S = "/tmp/claude-0/s/995177584612/scratchpad/"
d = json.load(open("src/data.json")); W = d["words"]
cl = lambda s: s.lower().strip('.,:;?"')
def at(w, n=1):
    k = 0
    for x in W:
        if cl(x["w"]) == cl(w):
            k += 1
            if k == n: return x["s"]
    raise SystemExit("missing " + w)
whoosh = [at("fecha")-0.5, at("llama")-0.25, at("45")-0.35, at("compañeros")-0.3, at("1974")-0.3, at("Japón")-0.35, at("después",2)-0.35]
hits = [0.0, at("27"), at("29")]
ins = ["-i", "out/onoda_raw.mp4", "-i", S+"bed_long.wav"]
parts = []; labels = []
for i, t in enumerate(whoosh):
    ins += ["-i", S+"sfx_whoosh.mp3"]; n = len(ins)//2 - 1
    parts.append(f"[{n}:a]adelay={int(max(0,t-0.25)*1000)}|{int(max(0,t-0.25)*1000)},volume=0.45[w{i}]"); labels.append(f"[w{i}]")
for i, t in enumerate(hits):
    ins += ["-i", S+"sfx_hit.mp3"]; n = len(ins)//2 - 1
    parts.append(f"[{n}:a]adelay={int(t*1000)}|{int(t*1000)},volume=0.55[h{i}]"); labels.append(f"[h{i}]")
parts.append("[0:a]asplit=2[v0][vk]"); parts.append("[1:a][vk]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[bed]")
parts.append(f"[v0][bed]{''.join(labels)}amix=inputs={2+len(labels)}:normalize=0:duration=first,alimiter=limit=0.95[a]")
cmd = ["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", ";".join(parts), "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "out/onoda_final.mp4"]
subprocess.run(cmd, check=True); print("mixed")
