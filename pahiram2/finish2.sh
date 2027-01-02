#!/bin/bash
# bash finish2.sh "Title": captions + upscale, 4 parallel H.264 parts, joined with the (unchanged) audio of version 1.
set -e; cd "$(dirname "$0")"; T="$1"; OUT="out/$(echo "$T" | tr ' ' '_').mp4"; mkdir -p work/seg; N=16023; Q=4020; P=()
for i in 0 1 2 3; do s=$((i*Q)); n=$Q; [ $i = 3 ] && n=$((N-s)); ffmpeg -y -v error -framerate 30 -start_number $s -i frames/f%04d.jpg -frames:v $n -vf "scale=1080:1920:flags=lanczos,unsharp=5:5:0.45:5:5:0,setpts=PTS+$s/30/TB,ass=work/captions.ass:fontsdir=fonts,setpts=PTS-STARTPTS,format=yuv420p" -c:v libx264 -preset medium -crf ${CRF:-20} -threads 1 work/seg/$i.mp4 & P+=($!); done; for p in "${P[@]}"; do wait $p; done
for i in 0 1 2 3; do echo "file '$i.mp4'"; done > work/seg/l.txt
ffmpeg -y -v error -f concat -safe 0 -i work/seg/l.txt -i out/final_audio.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -metadata title="$T" -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size:stream=width,height,nb_frames -of compact "$OUT"
