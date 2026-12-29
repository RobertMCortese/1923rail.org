# all landscapes of the San Jose city lines, four at a time
cd /work/net; export MODERN=sj
run(){ LINE=$1 python3 lp_prep.py $2 > /tmp/w/net/$1/prep_$2.txt 2>&1; tail -1 /tmp/w/net/$1/prep_$2.txt | cut -c1-330; }
export -f run
printf '%s\n' "scl J1" "scl J2" "dlm J6" "nag JA" "wil J8" "cot J7" "glen JB" "lin J4" "ten J3" "sev J9" "han J5" | xargs -P4 -L1 bash -c 'run $0 $1'
