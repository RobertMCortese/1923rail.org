cd /work/ride; rm -f /tmp/w/r_*.png; (timeout 75 python3 -m http.server 8124 >/dev/null 2>&1 & echo $! >/tmp/w/srv); sleep 1
timeout 70 node ../shot.js "$@" 2>&1 | grep -v 'ERR_FAILED\|Defines\|#define\|Uniforms\|Attributes\|fallback' | head -40 | cut -c1-400; kill $(cat /tmp/w/srv)
n=(); for a in "$@"; do k=${a%%:*}; [ -f /tmp/w/r_$k.png ] && n+=($k); done; [ ${#n[@]} -gt 0 ] && python3 /tmp/w/sheet.py /tmp/w/s0.png ${n[@]}
