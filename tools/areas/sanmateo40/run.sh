cd /work/ride; python3 -m http.server 8620 >/dev/null 2>&1 & S=$!; sleep 1; cd /work
P=(); i=0; for a in "$@"; do i=$((i+1)); timeout 115 node $a > /tmp/w/q/o$i 2>&1 & P+=($!); done; wait ${P[@]}; kill $S; for((j=1;j<=i;j++)); do cut -c1-1600 /tmp/w/q/o$j; echo; done
