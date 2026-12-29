"""Adds San Francisco's J Church streetcar (landscape X2) to the ride. usage: join_jch.py LIVE_FOLDER TEST_FOLDER. The live folder is only read; it must already hold the K Ingleside and L Taraval lines (kin.js, tar.js).
In TEST_FOLDER: jch.js of this folder, and lineX2, townX2, heightX2, plantsX2, farX2."""
import json,sys,os,re
M,R=[a.rstrip('/')+'/' for a in sys.argv[1:3]];H=os.path.dirname(os.path.abspath(__file__))+'/'
rd=lambda f:open(f).read()
W_=set()
def put(f,*ab):
    s=rd((R if f in W_ else M)+f);W_.add(f)
    for a,b in ab:
        assert s.count(a)==1,(f,s.count(a),a[:90]);s=s.replace(a,b)
    open(R+f,'w').write(s)
m=json.load(open(M+'loop.json'));B=[p['base'] for p in m['parts']];assert any(p.get('key')=='X1' for p in m['parts']),'add the L line first';assert not any(p.get('key')=='X2' for p in m['parts']);P=json.load(open(H+'loop_jch.json'));AT=195e4
n=sum(b<AT for b in B);assert all(b<AT for b in B[:n])   # landscapes stand in the order of their metres
nx=m['parts'][n]['key'] if n<len(B) else None;m['parts'][n:n]=P;json.dump(m,open(R+'loop.json','w'),separators=(',',':'));print('landscape',n,'before',nx)
L=int(P[0]['len'])
new=""" // the J line, Church Street past Dolores Park to 30th Street, metres from 1950000 (jch.js)
 inland({key:'X2',electric:1,city:'muni',low:69000,way:[704,1452],steamToo:1,wide:[[0,6.9],[704,6.9],[1452,6.9]],wet:0,streets:[[0,%d]],double:[0,%d],crops:{hay:1},beast:[]})"""%(L,L)
s=rd(M+'parts.js');MS=" // the Market Street Railway's lines in San Francisco, metres from 2000000"
if MS in s and nx=='A1':
    i=s.index(MS);s=s[:i]+new+",\n"+s[i:]
elif nx:
    i=s.index("\n inland({key:'%s'"%nx)
    while s[s.rindex('\n',0,i)+1:i].strip().startswith('//'):i=s.rindex('\n',0,i)
    s=s[:i+1]+new+",\n"+s[i+1:]
else:
    k=s.index('const LINES=[');i=s.rindex('}))}',0,k);s=s[:i]+"}),\n"+new+")}"+s[i+4:]
k=s.index('const LINES=[');e=k+re.search(r'[})]\];',s[k:]).end();t=s[k:e];t=re.sub(r"\ba:(\d+),b:(\d+)",lambda v:'a:%d,b:%d'%tuple(int(x)+(1 if int(x)>=n else 0) for x in v.groups()),t)
line="{id:'jchurch',name:'J Church streetcar',by:'San Francisco Municipal Railway',a:%d,b:%d,electric:1,town:1,stop:7.24,at:1950000,dest:'J CHURCH',hours:Array.from({length:108},(_,i)=>6.02+i/6)}"%(n,n)
z=[v for v in re.finditer(r"\{id:'\w+'[^{}]*?at:(\d+(?:e\d+)?)\b",t) if float(v[1])>AT];q=t.find(' ...(k=>MSRLINES')
if q>0 and not z:t=t[:q]+' '+line+',\n'+t[q:]
else:t=t[:z[0].start()]+line+",\n "+t[z[0].start():] if z else t[:-2]+",\n "+line+"];"
open(R+'parts.js','w').write(s[:k]+t+s[e:])
put('index.html',('<script src="tar.js"></script>','<script src="tar.js"></script><script src="jch.js"></script>'))
s=rd(M+'pace.js');i=s.index(',...MSRPACE') if ',...MSRPACE' in s else s.index(']]};')+1
for v in re.finditer(r",\[(\d{7,}),",s):
    if int(v[1])>AT:i=v.start();break
open(R+'pace.js','w').write(s[:i]+",[1950000,13],[1950700,14],[1951040,10],[1951460,14]"+s[i:])
# a stretch on the cars' own way (part.way) has no paving and no sidewalks; old steam lines may stand in a city landscape (part.steamToo)
put('cable.js',("if(b<150)gaps.push(","if(b<150&&!(this.part.way&&b>30&&k*L.st>this.part.way[0]+20&&k*L.st<this.part.way[1]-20))gaps.push("),("const h=H(this,u+.01),k=u<(","if(this.part.way&&u>this.part.way[0]-1&&u<this.part.way[1]-1)continue;const h=H(this,u+.01),k=u<("),("for(const[u1,v1]of parts(this,u,v)){","for(const[u1,v1]of parts(this,u,v)){if(this.part.way&&u1>this.part.way[0]-1&&u1<this.part.way[1]-1)continue;"),("if(!cab(this))return ss.call(this)}","if(!cab(this)||this.part.steamToo)return ss.call(this)}"),("const L=lane(w),G=[],A=70,B=L.len-70,X=[],wide=","const L=lane(w),Y=w.part.way;this.cals=[];for(const[A,B]of Y?[[70,Y[0]-30],[Y[1]+30,L.len-70]]:[[70,L.len-70]]){const G=[],X=[],wide="),("this.C.push(c);this.cal=c};","this.C.push(c);this.cals.push(c);this.cal=c}};"),("fi.call(this);const c=this.cal;if(!c)return;const R=this.R,n=MEM.lite?8:18;for(let i=0;i<n;i++){","fi.call(this);if(!this.cal)return;const R=this.R,al=this.cals.reduce((a,c)=>a+c.len,0);for(const c of this.cals)for(let i=0,n=Math.round((MEM.lite?8:18)*c.len/al);i<n;i++){"),("if(n<=0||R()>(s<900?.5:.22)||","if(n<=0||w.part.way&&s>w.part.way[0]-12&&s<w.part.way[1]+12||R()>(s<900?.5:.22)||"))
put('town.js',("w.inStreet(s,6)||this.cross.some","w.inStreet(s,6)||w.part.steamToo&&w.h(x,z)<L.at(s).y-2||this.cross.some"))
put('muni.js',("C=(/^V/.test(w.part.key)?","C=(w.part.key==='X2'?[['163','J CHURCH'],['152','J CHURCH']]:/^V/.test(w.part.key)?"))
s=rd(M+'plan.js')
for a,b in(('taraval:1','taraval:1,jchurch:1'),('|taraval|','|taraval|jchurch|'),("const WALK=[","const WALK=[['Market and Church (K car)','Church and Market (J car)',1,.04],")):assert s.count(a)==1,a;s=s.replace(a,b)
open(R+'plan.js','w').write(s)
s=rd(M+'marks.js');a='const MARKS=[\n';assert s.count(a)==1;open(R+'marks.js','w').write(s.replace(a,a+rd(H+'marks_jch.txt').strip()+'\n') if os.path.exists(H+'marks_jch.txt') else s)
