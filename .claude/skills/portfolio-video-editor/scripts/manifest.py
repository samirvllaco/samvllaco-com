#!/usr/bin/env python3
"""Write a manifest of finished clips: manifest.py CLIPS_DIR META.json OUT.json
META.json: {"clip-name": {"source": "rec1 (loom id)", "timestamps": "20-45s, 55-72s", "placement": "...", "privacy": "pending|approved by Sam|rejected"}}
Reads duration, size, codec and file sizes with ffprobe, so only the human fields are typed."""
import json, os, subprocess, sys
d, meta, out = sys.argv[1:4]; meta = json.load(open(meta)); rows = []
for name, m in meta.items():
    mp4, webm, webp = (os.path.join(d, f"{name}.{e}") for e in ("mp4", "webm", "webp"))
    p = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
        "stream=width,height,codec_name:format=duration", "-of", "json", mp4]))
    s, w, h = p["streams"][0], p["streams"][0]["width"], p["streams"][0]["height"]
    rows.append({"asset": name, "source_recording": m["source"], "source_timestamps": m["timestamps"],
        "duration_s": round(float(p["format"]["duration"]), 1), "resolution": f"{w}x{h}", "aspect": f"{w}:{h}",
        "codecs": {"mp4": s["codec_name"], "webm": "vp9"}, "kb": {k: round(os.path.getsize(f) / 1024) for k, f in
        (("mp4", mp4), ("webm", webm), ("poster_webp", webp))}, "placement": m["placement"], "poster": f"{name}.webp",
        "privacy_review": m["privacy"]})
json.dump(rows, open(out, "w"), indent=2); print(f"{len(rows)} clips -> {out}")
