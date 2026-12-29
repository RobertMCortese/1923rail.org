#!/bin/bash
# mkpub.sh OLDPUB NEWPUB : copies the ride's plain sources into a new packed folder (window.PACKED kept from the old one), then site/ and the sliced Claude page copy, then lists what changed
set -e; cd /work; rm -rf /work/$2.tmp; [ -d $2 ] || cp -r $1 $2; cd ride53
for f in *.js; do cmp -s $f ../$2/$f || cp $f ../$2/$f; done
python3 - "$1" "$2" <<'P'
import re,sys
o=open(f'/work/{sys.argv[1]}/index.html').read();s=open('/work/ride53/index.html').read()
m=re.search(r'<script>window\.PACKED=.*?</script>',o,re.S).group(0);assert s.count('<script src="sjlots.js">')==1 and 'PACKED=' not in s
open(f'/work/{sys.argv[2]}/index.html','w').write(s.replace('<script src="sjlots.js">',m+'<script src="sjlots.js">'))
P
cd ../net; python3 tosite.py /work/$2 /work/1923rail/site | tail -1 | cut -c1-150
[ -d /work/$2c ] || cp -r /work/$2 /work/$2c; cp /work/$2/*.js /work/$2/index.html /work/$2c/; node slices.js /work/$2c | tail -1; python3 changed.py /work/$1c /work/$2c /tmp/w/chg.json | tail -3 | cut -c1-300
