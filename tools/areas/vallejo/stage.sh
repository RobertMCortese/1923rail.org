# fresh joined copy of the ride with the new line in /tmp/w/v55 (served locally only)
rm -rf /tmp/w/v55; mkdir -p /tmp/w/v55; cp -rl /work/vride/. /tmp/w/v55/; cd /tmp/w/v55
for f in loop.json parts.js index.html plan.js map.js crops.js pace.js trains.js; do cp --remove-destination /work/vride/$f $f; done
for k in P6 P7 P8 P9 P0; do cp /work/vj/ride/{height,plants,far}$k.png /work/vj/ride/{line,town}$k.json .; done
cp /work/vj/ride/loop_vj.json . ; cp /work/vj/eastshore.js .; python3 /work/vj/vj_add.py .
python3 /work/vj/vj_flat.py /work/vj/ride/heightP0.png /work/vj/ride/lineP0.json /tmp/w/hP0.png && cp --remove-destination /tmp/w/hP0.png /tmp/w/v55/heightP0.png
