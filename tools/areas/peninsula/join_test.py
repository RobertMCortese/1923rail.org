"""Puts the Peninsula parts into the test copy of the ride: loop.json, parts.js, index.html, trains.js, plan.js."""
import json,re
R='/work/ride/';M='/work/project/ride/'
m=json.load(open(M+'loop.json'));i=[p.get('key') for p in m['parts']].index('M1');m['parts'][i+1:i+1]=json.load(open(R+'loop_penin.json'));json.dump(m,open(R+'loop.json','w'),separators=(',',':'))
s=open(M+'parts.js').read()
new=open('/work/net/parts_penin.js').read()
a=s.index(" inland({key:'W1'");s=s[:a]+new+s[a:]
s=s.replace("{id:'penin',name:'San Jose to Santa Clara',by:'Southern Pacific',a:16,b:16,","{id:'penin',name:'San Jose to San Francisco',by:'Southern Pacific',a:16,b:21,").replace("a:17,b:17,stop:34,at:6e5","a:22,b:22,stop:34,at:6e5");open(R+'parts.js','w').write(s)
h=open(M+'index.html').read().replace('<script src="sanjose.js"></script>','<script src="sanjose.js"></script><script src="peninsula.js"></script>');open(R+'index.html','w').write(h)
T=open('/work/project/bayarea/peninsula/trains_penin.txt').read().split('\n',1);t=open(M+'trains.js').read();t=re.sub(r"penin:'[^']*',[^\n]*",T[0],t)
t='\n'.join(l for l in t.split('\n') if '|penin|' not in l or re.search(r'\|College Park 8:15ps|:.*Newark',l) and 0);t=t.replace('const T=`\n','const T=`\n'+T[1].strip()+'\n');open(R+'trains.js','w').write(t)
