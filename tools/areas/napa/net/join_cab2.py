"""Adds the Hyde Street and the Powell and Mason cable lines to the ride. usage: join_cab2.py LIVE_FOLDER TEST_FOLDER (the live folder is only read; it must
already hold the California Street line). In TEST_FOLDER: cable.js and city.js of this folder, and lineK2, townK2, heightK2, plantsK2, farK2 and the same for K3."""
import json,sys,os,re
M,R=[a.rstrip('/')+'/' for a in sys.argv[1:3]];H=os.path.dirname(os.path.abspath(__file__))+'/'
rd=lambda f:open(f).read()
def put(f,*ab):
    s=rd(M+f)
    for a,b in ab:
        assert s.count(a)==1,(f,s.count(a),a[:70]);s=s.replace(a,b)
    open(R+f,'w').write(s)
m=json.load(open(M+'loop.json'));assert not any(p.get('key') in('K2','K3') for p in m['parts']);n=len(m['parts']);P=json.load(open(H+'loop_cable2.json'));m['parts']+=P;json.dump(m,open(R+'loop.json','w'),separators=(',',':'));print('landscapes',n,n+1)
s=rd(M+'parts.js');k=s.index('const LINES=[');i=s.rindex('}))}',0,k);assert s[i+4:k].strip()==''
s=s[:i]+"}),\n // San Francisco's Hyde Street line, metres from 1100000, and the Powell and Mason line, from 1110000 (cable.js, city.js)\n inland({key:'K2',electric:1,cable:'hyde',sea:.1,wet:0,streets:[[0,3395]],double:[0,3395],crops:{hay:1},beast:[]}),\n inland({key:'K3',electric:1,cable:'powell',sea:.1,wet:0,streets:[[0,2575]],double:[0,2575],crops:{hay:1},beast:[]}))}"+s[i+4:]
i=s.index('}];',s.index('const LINES=['));every='hours:Array.from({length:108},(_,i)=>6+i/6)'
s=s[:i]+"},\n {id:'hyde',name:'Hyde Street cable car',by:'California Street Cable Railroad',a:%d,b:%d,electric:1,cable:1,stop:4.61,at:11e5,dest:\"O'FARRELL, JONES & HYDE\",%s},\n {id:'powell',name:'Powell and Mason cable car',by:'Market Street Railway',a:%d,b:%d,electric:1,cable:'powell',stop:4.21,at:111e4,dest:'POWELL & MASON STS.',%s"%(n,n,every,n+1,n+1,every)+s[i:]
open(R+'parts.js','w').write(s)
put('index.html',('<script src="cable.js"></script>','<script src="cable.js"></script><script src="ships.js"></script><script src="city.js"></script>'))
s=rd(M+'pace.js');i=s.index(']]};');s=s[:i]+"],[1100000,9.5],[1110000,9.5"+s[i:];open(R+'pace.js','w').write(s)
s=rd(M+'plan.js');a='california:1';assert s.count(a)==1;s=s.replace(a,a+',hyde:1,powell:1');a="t.line==='california'?";assert s.count(a)==1;s=s.replace(a,"/^(california|hyde|powell)$/.test(t.line)?")
a="['San Francisco','Market Street and California',29,1.3]";assert s.count(a)==1
s=s.replace(a,a+",['San Francisco','Powell and Market',20,.9],['Market Street and California','Powell and Market',19,.9],[\"Market and O'Farrell\",'Powell and Market',5,.25],[\"O'Farrell and Powell\",'Powell and Geary',2,.1],['Hyde Street','Hyde and California',2,.05],['Powell Street','Powell and California',2,.05]");open(R+'plan.js','w').write(s)
s=rd(M+'hotels.js');a="'Powell Street':'Fairmont Hotel'";assert s.count(a)==1;s=s.replace(a,a+",'Powell and California':'Fairmont Hotel','Powell and Geary':'St. Francis Hotel'");open(R+'hotels.js','w').write(s)
s=rd(M+'marks.js');a='const MARKS=[\n';assert s.count(a)==1;open(R+'marks.js','w').write(s.replace(a,a+rd(H+'marks_cable2.txt').strip()+'\n'))
# the map: the northern survey sheet for every line round the bay, San Francisco's among them
s=rd(M+'map.js');a=">=7e5?'pen':'im'"
b='g>=7e5&&g<1e6'
if b in s: s=s.replace(b,b+'||g>=11e5')
elif a not in s:
    q=re.findall(r'\S*9{5,6}\S*|\S*1e6\S*',s);print('map.js needs a look:',[x[-160:] for x in q][:3])
open(R+'map.js','w').write(s)
