#!/bin/bash
# bash chunks.sh TOTAL [CHUNK]: render in chunks with 3 workers, encode each chunk to work/seg, delete its JPGs (low disk).
cd "$(dirname "$0")"; TOTAL=$1; CH=${2:-1500}; mkdir -p work/seg frames logs out
# faint "This video is owned by Dams Studio" on the right edge, baked into every segment (standing order 2026-12-17); WATERMARK=0 skips
if [ "${WATERMARK:-1}" = "1" ]; then python3 watermark.py out/watermark.png >/dev/null; WM=(-i out/watermark.png -filter_complex "[0:v][1:v]overlay=0:0"); else WM=(); fi
for ((s=0; s<TOTAL; s+=CH)); do
  e=$((s+CH-1)); [ $e -ge $TOTAL ] && e=$((TOTAL-1)); seg=work/seg/s$(printf %05d $s).mp4
  [ -f "$seg" ] && continue
  n=$((e-s+1)); p=$(( (n+2)/3 ))
  for k in 0 1 2; do a=$((s+k*p)); b=$((a+p-1)); [ $b -gt $e ] && b=$e; [ $a -le $e ] && RESUME=1 node render.mjs frames "$a-$b" > logs/r$k.log 2>&1 & done; wait
  have=$(ls frames | awk -v s=$s -v e=$e '{f=substr($0,2,length($0)-5)+0; if(f>=s&&f<=e)c++} END{print c+0}')
  [ "$have" -ne "$n" ] && { echo "chunk $s: only $have of $n frames"; exit 1; }
  ffmpeg -y -v error -framerate 30 -start_number $s -i frames/f%04d.jpg "${WM[@]}" -frames:v $n -c:v libx264 -preset slow -crf ${CRF:-17} -pix_fmt yuv420p "$seg.tmp.mp4" && mv "$seg.tmp.mp4" "$seg"
  got=$(ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 "$seg")
  [ "$got" -ne "$n" ] && { echo "seg $s has $got of $n"; exit 1; }
  for ((f=s; f<=e; f++)); do rm -f frames/f$(printf %04d $f).jpg; done
  echo "chunk $s-$e ok $(date +%H:%M)"
done
echo ALLDONE
