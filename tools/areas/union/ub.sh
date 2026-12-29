# test ride = version 28 + L + J (/tmp/w/jt) + E. "base" reruns the ground and streets
cd /work/net; [ "$1" = base ] && { python3 uni_base.py | tail -2; (LINE=uni python3 kin_prep.py E1 >/tmp/w/e1.log 2>&1 & LINE=uni python3 kin_prep.py E2 >/tmp/w/e2.log 2>&1 & wait); tail -n1 /tmp/w/e1.log /tmp/w/e2.log; }
python3 -c "open('uni.js','w').write(open('uni.head.js').read().replace('@GRID@',open('/tmp/w/net/uni/grid.txt').read())+open('uni.body.js').read())"
cp /tmp/w/jt/*.js /tmp/w/jt/*.html /tmp/w/jt/loop.json /tmp/w/jt/signs.json /tmp/w/jt/calls.json /work/ride/; cp uni.js /work/ride/
python3 -c "import json;json.dump([json.load(open('/tmp/w/net/part%s.json'%k)) for k in('E1','E2')],open('/work/net/loop_uni.json','w'),separators=(',',':'))"
python3 join_uni.py /tmp/w/jt /work/ride || exit 1; cd /work/ride; for f in *.js; do node --check $f || exit 1; done
