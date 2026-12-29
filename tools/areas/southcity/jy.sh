cd /work/net; L=/work/project/ride; cp /tmp/w/net/ssf/marks.json .; python3 -c "
import json;json.dump([json.load(open('/tmp/w/net/partY1.json'))],open('loop_ssf.json','w'),separators=(',',':'))"
(cd $L; tar cf - --exclude=./tools --exclude=./notes .) | tar xf - -C /work/ride; cp southcity.js /work/ride/
python3 join_ssf.py $L /work/ride || exit 1; cd /work/ride; for f in *.js; do node --check $f || exit 1; done
