cd /work/ride; python3 -m http.server 8600 >/dev/null 2>&1 & SP=$!; sleep 1; cd /work
(timeout 118 node /tmp/w/drv2.js 8600 $1 1 >/tmp/w/t1 2>&1)& A=$!; (timeout 118 node /tmp/w/drv2.js 8600 $1 -1 >/tmp/w/t2 2>&1)& B=$!; (timeout 110 node stops.js $(($1-1)) 8600 >/tmp/w/t3 2>&1; timeout 100 node memt.js $(($1-1)) 8600 >/tmp/w/t4 2>&1)& C=$!
wait $A $B $C; kill $SP; for i in 1 2 3 4; do cut -c1-400 /tmp/w/t$i; done
