#!/bin/bash
# bash finish_long.sh "Title": -14 LUFS + limiter, lanczos upscale to 1080x1920, 4 parallel H.264 parts joined losslessly.
set -e; cd "$(dirname "$0")"; T="$1"; OUT="out/$(echo "$T" | tr ' ' '_').mp4"; mkdir -p work/seg
I=$(ffmpeg -hide_banner -i out/mix.wav -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | awk '{print $2}'); G=$(python3 -c "print(-14 - ($I))"); echo "loudness $I -> gain $G dB"
ffmpeg -y -v error -i out/mix.wav -af "volume=${G}dB,alimiter=limit=0.708:level=false:attack=2:release=60,aresample=192000,alimiter=limit=0.75:level=false:attack=1,aresample=48000" -ar 48000 out/final_audio.wav
N=16023; Q=4020; P=()
for i in 0 1 2 3; do s=$((i*Q)); n=$Q; [ $i = 3 ] && n=$((N-s)); ffmpeg -y -v error -framerate 30 -start_number $s -i frames/f%04d.jpg -frames:v $n -vf "scale=1080:1920:flags=lanczos,unsharp=5:5:0.45:5:5:0,format=yuv420p" -c:v libx264 -preset medium -crf 18 -threads 1 work/seg/$i.mp4 & P+=($!); done; for p in "${P[@]}"; do wait $p; done
for i in 0 1 2 3; do echo "file '$i.mp4'"; done > work/seg/l.txt
ffmpeg -y -v error -f concat -safe 0 -i work/seg/l.txt -i out/final_audio.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -metadata title="$T" -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size:stream=width,height,nb_frames -of compact "$OUT"; echo "$OUT"
