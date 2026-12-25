#!/bin/bash
set -e; O="out/Half_Every_Day_Shorts.mp4"
ffmpeg -y -v error -framerate 24 -i frames_v/f%04d.jpg -i out/final_audio.wav -map 0:v -map 1:a -vf "ass=work/captions.ass:fontsdir=web,scale=in_range=full:out_range=tv" -c:v libx264 -preset fast -crf 22 -pix_fmt yuv420p -color_range tv -c:a aac -b:a 192k -shortest -metadata title="What If You Shrank by Half Every Day?" -movflags +faststart "$O"
ffprobe -v error -show_entries format=duration,size:stream=width,height,r_frame_rate -of compact "$O"
