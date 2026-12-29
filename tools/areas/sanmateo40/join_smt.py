"""Adds the No. 40 San Mateo interurban (landscapes R1 to R5) to the ride. usage: join_smt.py LIVE_FOLDER TEST_FOLDER. The live folder is only read; it must already hold the B Geary line.
In TEST_FOLDER: sanmateo.js of this folder, and lineR1, townR1, heightR1, plantsR1, farR1 and the same for R2 to R5."""
import json,sys,os,re
M,R=[a.rstrip('/')+'/' for a in sys.argv[1:3]];H=os.path.dirname(os.path.abspath(__file__))+'/'
rd=lambda f:open(f).read()
def put(f,*ab,src=None):
    s=src or rd(M+f)
    for a,b in ab:
        assert s.count(a)==1,(f,s.count(a),a[:70]);s=s.replace(a,b)
    open(R+f,'w').write(s)
m=json.load(open(M+'loop.json'));assert not any(p.get('key')=='R1' for p in m['parts']);n=len(m['parts']);P=json.load(open(H+'loop_smt.json'));m['parts']+=P;json.dump(m,open(R+'loop.json','w'),separators=(',',':'));print('landscapes',n,n+4)
s=rd(M+'parts.js');k=s.index('const LINES=[');i=s.rindex('}))}',0,k);assert s[i+4:k].strip()=='' or s[i+4:k].strip().startswith('//')
L=[int(p['len']) for p in P];b=[p['base']-15e5 for p in P]
def part(j,o,st):return " inland({key:'R%d',electric:1,car40:1,%ssea:.1,wet:0,streets:%s,double:[0,%d],crops:%s,beast:%s})"%(j+1,"city:'msr',wide:[[0,8.2]]," if o else '',json.dumps(st),L[j],"{hay:1}" if o else ["{row:.62,hay:.2,pasture:.18}","{hay:.34,row:.3,pasture:.36}","{hay:.4,row:.3,pasture:.3}"][j-2],'[]' if o else "['cow','horse']")
s=s[:i]+"}),\n // the No. 40 interurban of the Market Street Railway, Fifth and Market Streets to San Mateo, metres from 1500000 (sanmateo.js)\n"+",\n".join([part(0,1,[[0,L[0]]]),part(1,1,[[0,L[1]]]),part(2,0,[[0,17395-int(b[2])]]),part(3,0,[]),part(4,0,[[28420-int(b[4]),L[4]]])])[:-1]+"}))}".replace('}))}','))}')+s[i+4:]
i=s.index('}];',s.index('const LINES=['))
s=s[:i]+"},\n {id:'sanmateo',name:'No. 40 San Mateo interurban',by:'Market Street Railway',a:%d,b:%d,electric:1,stop:7.24,at:15e5,dest:'40 SAN MATEO',hours:Array.from({length:54},(_,i)=>6+1/6+i/3)"%(n,n+4)+s[i:]
open(R+'parts.js','w').write(s)
put('index.html',('<script src="muni.js"></script>','<script src="muni.js"></script><script src="sanmateo.js"></script>'))
s=rd(M+'pace.js');i=s.index(']]};');s=s[:i]+"],[1500000,14],[1504700,18],[1510820,22],[1513600,20],[1516000,26],[1517450,34],[1528400,22],[1531400,12"+s[i:];open(R+'pace.js','w').write(s)
W="['Powell and Market','Fifth and Market',2,.1],['Market and Montgomery','Fifth and Market',12,.6],['San Francisco','Fifth and Market',19,.9]"+''.join(",['%s','%s trolley stop',2,.1]"%(q,q) for q in('San Bruno','Lomita Park','Millbrae','Broadway','Burlingame'))+",['San Mateo','San Mateo trolley stop',3,.1]"
put('plan.js',('geary:1','geary:1,sanmateo:1'),("const WALK=[","const WALK=["+W+","))
s=rd(M+'marks.js');a='const MARKS=[\n';assert s.count(a)==1
if os.path.exists(H+'marks_smt.txt'):s=s.replace(a,a+rd(H+'marks_smt.txt').strip()+'\n')
open(R+'marks.js','w').write(s)
put('map.js',('const SHEETS={','const SHEETS={smt:[-45500,77200,21000,29000],'),("k=g>=9e5&&g<1e6","k=g>=15e5&&g<16e5?'smt':g>=9e5&&g<1e6"))
put('muni.js',("window.MuniCar=","World.paintCar=paint;window.MuniCar="))
put('cable.js',("w.part.city?w.gripCar=new MuniCar(w)","w.part.car40?w.gripCar=new Car40(w):w.part.city?w.gripCar=new MuniCar(w)"),
 ("if(w.part.city){this.t=SURF.t;","if(w.part.city||w.part.car40){this.t=SURF.t;"),("v=w.part.city?7:","v=w.part.car40&&!w.part.city?10:w.part.city?7:"),
 ("// its picture on the station strip","World.Oncoming=Oncoming;\n// its picture on the station strip"),
 ("const pick=(X,Z)=>{const u=R();","const pick=(X,Z,own)=>{const u=R();if(w.part.pick)return w.part.pick(X,Z,u,own);"),
 ("let v=pick(x0+dx,z0+dz),ok=0;","if(w.part.thin&&R()<w.part.thin(X0,Z0,r.own)){s+=7.5;continue}let v=pick(x0+dx,z0+dz,r.own),ok=0;"),
 ("Z>78000||Z<69000||","Z>78000||Z<(this.part.low||69000)||this.part.open?.(X,Z)||"))
