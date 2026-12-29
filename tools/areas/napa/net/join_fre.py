"""Adds the Fremont lines to the live ride's files in a test copy. usage: join_fre.py LIVE_FOLDER TEST_FOLDER (the live folder is only read)."""
import json,re,sys,shutil,os
M,R=[a.rstrip('/')+'/' for a in sys.argv[1:3]];H=os.path.dirname(os.path.abspath(__file__))+'/'
rd=lambda f:open(f).read()
def put(s,a,b,n=1):
    assert s.count(a)>=1,('not found',a[:60]);return s.replace(a,b,n)
m=json.load(open(M+'loop.json'));P=json.load(open(R+'loop_fremont.json'));m['parts']=[p for p in m['parts'] if p.get('key') not in('F1','F2','N1')]+P;json.dump(m,open(R+'loop.json','w'),separators=(',',':'))
s=rd(M+'parts.js');i=s.index(" inland({key:'W1'");j=s.index('\n',i);l=s[i:j];k=l.index('})')+2;s=s[:i]+l[:k]+',\n'+rd(H+'parts_fremont.js').rstrip()+l[k:]+s[j:]
s=put(s,"at:6e5,hide:1}];","at:6e5,hide:1},\n {id:'bay',name:'Santa Clara to Alvarado',by:'Southern Pacific',a:23,b:24,stop:34,at:7e5},{id:'niles',name:'Newark to Niles',by:'Southern Pacific',a:25,b:25,stop:34,at:8e5}];");open(R+'parts.js','w').write(s)
open(R+'index.html','w').write(put(rd(M+'index.html'),'<script src="hotels.js"></script>','<script src="hotels.js"></script><script src="fremont.js"></script>'))
T=rd(H+'trains_fremont.txt').strip().split('\n');t=rd(M+'trains.js');t,n=re.subn(r"(\n[^\n]*penin:'[^']*',[^\n]*)",lambda q:q[1]+'\n    '+T[0]+'\n    '+T[1],t,count=1);assert n;open(R+'trains.js','w').write(put(t,'const T=`\n','const T=`\n'+'\n'.join(T[2:])+'\n'))
p=put(rd(M+'plan.js'),'penin:1}','penin:1,bay:1,niles:1}')
# the bay line's own track starts at Santa Clara: its trains run over the main line from San Jose; and 504 waited for 503 at Newark
p=put(p,"?'wye':t.line,","?'wye':t.line==='bay'&&(/^(San Jose|College Park)$/.test(p.at)||/^(San Jose|College Park)$/.test(o.at))?'penin':t.line,")
p=put(p,"(l.via&&!same?CHANGE:0)","(l.via&&!same&&!(l.via.t.no==='503'&&h.t.no==='504')?CHANGE:0)");p=put(p,"h.line==='penin'||h.line==='wye'?","h.line==='penin'||h.line==='wye'||h.line==='bay'?");open(R+'plan.js','w').write(p)
open(R+'marks.js','w').write(put(rd(M+'marks.js'),'const MARKS=[\n','const MARKS=[\n'+rd(H+'marks_fremont.txt').strip()+'\n'))
