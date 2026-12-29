# driving test with moving street traffic: "part dir [start metre]" up to 3
cd /tmp/w/v55; P=$((8900+RANDOM%200)); python3 -m http.server $P >/dev/null 2>&1 & SP=$!; sleep 1; J=(); i=0
for a in "$@"; do i=$((i+1)); timeout 115 node /tmp/w/drv5.js $P $a >/tmp/w/d5_$i 2>&1 & J+=($!); done; wait ${J[@]}; kill $SP; for((j=1;j<=i;j++)); do echo "== ${!j}"; cut -c1-400 /tmp/w/d5_$j; done
