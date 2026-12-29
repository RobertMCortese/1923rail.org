"""After a join moved the landscapes: puts each landscape's street signs back on its number. python3 resign.py OLD_RIDE NEW_RIDE"""
import json,sys
a,b=[json.load(open(r+'/loop.json'))['parts'] for r in sys.argv[1:3]];G=json.load(open(sys.argv[1]+'/signs.json'));at={(p.get('key'),p['base']):i for i,p in enumerate(b)};o={};first={}
for k,v in G.items():
    if not k.isdigit():o[k]=v;continue
    p=a[int(k)];o[str(at[(p.get('key'),p['base'])])]=v;first[p.get('key')]=v
n=0
for i,p in enumerate(b):
    if p.get('as') and str(i) not in o and p['key'] in first:o[str(i)]=first[p['key']];n+=1
json.dump(o,open(sys.argv[2]+'/signs.json','w'),separators=(',',':'));print(len(G),len(o),'copied to repeats',n)
