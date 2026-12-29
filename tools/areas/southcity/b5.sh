# b4.sh PART "name:js" ... -- PART "name:js" ... : up to 3 parts in parallel; pictures in /tmp/w/r<part>/
i=0; A=(); run(){ local p=$1; shift; mkdir -p /tmp/w/r$p; rm -f /tmp/w/r$p/*.png; timeout 112 bash /tmp/w/go.sh $((8600+i*10)) $p /tmp/w/r$p "$@" > /tmp/w/r$p.log 2>&1 & }
for a in "$@" --; do if [ "$a" = -- ]; then i=$((i+1)); run "${A[@]}"; A=(); else A+=("$a"); fi; done; wait; for p in /tmp/w/r??.log; do [ -s $p ] && { echo == $p; cut -c1-400 $p; }; done
