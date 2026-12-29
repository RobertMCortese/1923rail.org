. /work/net/ml/env.sh; cd /work/net
for f in loop.json parts.js index.html plan.js map.js pace.js trains.js;do cp /work/ride_pre37/$f /work/ride/$f;done
for k in ${@:-};do python3 lp_prep.py $k > /tmp/w/net/mil/p$k.log 2>&1 & done; wait
for k in KA KB KC;do case " $* " in *" $k "*) cp /work/ride/line$k.json /work/ride_pre37/;; *) cp /work/ride_pre37/line$k.json /work/ride/;;esac;done
python3 mil_add.py /work/ride | tail -2
