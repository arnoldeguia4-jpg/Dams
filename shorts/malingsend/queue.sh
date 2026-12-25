#!/bin/bash
# Run the Ep 2 and Ep 3 renders one after another, once the Ep 1 render has stopped.
cd /home/user/Dams/shorts/malingsend
while pgrep -f "chunks.sh 6038" >/dev/null; do sleep 60; done
echo "ep1 stopped $(date -u +%H:%M)" >> queue.log
for e in "ep2 4812" "ep3 5141"; do set -- $e
  ( cd $1 && rm -rf frames work/seg && CRF=20 bash chunks.sh $2 600 > logs/chunks.log 2>&1 )
  echo "$1 done $(date -u +%H:%M) $(tail -1 $1/logs/chunks.log)" >> queue.log
done
