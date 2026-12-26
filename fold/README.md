# What If You Folded a Paper 42 Times?
Vertical short, 72.6 s. Engine and character come from `../onepercent`.
`web/story.js` = shots, `web/space.js` = moon, earth, paper tower, letter, city. `python3 voice.py; python3 captions.py; python3 audio.py; python3 mix.py voice.wav out/music.wav out/sfx.wav; ./audio_final.sh`,
then `SHARD=i/4 RESUME=1 node render.mjs frames_v 0-1741 1` for i = 0..3, then `./finish_vertical.sh`.
