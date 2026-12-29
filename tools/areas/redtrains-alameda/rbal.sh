# test ride with both red lines: base b38 -> r38
bash /tmp/w/rb38.sh || exit 1
D=/tmp/w/r38;H=/tmp/w/rb/out;mkdir -p /tmp/w/b38r; cp $D/*.js $D/index.html $D/loop.json $D/signs.json /tmp/w/b38r/
for k in RB4 RB5 RB6 RB7; do for f in height plants far; do cp /work/ride/$f$k.png $D/; done; cp $H/line$k.json /work/ride/town$k.json $D/; done
python3 $H/join_al.py /tmp/w/b38r $D || exit 1; node /work/project/bayarea/order31/check_order.js $D; for f in $D/*.js; do node --check $f || exit 1; done; echo ok
python3 /work/project/ride/tools/net/resign.py /tmp/w/b38r $D
