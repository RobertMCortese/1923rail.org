"""Puts the Fremont parts into the test copy of the ride, on top of the Peninsula parts: loop.json, parts.js, index.html, trains.js, plan.js."""
import json,re,subprocess
subprocess.run(['python3','/work/net/join_test.py'],check=True)
R='/work/ride/';m=json.load(open(R+'loop.json'));P=[json.load(open(f'/tmp/w/net/part{k}.json')) for k in('F1','F2','N1')];m['parts']=[p for p in m['parts'] if p.get('key') not in('F1','F2','N1')]+P;json.dump(m,open(R+'loop.json','w'),separators=(',',':'));json.dump(P,open(R+'loop_fremont.json','w'),separators=(',',':'))
s=open(R+'parts.js').read();new=open('/work/net/parts_fremont.js').read().rstrip()
s=re.sub(r"( inland\(\{key:'W1'.*?\}\))\)\}",lambda q:q[1]+',\n'+new+')}',s,count=1)
s=s.replace("at:6e5,hide:1}];","at:6e5,hide:1},\n {id:'bay',name:'Santa Clara to Alvarado',by:'Southern Pacific',a:23,b:24,stop:34,at:7e5},{id:'niles',name:'Newark to Niles',by:'Southern Pacific',a:25,b:25,stop:34,at:8e5}];");open(R+'parts.js','w').write(s)
h=open(R+'index.html').read().replace('<script src="peninsula.js"></script>','<script src="peninsula.js"></script><script src="fremont.js"></script>');open(R+'index.html','w').write(h)
T=open('/work/project/bayarea/fremont/trains_fremont.txt').read().strip().split('\n');t=open(R+'trains.js').read()
t=re.sub(r"(\n[^\n]*penin:'[^']*',[^\n]*)",lambda q:q[1]+'\n    '+T[0]+'\n    '+T[1],t,count=1);t=t.replace('const T=`\n','const T=`\n'+'\n'.join(T[2:])+'\n');open(R+'trains.js','w').write(t)
p=open(R+'plan.js').read().replace('penin:1}','penin:1,bay:1,niles:1}');open(R+'plan.js','w').write(p)
