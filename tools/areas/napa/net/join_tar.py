"""Adds San Francisco's L Taraval shuttle (landscape X1) to the ride. usage: join_tar.py LIVE_FOLDER TEST_FOLDER. The live folder is only read; it must already hold the K Ingleside line (kin.js).
In TEST_FOLDER: tar.js of this folder, and lineX1, townX1, heightX1, plantsX1, farX1."""
import json,sys,os,re
M,R=[a.rstrip('/')+'/' for a in sys.argv[1:3]];H=os.path.dirname(os.path.abspath(__file__))+'/'
rd=lambda f:open(f).read()
W_=set()
def put(f,*ab):
    s=rd((R if f in W_ else M)+f);W_.add(f)
    for a,b in ab:
        assert s.count(a)==1,(f,s.count(a),a[:90]);s=s.replace(a,b)
    open(R+f,'w').write(s)
m=json.load(open(M+'loop.json'));B=[p['base'] for p in m['parts']];assert any(p.get('key')=='V3' for p in m['parts']),'add the K line first';assert not any(p.get('key')=='X1' for p in m['parts']);P=json.load(open(H+'loop_tar.json'));AT=194e4
n=sum(b<AT for b in B);assert all(b<AT for b in B[:n])   # landscapes stand in the order of their metres
nx=m['parts'][n]['key'] if n<len(B) else None;m['parts'][n:n]=P;json.dump(m,open(R+'loop.json','w'),separators=(',',':'));print('landscape',n,'before',nx)
L=int(P[0]['len'])
new=""" // the L line, a shuttle from West Portal to the ocean, metres from 1940000 (tar.js)
 inland({key:'X1',electric:1,birney:'tar',wideCut:1,sea:.1,wet:0,streets:[[0,2470],[3560,%d]],double:[0,%d],crops:{row:.7,pasture:.3},beast:['horse','cow']})"""%(L,L)
s=rd(M+'parts.js')
if nx:
    i=s.index("\n inland({key:'%s'"%nx)
    while s[s.rindex('\n',0,i)+1:i].strip().startswith('//'):i=s.rindex('\n',0,i)
    s=s[:i+1]+new+",\n"+s[i+1:]
else:
    k=s.index('const LINES=[');i=s.rindex('}))}',0,k);s=s[:i]+"}),\n"+new+")}"+s[i+4:]
k=s.index('const LINES=[');e=s.index('}];',k)+3;t=s[k:e];t=re.sub(r"\ba:(\d+),b:(\d+)",lambda v:'a:%d,b:%d'%tuple(int(x)+(1 if int(x)>=n else 0) for x in v.groups()),t)
line="{id:'taraval',name:'L Taraval streetcar',by:'San Francisco Municipal Railway',a:%d,b:%d,electric:1,stop:4.27,at:1940000,dest:'L TARAVAL',hours:Array.from({length:90},(_,i)=>6.1+i/5)}"%(n,n)
z=[v for v in re.finditer(r"\{id:'\w+'[^{}]*?at:(\d+(?:e\d+)?)\b",t) if float(v[1])>AT];t=t[:z[0].start()]+line+",\n "+t[z[0].start():] if z else t[:-2]+",\n "+line+"];"
open(R+'parts.js','w').write(s[:k]+t+s[e:])
put('index.html',('<script src="kin.js"></script>','<script src="kin.js"></script><script src="tar.js"></script>'))
s=rd(M+'pace.js');i=s.index(']]};')+1
for v in re.finditer(r",\[(\d{7,}),",s):
    if int(v[1])>AT:i=v.start();break
open(R+'pace.js','w').write(s[:i]+",[1940000,12],[1940740,16],[1942450,20],[1943560,12]"+s[i:])
put('cable.js',("w.part.city||w.part.car40||w.part.muni){this.t","w.part.city||w.part.car40||w.part.muni||w.gripCar.others&&w.part.birney){this.t"),("w.part.muni?9:CABLE","w.part.muni?9:w.part.birney?7:CABLE"))
put('southcity.js',("()=>1]]},main=w=>","()=>1]],X1:[[0,2450,-1.55,8.2,s=>s<130?.55:s<1090?.97:s<1290?.6:s<2210?.95:.7],[3570,%d,-1.55,8.2,()=>.9]]},main=w=>"%(L-6)))
s=rd(M+'plan.js')
for a,b in(('ingleside:1','ingleside:1,taraval:1'),('|ingleside|','|ingleside|taraval|'),("const WALK=[","const WALK=[['West Portal (K car)','West Portal and Ulloa (L car)',2,.08],")):assert s.count(a)==1,a;s=s.replace(a,b)
open(R+'plan.js','w').write(s)
# a wagon no longer starts out standing on the rails, and one already on them goes on across instead of waiting there for cross traffic
q=rd(M+'streets.js')
if 'onRail' not in q:put('streets.js',("drive(v,dt,T,len,tv){const c=v.c;let want=v.max;","drive(v,dt,T,len,tv){const c=v.c;let want=v.max,onRail=0;"),("want=Math.max(want,3);v.cross=1;continue}","want=Math.max(want,3);v.cross=1;onRail=1;continue}"),("else if(Math.abs(same)<=.6){","else if(Math.abs(same)<=.6){if(onRail)continue;"),("const p=this.at(c,u+R()*30),b=f.built","const u1=u+R()*30,p=this.at(c,u1),b=f.built"),("*(.25+R()),c,u+R()*30,p])","*(.25+R()),c,u1,p])"))
s=rd(M+'marks.js');a='const MARKS=[\n';assert s.count(a)==1;open(R+'marks.js','w').write(s.replace(a,a+rd(H+'marks_tar.txt').strip()+'\n') if os.path.exists(H+'marks_tar.txt') else s)
