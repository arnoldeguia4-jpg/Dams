#!/bin/bash
# loudness -14 LUFS, H.264 + AAC, QA
set -e; O="out/One_Percent_Stronger_1000_Days.mp4"
I=$(ffmpeg -hide_banner -i out/mix.wav -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | awk '{print $2}'); G=$(python3 -c "print(-11.6-($I))")
ffmpeg -y -v error -i out/mix.wav -af "volume=${G}dB,alimiter=limit=0.708:level=false:attack=2:release=60,aresample=192000,alimiter=limit=0.75:level=false:attack=1,aresample=48000" -ar 48000 out/final_audio.wav
ffmpeg -y -v error -framerate 24 -i frames/f%04d.jpg -i out/final_audio.wav -map 0:v -map 1:a -c:v libx264 -preset fast -crf 22 -pix_fmt yuv420p -color_range tv -vf "scale=in_range=full:out_range=tv" -c:a aac -b:a 192k -shortest -metadata title="What If You Got 1% Stronger Every Day for 1000 Days?" -movflags +faststart "$O"
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate -of compact "$O"
ffmpeg -hide_banner -i "$O" -vf "freezedetect=n=0.0005:d=0.5,blackdetect=d=0.1" -af ebur128=peak=true -f null - 2>&1 | grep -E "freeze_(start|dur)|black_start|^\s+(I|Peak):" | tail -8
