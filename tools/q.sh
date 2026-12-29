cd /work/ride; P=$1; export PART=$P PORT=$((8300+P)); python3 -m http.server $PORT >/dev/null 2>&1 & S=$!; sleep 1; timeout 110 node ../qa3.js $2 2>&1 | grep -v 'ERR_FAILED\|GL Driver' ; kill $S
