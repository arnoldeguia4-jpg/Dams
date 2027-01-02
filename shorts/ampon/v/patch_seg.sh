#!/bin/bash
# bash patch_seg.sh: splice re-rendered frames (work/patch/fNNNN.jpg) into the finished 600-frame segments in work/seg.
# Each touched segment is decoded, the new frames (watermark added) replace the old ones, and it is re-encoded. Old seg kept as .bak until OK.
set -e; cd "$(dirname "$0")"; CH=${CH:-1500}; TMP=work/ptmp
for seg in work/seg/s*.mp4; do
  s=$((10#$(basename "$seg" .mp4 | tr -d s))); e=$((s+CH-1))
  hits=$(ls work/patch | awk -v s=$s -v e=$e '{f=substr($0,2,length($0)-5)+0; if(f>=s&&f<=e)c++} END{print c+0}')
  [ "$hits" -eq 0 ] && continue
  mkdir -p "$TMP"; find "$TMP" -maxdepth 1 -name 'f*.jpg' -delete
  ffmpeg -y -v error -i "$seg" -q:v 1 -start_number $s "$TMP/f%05d.jpg"
  n=$(ls "$TMP" | wc -l)
  for p in work/patch/f*.jpg; do f=$((10#$(basename "$p" .jpg | tr -d f))); [ $f -ge $s ] && [ $f -le $e ] || continue
    ffmpeg -y -v error -i "$p" -i out/watermark.png -filter_complex "[0:v][1:v]overlay=0:0" -q:v 1 "$TMP/f$(printf %05d $f).jpg"; done
  ffmpeg -y -v error -framerate 30 -start_number $s -i "$TMP/f%05d.jpg" -frames:v $n -c:v libx264 -preset slow -crf ${CRF:-17} -pix_fmt yuv420p "$seg.new.mp4"
  got=$(ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 "$seg.new.mp4")
  [ "$got" -ne "$n" ] && { echo "seg $s: $got of $n"; exit 1; }
  mv "$seg.new.mp4" "$seg"; echo "patched $seg ($hits frames)"
done
find "$TMP" -maxdepth 1 -name 'f*.jpg' -delete; echo PATCHDONE
