cd /work/net; [ "$1" = base ] && { python3 jch_base.py | tail -1; LINE=jch python3 kin_prep.py X2 | grep trestle; }
python3 -c "open('jch.js','w').write(open('jch.head.js').read().replace('@GRID@',open('/tmp/w/net/jch/grid.txt').read())+open('jch.body.js').read())"
bash /tmp/w/jj.sh
