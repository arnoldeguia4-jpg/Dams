# What If You Got 1% Stronger Every Day for 1000 Days?
71.5 s, 1920x1080, 24 fps. 3D toon short in Three.js, no video generator.
`python3 voice.py && python3 audio.py && python3 mix.py voice.wav out/music.wav out/sfx.wav`, then `node render.mjs frames 0-1715`, then `./finish.sh`.
`node check.mjs x 0 .1` runs the numeric checks (hero on screen, foot slide, static camera). Shots live in `web/story.js`.

## Vertical (Shorts)
`python3 captions.py`, then `VERT=1 SHARD=i/4 RESUME=1 node render.mjs frames_v 0-1715 1` for i = 0..3, then `./finish_vertical.sh` and `python3 thumb_vertical.py`.
Per-shot vertical framing is `VK` in `web/story.js`.
