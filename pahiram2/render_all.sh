#!/bin/bash
# 4 parallel workers, interleaved blocks of 250 frames; safe to re-run (RESUME)
cd "$(dirname "$0")"; export RW=${RW:-720} RESUME=1; N=16022
for w in 0 1 2 3; do s=""; for ((a=w*250;a<=N;a+=1000)); do b=$((a+249)); [ $b -gt $N ] && b=$N; s+="$a-$b,"; done; node render.mjs frames "${s%,}" > work/r$w.log 2>&1 & done; wait
echo "frames: $(ls frames | wc -l)"
