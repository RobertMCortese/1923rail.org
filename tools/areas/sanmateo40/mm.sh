cd /work/ride; python3 -m http.server 8611 >/dev/null 2>&1 & S=$!; sleep 1; cd /work; P=(); for k in "$@"; do timeout 90 node memt.js $k 8611 & P+=($!); done; wait ${P[@]}; kill $S
