#!/usr/bin/env python3
"""Cut a speed-art clip from one or more recordings.
Usage: make_clip.py SPEC.json
Spec: {"name":"bento-design","srcs":["rec1.mp4"],"out":"outdir","size":[800,600],"fps":30,
       "segments":[[src_index,start,end,speed,[x,y,w,h]],...],"loop_fade":0.6,"crf":26,"poster_at":0.5}
Each segment is cut on its own first (fast seek, low memory), then joined.
Writes NAME.mp4 (H.264), NAME.webm (VP9), NAME.webp (poster) and prints duration and sizes.
Loop: the last loop_fade seconds dissolve into the first, so the clip restarts with no jump."""
import json, os, subprocess, sys, tempfile
s = json.load(open(sys.argv[1])); os.makedirs(s["out"], exist_ok=True)
W, H = s["size"]; fps = s.get("fps", 30); d = s.get("loop_fade", 0)
tmp = tempfile.mkdtemp(prefix="clip_"); segs, total = [], 0.0
def ff(args): subprocess.run(["ffmpeg", "-v", "error", "-y"] + args, check=True)
for i, (si, a, b, sp, (x, y, w, h)) in enumerate(s["segments"]):
    f = os.path.join(tmp, f"seg{i}.mp4")
    ff(["-ss", str(a), "-t", str(b - a), "-i", s["srcs"][si], "-an", "-vf",
        f"setpts=(PTS-STARTPTS)/{sp},crop={w}:{h}:{x}:{y},scale={W}:{H}:flags=lanczos,fps={fps},format=yuv420p",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "12", f])
    segs.append(f); total += (b - a) / sp
ins = [t for f in segs for t in ("-i", f)]
labels = "".join(f"[{i}:v]" for i in range(len(segs)))
parts = [f"{labels}concat=n={len(segs)}:v=1:a=0,setpts=PTS-STARTPTS[cat]"]
if d:
    parts += ["[cat]split=3[c1][c2][c3]",
              f"[c1]trim=start={total-d:.3f}:end={total:.3f},setpts=PTS-STARTPTS[tail]",
              f"[c2]trim=start=0:end={d:.3f},setpts=PTS-STARTPTS[head]",
              f"[c3]trim=start={d:.3f}:end={total-d:.3f},setpts=PTS-STARTPTS[mid]",
              f"[tail][head]xfade=transition=fade:duration={d}:offset=0[bl]",
              "[bl][mid]concat=n=2:v=1:a=0[out]"]; dur = total - d
else:
    parts.append("[cat]null[out]"); dur = total
fg = ";".join(parts); base = os.path.join(s["out"], s["name"])
def run(args): ff(ins + ["-filter_complex", fg, "-map", "[out]", "-an"] + args)
run(["-c:v", "libx264", "-preset", "slow", "-crf", str(s.get("crf", 26)), "-pix_fmt", "yuv420p", "-movflags", "+faststart", base + ".mp4"])
run(["-c:v", "libvpx-vp9", "-b:v", "0", "-crf", str(s.get("crf", 26) + 8), "-row-mt", "1", base + ".webm"])
ff(["-ss", str(s.get("poster_at", 0.5)), "-i", base + ".mp4", "-frames:v", "1", "-c:v", "libwebp", "-quality", "82", base + ".webp"])
for f in segs: os.remove(f)
os.rmdir(tmp)
print(s["name"], f"{dur:.1f}s", *(f"{e}={os.path.getsize(base+'.'+e)//1024}KB" for e in ("mp4", "webm", "webp")))
