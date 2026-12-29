PORT=$1; PART=$2; OUT=$3; shift 3; mkdir -p $OUT; cd /work/ride; python3 -m http.server $PORT >/dev/null 2>&1 & SP=$!; sleep 1
cd /work; PORT=$PORT PART=$PART OUT=$OUT timeout 170 node shot.js "$@" 2>&1 | grep -v 'ERR_FAILED\|Defines\|#define\|Uniforms\|Attributes\|fallback' | head -40 | cut -c1-500; kill $SP
