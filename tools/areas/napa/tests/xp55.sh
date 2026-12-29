# xp.sh PORT PART OUT.jpg "name:js"... (own folder per port)
P=$1; K=$2; O=$3; D=/tmp/w/s$P; shift 3; mkdir -p $D; timeout 114 bash /tmp/w/go55.sh $P $K $D "$@" | grep -v "^  *at " | cut -c1-300; F=(); for a in "$@"; do n=${a%%:*}; [ -f $D/r_$n.png ] && F+=($D/r_$n.png); done; python3 /tmp/w/sheet.py $O 3 "${F[@]}"
