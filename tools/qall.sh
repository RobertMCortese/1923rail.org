# audit several landscapes three at a time
cd /work; for p in "$@";do bash q.sh $p $RIDE > /tmp/w/q$p.txt & while [ $(jobs -r | wc -l) -ge 3 ];do sleep .5;done;done;wait
for p in "$@";do grep -v "warning BJS" /tmp/w/q$p.txt | cut -c1-900;done
