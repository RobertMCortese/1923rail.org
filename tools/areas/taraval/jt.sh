# test ride = live copy with K (/tmp/w/chk) + the L line
cd /work/net; cp tar.js /work/ride/; cp /tmp/w/b28/*.js /tmp/w/b28/*.html /tmp/w/b28/loop.json /work/ride/ ; cp tar.js /work/ride/
python3 -c "import json;json.dump([json.load(open('/tmp/w/net/partX1.json'))],open('/work/net/loop_tar.json','w'),separators=(',',':'))"
python3 join_tar.py /tmp/w/b28 /work/ride || exit 1; cd /work/ride; for f in *.js; do node --check $f || exit 1; done
