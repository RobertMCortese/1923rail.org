# test ride with the Key System trains: base = live version 44 -> r44
D=/tmp/w/r44;S=/work/project/ride;H=/tmp/w/kyw/out
if [ ! -e $D/.base ]; then mkdir -p $D; for f in $S/*; do n=$(basename $f); case $n in notes|tools|next|work_trolley) ;; *) ln -sfn $f $D/$n;; esac; done; touch $D/.base; fi
for f in /tmp/w/b44/*; do rm -f $D/$(basename $f); cp $f $D/; done
cd /tmp/w/kyw; python3 build.py && python3 fix_ky.py && python3 mkparts_ky.py || exit 1
for k in KY1 KY2 KY3 KY4 KY5 KY6 KY7 KY8 KY9; do [ -e $H/line$k.json ] || continue; for f in height plants far; do cp /work/ride/$f$k.png $D/; done; cp $H/line$k.json /work/ride/town$k.json $D/; done; rm -f $D/rb.js; cp $H/rb.js $D/
python3 $H/join_ky.py /tmp/w/b44 $D || exit 1; node $S/tools/net/check_order.js $D; for f in $D/*.js; do node --check $f || exit 1; done; echo ok
python3 $S/tools/net/resign.py /tmp/w/b44 $D
