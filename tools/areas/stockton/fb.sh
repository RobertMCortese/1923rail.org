# test ride = version 30 + J + E (/tmp/w/et) + F. "base" reruns the ground
cd /work/net; [ "$1" = base ] && { python3 fst_base.py | tail -2; (LINE=fst python3 kin_prep.py Y2 >/tmp/w/y2.log 2>&1 & LINE=fst python3 kin_prep.py Y3 >/tmp/w/y3.log 2>&1 & wait); tail -qn1 /tmp/w/y2.log /tmp/w/y3.log; }
cp /tmp/w/et/*.js /tmp/w/et/*.html /tmp/w/et/loop.json /tmp/w/et/signs.json /tmp/w/et/calls.json /work/ride/; cp fst.js /work/ride/
python3 -c "import json;json.dump([json.load(open('/tmp/w/net/part%s.json'%k)) for k in('Y2','Y3')],open('/work/net/loop_fst.json','w'),separators=(',',':'))"
python3 join_fst.py /tmp/w/et /work/ride || exit 1; cd /work/ride; for f in *.js; do node --check $f || exit 1; done
