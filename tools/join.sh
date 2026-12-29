cd /work/ride; export PORT=$1; shift; python3 -m http.server $PORT >/dev/null 2>&1 & S=$!; sleep 1; timeout 115 node ../join.js "$@" 2>&1 | cut -c1-300; kill $S
