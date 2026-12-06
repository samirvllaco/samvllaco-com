---
name: portfolio-video-editor
description: Turn Sam's screen recordings (Loom) into short sped-up design clips for samvllaco.com, with a privacy check before anything ships. Use when asked to cut, speed up, loop or place a portfolio video.
---

# Portfolio video editor

Real footage only. Never generate or invent footage. Nothing goes on the live site until Sam has confirmed the privacy review (step 2).

## 1. Get and read the footage
- Loom: `POST https://www.loom.com/api/campaigns/sessions/<id>/transcoded-url` returns a signed cdn.loom.com mp4 link. Download only what Sam asked for, into `/tmp`, never into the repo.
- `scripts/contact_sheet.py VIDEO OUT.jpg --every 10` makes a timestamped contact sheet. `--crop x,y,w,h` zooms into one area.
- `scripts/motion_map.py VIDEO OUT.csv` prints idle and busy stretches (frame difference per second). Look at the frames of every chosen window yourself; the map only says where things move.
- Write a shot inventory (timestamp, what happens, keep or drop, why) before cutting.

## 2. Privacy review (blocks publishing)
Look at every kept frame at full size for: client names or logos, faces or photos of people, emails, tokens, URLs, desktop, other tabs, Figma panels with file names. Sam's NDA rule: Lingopie and Golf Live never appear. A face in a design (an avatar or photo) is a blocker until Sam says it is a placeholder and which project it belongs to. Crop by canvas box to leave panels and desktop out. Record the result in the manifest `privacy` field: `pending`, `approved by Sam` or `rejected`.

## 3. Cut
`scripts/make_clip.py SPEC.json`. Spec: `{"name","srcs":[...],"out","size":[W,H],"fps":30,"segments":[[src,start,end,speed,[x,y,w,h]],...],"loop_fade":0.6,"crf":26,"poster_at":0.5}`.
- Each segment is cut alone first (decoding several long inputs in one filter graph gets killed for memory).
- Speed 4x to 8x on busy stretches; cut idle stretches out instead of speeding them.
- `loop_fade` dissolves the tail into the head so the loop has no jump.
- Output sharpness is limited by the source (1110x720 here): do not scale up past 1x.
- Writes MP4 (H.264), WebM (VP9) and a WebP poster. Keep 4:3 or the aspect of the crop, one aspect per slot so there is no layout shift.

## 4. Manifest
`scripts/manifest.py CLIPS_DIR META.json OUT.json` reads duration, size and codec from the files and adds source, timestamps, placement and privacy status from META.json.

## 5. Put it on the site
- Files go to `public/media/design/`. Originals and big intermediates stay out of git.
- Use a loop video component: poster first, nothing downloaded until near the screen, plays only on screen with the tab open, reduced motion or data saver keep the poster and a play button starts it, a 44px pause button when the clip is over 5 seconds, a fixed aspect ratio, and the poster stays if the files fail. Build it on `lib/motion.js` (`watch`, `reduced`) like `AiSphere.jsx`.
- Never add video to every bento card. The Design and Build cells in `components/BentoPlay.jsx` are working interactions: keep them.
- Check at 320, 390, 768, 1024, 1280, 1440 and 1920, with reduced motion, with the files blocked, and on a throttled network. Run `npm run build`, `npm run lint:ds:strict` and `npm run test:ux`. Report only measurements that were actually run.
