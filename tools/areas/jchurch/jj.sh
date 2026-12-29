# test ride = version 28 + L (/tmp/w/tt) + J
cd /work/net; cp /tmp/w/tt/*.js /tmp/w/tt/*.html /tmp/w/tt/loop.json /work/ride/; cp jch.js /work/ride/
python3 -c "import json;json.dump([json.load(open('/tmp/w/net/partX2.json'))],open('/work/net/loop_jch.json','w'),separators=(',',':'))"
python3 join_jch.py /tmp/w/tt /work/ride || exit 1; cd /work/ride; for f in *.js; do node --check $f || exit 1; done
