# par.sh SCRIPT TIMEOUT PART... : one browser per landscape, 3 at once, on the local copy v55
S=$1; T=$2; shift 2; cd /tmp/w/v55; python3 -m http.server 8902 >/dev/null 2>&1 & SP=$!; sleep 1; cd /tmp/w/q55
for k in "$@"; do while [ $(jobs -rp | wc -l) -ge 4 ]; do sleep .5; done; if [ $S = thru2 ]; then timeout $T node ../thru2.js 8902 th$k $k > e$k 2>&1 & else timeout $T node ../$S.js 8902 $k > $S$k 2>&1 & fi; done; J=$(jobs -rp | grep -v "^$SP$"); wait $J; kill $SP
