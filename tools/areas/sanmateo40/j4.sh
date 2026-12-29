# j4.sh [LIVE]: test copy = live ride + this line
cd /work/net; L=${1:-/tmp/w/v23}; python3 -c "
import json;json.dump([json.load(open(f'/tmp/w/net/part{k}.json')) for k in('R1','R2','R3','R4','R5')],open('loop_smt.json','w'),separators=(',',':'))"
(cd $L; tar cf - --exclude=./tools --exclude=./notes .) | tar xf - -C /work/ride; cp sanmateo.js /work/ride/
python3 join_smt.py $L /work/ride || exit 1; cd /work/ride; for f in *.js; do node --check $f || exit 1; done
