"""Adds San Francisco's E Union streetcar (landscapes E1, E2) to the ride. usage: join_uni.py LIVE_FOLDER TEST_FOLDER. The live folder is only read; it must already hold the L Taraval and J Church lines (tar.js, jch.js).
In TEST_FOLDER: uni.js of this folder, and line, town, height, plants and far of E1 and E2."""
import json,sys,os,re
M,R=[a.rstrip('/')+'/' for a in sys.argv[1:3]];H=os.path.dirname(os.path.abspath(__file__))+'/'
rd=lambda f:open(f).read()
W_=set()
def put(f,*ab):
    s=rd((R if f in W_ else M)+f);W_.add(f)
    for a,b in ab:
        assert s.count(a)==1,(f,s.count(a),a[:90]);s=s.replace(a,b)
    open(R+f,'w').write(s)
m=json.load(open(M+'loop.json'));B=[p['base'] for p in m['parts']];assert any(p.get('key')=='X2' for p in m['parts']),'add the J line first';assert not any(p.get('key')=='E1' for p in m['parts']);P=json.load(open(H+'loop_uni.json'));AT=196e4
n=sum(b<AT for b in B);assert all(b<AT for b in B[:n])   # landscapes stand in the order of their metres
nx=m['parts'][n]['key'] if n<len(B) else None;m['parts'][n:n]=P;json.dump(m,open(R+'loop.json','w'),separators=(',',':'));print('landscapes',n,n+1,'before',nx)
L1,L2=[int(p['len']) for p in P]
new=""" // the E line from the Ferry Building over Russian Hill to the Presidio, metres from 1960000 (uni.js)
 inland({key:'E1',ferry:1,electric:1,city:'muni',birney:'uni',sea:.1,wide:[[0,12],[318,6.9],[985,8.6],[1640,6.9]],wet:0,streets:[[0,%d]],double:[0,%d],crops:{hay:1},beast:[]}),
 inland({key:'E2',electric:1,city:'muni',birney:'uni',sea:.1,wide:[[0,6.9]],wet:0,streets:[[0,%d]],double:[0,%d],crops:{hay:1},beast:[]})"""%(L1,L1,L2,L2)
s=rd(M+'parts.js');MS=" // the Market Street Railway's lines in San Francisco, metres from 2000000"
if MS in s and nx=='A1':
    i=s.index(MS);s=s[:i]+new+",\n"+s[i:]
elif nx:
    i=s.index("\n inland({key:'%s'"%nx)
    while s[s.rindex('\n',0,i)+1:i].strip().startswith('//'):i=s.rindex('\n',0,i)
    s=s[:i+1]+new+",\n"+s[i+1:]
else:
    k=s.index('const LINES=[');i=s.rindex('}))}',0,k);s=s[:i]+"}),\n"+new+")}"+s[i+4:]
k=s.index('const LINES=[');e=k+re.search(r'[})]\];',s[k:]).end();t=s[k:e];t=re.sub(r"\ba:(\d+),b:(\d+)",lambda v:'a:%d,b:%d'%tuple(int(x)+(2 if int(x)>=n else 0) for x in v.groups()),t)
line="{id:'union',name:'E Union streetcar',by:'San Francisco Municipal Railway',a:%d,b:%d,electric:1,town:1,stop:4.27,at:1960000,dest:'E UNION',hours:Array.from({length:135},(_,i)=>6.03+i/7.5)}"%(n,n+1)
z=[v for v in re.finditer(r"\{id:'\w+'[^{}]*?at:(\d+(?:e\d+)?)\b",t) if float(v[1])>AT];q=t.find(' ...(k=>MSRLINES')
if q>0 and not z:t=t[:q]+' '+line+',\n'+t[q:]
else:t=t[:z[0].start()]+line+",\n "+t[z[0].start():] if z else t[:-2]+",\n "+line+"];"
open(R+'parts.js','w').write(s[:k]+t+s[e:])
put('index.html',('<script src="jch.js"></script>','<script src="jch.js"></script><script src="uni.js"></script>'))
s=rd(M+'pace.js');i=s.index(',...MSRPACE') if ',...MSRPACE' in s else s.index(']]};')+1
for v in re.finditer(r",\[(\d{7,}),",s):
    if int(v[1])>AT:i=v.start();break
PB=[335,980,1655,2590,2795,3225,3430,5185,5390];pc=',[1960000,13]'+''.join(',[%d,7],[%d,13]'%(1960000+b-24,1960000+b+20) for b in PB)
open(R+'pace.js','w').write(s[:i]+pc+s[i:])
put('cable.js',("w.part.city||w.part.muni?w.gripCar=new MuniCar(w)","w.part.city&&!w.part.birney||w.part.muni?w.gripCar=new MuniCar(w)"))   # a small car on a city street
put('ships.js',("keys:['P5','K1','K2','K3','Q1','Q2','V1'","keys:['P5','K1','K2','K3','Q1','Q2','V1','E1','E2'"))
s=rd(M+'plan.js')
for a,b in(('jchurch:1','jchurch:1,union:1'),('|jchurch|','|jchurch|union|'),("const WALK=[","const WALK=[['Ferry Building (K car)','Ferry Building (E car)',3,.12],['Hyde and Union','Union and Hyde (E car)',1,.03],['Mason and Union','Union and Mason (E car)',1,.03],")):assert s.count(a)==1,a;s=s.replace(a,b)
open(R+'plan.js','w').write(s)
s=rd(M+'marks.js');a='const MARKS=[\n';assert s.count(a)==1;open(R+'marks.js','w').write(s.replace(a,a+rd(H+'marks_uni.txt').strip()+'\n') if os.path.exists(H+'marks_uni.txt') else s)
