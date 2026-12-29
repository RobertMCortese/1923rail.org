"""Adds the No. 40 San Mateo interurban (landscapes R1 to R5) to the ride. usage: join_smt.py LIVE_FOLDER TEST_FOLDER. The live folder is only read; it must already hold the B Geary line.
In TEST_FOLDER: sanmateo.js of this folder, and lineR1, townR1, heightR1, plantsR1, farR1 and the same for R2 to R5."""
import json,sys,os,re
M,R=[a.rstrip('/')+'/' for a in sys.argv[1:3]];H=os.path.dirname(os.path.abspath(__file__))+'/'
rd=lambda f:open(f).read()
W_=set()
def put(f,*ab,src=None):
    s=src or rd((R if f in W_ else M)+f);W_.add(f)
    for a,b in ab:
        assert s.count(a)==1,(f,s.count(a),a[:70]);s=s.replace(a,b)
    open(R+f,'w').write(s)
m=json.load(open(M+'loop.json'));assert not any(p.get('key')=='R1' for p in m['parts']);P=json.load(open(H+'loop_smt.json'));B=[p['base'] for p in m['parts']];n=sum(v<15e5 for v in B);assert all(v<15e5 for v in B[:n])   # the ride wants its landscapes in the order of their metres
nx=m['parts'][n]['key'] if n<len(B) else None;m['parts'][n:n]=P;json.dump(m,open(R+'loop.json','w'),separators=(',',':'));print('landscapes',n,n+4,'before',nx)
s=rd(M+'parts.js')
L=[int(p['len']) for p in P];b=[p['base']-15e5 for p in P]
def part(j,o,st):return " inland({key:'R%d',electric:1,car40:1,%ssea:.1,wet:0,streets:%s,double:[0,%d],crops:%s,beast:%s})"%(j+1,"city:'msr',wide:[[0,8.2]]," if o else '',json.dumps(st),L[j],"{hay:1}" if o else ["{row:.62,hay:.2,pasture:.18}","{hay:.34,row:.3,pasture:.36}","{hay:.4,row:.3,pasture:.3}"][j-2],'[]' if o else "['cow','horse']")
new=" // the No. 40 interurban of the Market Street Railway, Fifth and Market Streets to San Mateo, metres from 1500000 (sanmateo.js)\n"+",\n".join([part(0,1,[[0,L[0]]]),part(1,1,[[0,L[1]]]),part(2,0,[[0,15130-int(b[2])]]),part(3,0,[]),part(4,0,[[28420-int(b[4]),L[4]]])])
if nx:
    i=s.index("\n inland({key:'%s'"%nx)
    while s.rindex('\n',0,i)>=0 and s[s.rindex('\n',0,i)+1:i].strip().startswith('//'):i=s.rindex('\n',0,i)
    s=s[:i+1]+new+",\n"+s[i+1:]
else:
    k=s.index('const LINES=[');i=s.rindex('}))}',0,k);assert s[i+4:k].strip()=='' or s[i+4:k].strip().startswith('//');s=s[:i]+"}),\n"+new[:-1]+"}))}"+s[i+4:]
k=s.index('const LINES=[');e=s.index('}];',k)+3;t=s[k:e];t=re.sub(r"\ba:(\d+),b:(\d+)",lambda q:'a:%d,b:%d'%tuple(int(v)+(5 if int(v)>=n else 0) for v in q.groups()),t)
line="{id:'sanmateo',name:'No. 40 San Mateo interurban',by:'Market Street Railway',a:%d,b:%d,electric:1,stop:7.24,at:15e5,dest:'40 SAN MATEO',hours:Array.from({length:54},(_,i)=>6+1/6+i/3)}"%(n,n+4)
q=[v for v in re.finditer(r"\{id:'\w+'[^{}]*?at:(1[6-9]|[2-9]\d)e5",t)]
t=t[:q[0].start()]+line+",\n "+t[q[0].start():] if q else t[:-2]+",\n "+line+"];"
s=s[:k]+t+s[e:]
open(R+'parts.js','w').write(s)
put('index.html',('<script src="muni.js"></script>','<script src="muni.js"></script><script src="sanmateo.js"></script>'))
s=rd(M+'pace.js');i=s.index(',[16') if ',[16' in s else s.index(']]};')+1;s=s[:i]+",[1500000,14],[1504700,18],[1510820,22],[1513600,20],[1516000,26],[1517450,34],[1528400,22],[1531400,12]"+s[i:];open(R+'pace.js','w').write(s)
W="['Powell and Market','Fifth and Market',2,.1],['Market and Montgomery','Fifth and Market',12,.6],['San Francisco','Fifth and Market',19,.9]"+''.join(",['%s','%s trolley stop',2,.1]"%(q,q) for q in('San Bruno','Lomita Park','Millbrae','Broadway','Burlingame'))+",['San Mateo','San Mateo trolley stop',3,.1]"
put('plan.js',('geary:1','geary:1,sanmateo:1'),("const WALK=[","const WALK=["+W+","))
s=rd(M+'marks.js');a='const MARKS=[\n';assert s.count(a)==1
if os.path.exists(H+'marks_smt.txt'):s=s.replace(a,a+rd(H+'marks_smt.txt').strip()+'\n')
k=[l for l in s.split('\n') if 'Tanforan racetrack' in l and l.startswith('{grid')];assert len(k)==1;s=s.replace(k[0],re.sub(r'(grid|at):\[[^\]]*\]',r'\1:[-37533,58592]',k[0]))   # the stand moved to the west side of the track
open(R+'marks.js','w').write(s)
put('map.js',('const SHEETS={','const SHEETS={smt:[-45500,77200,21000,29000],'),("area(){const g=this.st.world?this.st.at():0,k=","area(){const g=this.st.world?this.st.at():0,k=g>=15e5&&g<16e5?'smt':"))
put('muni.js',("window.MuniCar=","World.paintCar=paint;window.MuniCar="))
put('cable.js',("w.part.city?w.gripCar=new MuniCar(w)","w.part.car40?w.gripCar=new Car40(w):w.part.city?w.gripCar=new MuniCar(w)"),
 ("if(w.part.city){this.t=SURF.t;","if(w.part.city||w.part.car40){this.t=SURF.t;"),("v=w.part.city?7:","v=w.part.car40&&!w.part.city?10:w.part.city?7:"),
 ("// its picture on the station strip","World.Oncoming=Oncoming;\n// its picture on the station strip"),
 ("const pick=(X,Z)=>{const u=R();","const pick=(X,Z,own)=>{const u=R();if(w.part.pick)return w.part.pick(X,Z,u,own);"),
 ("let v=pick(x0+dx,z0+dz),ok=0;","if(w.part.thin&&R()<w.part.thin(X0,Z0,r.own)){s+=7.5;continue}let v=pick(x0+dx,z0+dz,r.own),ok=0;"),
 ("Z>78000||Z<69000||","Z>78000||Z<(this.part.low||69000)||this.part.open?.(X,Z)||"))

put('trolley.js',("E5=el?[[-4.2,-.55],[-3,-.2],[-1.7,-.13],[1.7,-.13],[3,-.2],[4.2,-.55]]","E5=el?(this.part.car40?[[-4.2,-.6],[-3,-.36],[-1.7,-.29],[1.7,-.29],[3,-.36],[4.2,-.6]]:[[-4.2,-.55],[-3,-.2],[-1.7,-.13],[1.7,-.13],[3,-.2],[4.2,-.55]])"))

# P4 Tanforan: the grandstand stood west of the track, facing east, so the steam line draws the same track and stand as the No. 40
import re
p=rd(M+'peninsula.js');i=p.index("  if(K==='P4'){// Tanforan");j=p.index("  if(K==='P5')",i);open(R+'peninsula.js','w').write(p[:i]+"  if(K==='P4'&&this.part.key==='P4')this.tanforan(); // the racetrack is in sanmateo.js\n"+p[j:])
put('cable.js',("if(g)v=v>8?6:v>5?3:v;","if(g)v=v>8||v>5&&w.part.key==='R1'&&Z0>73800?6:v>5?3:v;"))
