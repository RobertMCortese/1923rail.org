# g.sh PART "name:expr"... : frames for one part on its own port, into /tmp/w/p$PART/
P=$1; shift; cd /work/ride; O=/tmp/w/p$P/; mkdir -p $O; rm -f $O/r_*.png
export PART=$P PORT=$((8200+P)) OUT=$O
python3 -m http.server $PORT >/dev/null 2>&1 & S=$!; sleep 1
timeout 105 node ../shot.js "$@" 2>&1 | grep -v 'ERR_FAILED\|Defines\|#define\|Uniforms\|Attributes\|fallback' | head -40 | cut -c1-600; kill $S
