#!/bin/bash
# newland.sh PACKED NEWPUB : adds the packs of new landscapes (pack.py with ONLY=...) and the data files every landscape shares to NEWPUB, before mkpub.sh
set -e; cd /work; cp $1/pack/*.json $2/pack/ ; for f in loop.json signs.json town.json; do cp ride53/$f $2/$f; done
python3 - $1 $2 <<'P'
import re,sys,json
a,b=[open(f'/work/{k}/index.html').read() for k in sys.argv[1:3]];R=re.compile(r'window\.PACKED=(\{.*?\})')
A,B=[json.loads(R.search(q).group(1)) for q in(a,b)];new=json.load(open('/dev/stdin')) if 0 else None
import os
k=[f for f in A if os.path.exists(f"/work/{sys.argv[1]}/pack/{f[4:-5] or '1'}.json")]
B.update({f:A[f] for f in k});B=dict(sorted(B.items()));open(f'/work/{sys.argv[2]}/index.html','w').write(R.sub(lambda m:'window.PACKED='+json.dumps(B,separators=(',',':')),b,1));print('added',len(k),'of',len(B))
P
