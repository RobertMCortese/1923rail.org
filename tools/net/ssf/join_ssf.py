"""Adds South San Francisco's streetcar (landscape Y1) to the ride. usage: join_ssf.py LIVE_FOLDER TEST_FOLDER. The live folder is only read; it must already hold the No. 40 line.
In TEST_FOLDER: southcity.js of this folder, and lineY1, townY1, heightY1, plantsY1, farY1."""
import json,sys,os,re
M,R=[a.rstrip('/')+'/' for a in sys.argv[1:3]];H=os.path.dirname(os.path.abspath(__file__))+'/'
rd=lambda f:open(f).read()
W_=set()
def put(f,*ab):
    s=rd((R if f in W_ else M)+f);W_.add(f)
    for a,b in ab:
        assert s.count(a)==1,(f,s.count(a),a[:70]);s=s.replace(a,b)
    open(R+f,'w').write(s)
AT=18e5
m=json.load(open(M+'loop.json'));assert not any(p.get('key')=='Y1' for p in m['parts']);P=json.load(open(H+'loop_ssf.json'));B=[p['base'] for p in m['parts']];n=sum(v<AT for v in B);assert all(v<AT for v in B[:n])   # landscapes stand in the order of their metres
nx=m['parts'][n]['key'] if n<len(B) else None;m['parts'][n:n]=P;json.dump(m,open(R+'loop.json','w'),separators=(',',':'));print('landscape',n,'before',nx)
s=rd(M+'parts.js');T=json.load(open(H+'marks.json'))
new=" // South San Francisco Railroad and Power Company, Leipsic Junction to the packing houses, metres from 1800000 (southcity.js)\n inland({key:'Y1',electric:1,birney:'ssf',sea:.1,wet:0,streets:[[0,%d]],crops:{row:.6,hay:.2,pasture:.2},beast:['cow','horse']})"%T['town']
if nx:
    i=s.index("\n inland({key:'%s'"%nx)
    while s.rindex('\n',0,i)>=0 and s[s.rindex('\n',0,i)+1:i].strip().startswith('//'):i=s.rindex('\n',0,i)
    s=s[:i+1]+new+",\n"+s[i+1:]
else:
    k=s.index('const LINES=[');i=s.rindex('}))}',0,k);s=s[:i]+"}),\n"+new+")}"+s[i+4:]
k=s.index('const LINES=[');e=s.index('}];',k)+3;t=s[k:e];t=re.sub(r"\ba:(\d+),b:(\d+)",lambda q:'a:%d,b:%d'%tuple(int(v)+(1 if int(v)>=n else 0) for v in q.groups()),t)
line="{id:'southcity',name:'South San Francisco streetcar',by:'South San Francisco Railroad and Power Company',a:%d,b:%d,electric:1,stop:4.27,at:18e5,dest:'PACKING HOUSES',hours:Array.from({length:36},(_,i)=>6+i/2)}"%(n,n)
q=[v for v in re.finditer(r"\{id:'\w+'[^{}]*?at:(\d+(?:e\d+)?)\b",t) if float(v[1])>AT]
t=t[:q[0].start()]+line+",\n "+t[q[0].start():] if q else t[:-2]+",\n "+line+"];"
open(R+'parts.js','w').write(s[:k]+t+s[e:])
put('index.html',('<script src="santacruz.js"></script>','<script src="santacruz.js"></script><script src="southcity.js"></script>'))
s=rd(M+'pace.js');i=s.index(']]};')+1
for v in re.finditer(r",\[(\d{7,}),",s):
    if int(v[1])>AT:i=v.start();break
open(R+'pace.js','w').write(s[:i]+",[1800000,14],[%d,20],[%d,12]"%(AT+T['town']+60,AT+P[0]['len']-420)+s[i:])
put('plan.js',('sanmateo:1','sanmateo:1,southcity:1'),("const WALK=[","const WALK=[['Baden','Leipsic Junction',3,.1],['South San Francisco','Grand and Linden',6,.3],"))
s=rd(M+'marks.js');a='const MARKS=[\n';assert s.count(a)==1;open(R+'marks.js','w').write(s.replace(a,a+rd(H+'marks_ssf.txt').strip()+'\n'))
put('map.js',("g>=15e5&&g<16e5?'smt'","g>=15e5&&g<16e5||g>=18e5&&g<19e5?'smt'"))
put('cable.js',("w.part.birney?new Birney(w)","w.part.birney?new(World.smallCar?.[w.part.birney]||Birney)(w)"))
# the packing house and the paint works stood out at Point San Bruno, not beside the station
put('peninsula.js',('FONT={','FONT=World.FONT={'),("SF=[['cannery','South San Francisco',330,120,{n:'WESTERN MEAT CO.',w:80}],['works','South San Francisco',620,150,{n:'W. P. FULLER & CO.',w:64,f:2}],","SF=["))
put('trolley.js',("if(this.s2(this.own,p[0],p[2])<2.4)continue;","if(this.s2(this.own,p[0],p[2])<2.4||el&&this.part.car40&&this.inStreet(this.streetOf(p[0],p[2]),4))continue;"),
 ("  onSteam(f){","  streetOf(x,z){const L=this.line;let k=0,m=1e9;for(let i=0;i<L.n;i++){const e=(L.x[i]-x)**2+(L.z[i]-z)**2;if(e<m){m=e;k=i}}return k*L.st},\n  onSteam(f){"))
