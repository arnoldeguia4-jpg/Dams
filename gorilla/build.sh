#!/bin/bash
# Full build: frames (4 workers) + audio -> out/Guess_Who_Gorilla.mp4
set -e; cd "$(dirname "$0")"; mkdir -p work out; rm -rf work/f; N=1035
for w in 0 1 2 3; do node render.mjs work/f $(seq -s, $w 4 $((N-1))) & p[$w]=$!; done; for x in ${p[@]}; do wait $x; done
python3 audio.py
ffmpeg -v error -y -framerate 30 -i work/f/%05d.jpg -i work/audio.wav -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -vf "scale=out_color_matrix=bt709:out_range=tv" -c:a aac -b:a 192k -movflags +faststart -t 34.5 out/Guess_Who_Gorilla.mp4
