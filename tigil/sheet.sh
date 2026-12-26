#!/bin/bash
# sheet.sh <dir> "<frames>" <cols> : render stills in 4 shards and tile them
rm -rf stills/$1; for i in 0 1 2 3; do SHARD=$i/4 node render.mjs stills/$1 "$2" ${4:-0.4} & done; wait
ffmpeg -v error -y -pattern_type glob -i "stills/$1/*.jpg" -vf "scale=640:-1,tile=$3" -frames:v 1 -q:v 3 stills/$1.jpg
