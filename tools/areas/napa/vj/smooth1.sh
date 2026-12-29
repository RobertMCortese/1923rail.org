. /work/vj/env.sh; mkdir -p log; for k in $@; do python3 vj_prep.py $k > log/$k.log 2>&1 & done; wait; tail -n 3 log/*.log | cut -c1-900
