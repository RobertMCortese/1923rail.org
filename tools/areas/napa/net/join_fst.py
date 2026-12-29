"""Adds San Francisco's F Stockton streetcar (landscapes Y2, Y3) to the ride. usage: join_fst.py LIVE_FOLDER TEST_FOLDER. The live folder is only read; it must already hold the E Union line (uni.js).
In TEST_FOLDER: fst.js of this folder, and line, town, height, plants and far of Y2 and Y3."""
import json,sys,os,re
M,R=[a.rstrip('/')+'/' for a in sys.argv[1:3]];H=os.path.dirname(os.path.abspath(__file__))+'/'
rd=lambda f:open(f).read()
W_=set()
def put(f,*ab):
    s=rd((R if f in W_ else M)+f);W_.add(f)
    for a,b in ab:
        assert s.count(a)==1,(f,s.count(a),a[:90]);s=s.replace(a,b)
    open(R+f,'w').write(s)
m=json.load(open(M+'loop.json'));B=[p['base'] for p in m['parts']];assert any(p.get('key')=='E2' for p in m['parts']),'add the E line first';assert not any(p.get('key')=='Y2' for p in m['parts']);P=json.load(open(H+'loop_fst.json'));AT=197e4
n=sum(b<AT for b in B);assert all(b<AT for b in B[:n])   # landscapes stand in the order of their metres
nx=m['parts'][n]['key'] if n<len(B) else None;m['parts'][n:n]=P;json.dump(m,open(R+'loop.json','w'),separators=(',',':'));print('landscapes',n,n+1,'before',nx)
L1,L2=[int(p['len']) for p in P]
T=json.load(open(R+'lineY2.json'))['tunnels'][0];TA,TB=[int(round(v)) for v in T]
new=""" // the F line from Market Street through the Stockton Street Tunnel to Chestnut and Scott Streets, metres from 1970000 (fst.js)
 inland({key:'Y2',sfm:1,electric:1,city:'muni',sea:.1,through:[%d,%d],wide:[[0,6.9],[%d,6.4],[%d,6.9],[1562,8.6],[2650,6.9]],wet:0,streets:[[0,%d]],double:[0,%d],tunnels:['the Stockton Street Tunnel'],crops:{hay:1},beast:[]}),
 inland({key:'Y3',electric:1,city:'muni',sea:.1,wide:[[0,8.6],[700,6.9],[1300,9.5],[1602,6.9]],wet:0,streets:[[0,%d]],double:[0,%d],crops:{hay:1},beast:[]})"""%(TA,TB,TA-2,TB+2,L1,L1,L2,L2)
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
line="{id:'stockton',name:'F Stockton streetcar',by:'San Francisco Municipal Railway',a:%d,b:%d,electric:1,town:1,stop:7.2,at:1970000,dest:'F STOCKTON',hours:Array.from({length:135},(_,i)=>6.05+i/7.5)}"%(n,n+1)
z=[v for v in re.finditer(r"\{id:'\w+'[^{}]*?at:(\d+(?:e\d+)?)\b",t) if float(v[1])>AT];q=t.find(' ...(k=>MSRLINES')
if q>0 and not z:t=t[:q]+' '+line+',\n'+t[q:]
else:t=t[:z[0].start()]+line+",\n "+t[z[0].start():] if z else t[:-2]+",\n "+line+"];"
open(R+'parts.js','w').write(s[:k]+t+s[e:])
put('index.html',('<script src="uni.js"></script>','<script src="uni.js"></script><script src="fst.js"></script>'))
s=rd(M+'pace.js');i=s.index(',...MSRPACE') if ',...MSRPACE' in s else s.index(']]};')+1
for v in re.finditer(r",\[(\d{7,}),",s):
    if int(v[1])>AT:i=v.start();break
PB=[1555,2645,3240,3552];pc=',[1970000,13]'+''.join(',[%d,7],[%d,13]'%(1970000+b-24,1970000+b+20) for b in PB)
open(R+'pace.js','w').write(s[:i]+pc+s[i:])
put('cable.js',("shift,cab,lane,","shift,cab,lane,thru:(w,s,p=0)=>!!w.part.through&&s>w.part.through[0]-p&&s<w.part.through[1]+p,"),   # a street that goes through a tunnel, part.through
 ("if(b<150&&!(","if(b<150&&!World.street.thru(this,k*L.st,3)&&!("),("for(let k=0;k<L.n;k++){const q=L.off(k*L.st,M(w,k*L.st));","for(let k=0;k<L.n;k++){if(World.street.thru(w,k*L.st,-6))continue;const q=L.off(k*L.st,M(w,k*L.st));"),
 ("if(t>L.len-8)break;","if(t>L.len-8)break;if(World.street.thru(w,t,15))continue;"),
 ("L.off(s,M(w,s)+e*H(w,s)+o)","L.off(s,M(w,s)+e*H(w,s)+(World.street.thru(w,s,16)?e*(.3+(Math.abs(o)-1)*.35):o))"),
 ("l*wide(s)*(H(w,s)-half+4.15+(","l*wide(s)*((World.street.thru(w,s,6)?half-.05:H(w,s))-half+4.15+("),
 ("if(n<=0||w.part.way","if(n<=0||World.street.thru(w,s,18)||w.part.way"))
put('world.js',("-(sk?k*5:0)","-(sk?k===1&&this.part.through?.5:k*5:0)"))   # the hidden edges of the ground must not hang down into a tunnel close under the street
put('town.js',("if(!w.inBridge(b*L.st,3)||L.y[b]-raw[i]<1.8)y[i]=","if(!World.street.thru(w,b*L.st,-4)&&(!w.inBridge(b*L.st,3)||L.y[b]-raw[i]<1.8))y[i]="),("if(L!==w.line||!w.inT(k*L.st,14))this.node(","if((L!==w.line||!w.inT(k*L.st,14))&&!World.street.thru(w,k*L.st,14))this.node("))   # streets cross over that tunnel, and nothing digs into its roof
put('muni.js',("if(s<4||s>L.len-4)continue;","if(s<4||s>L.len-4||S.thru?.(w,s,4))continue;"))
put('uni.js',("Y=w=>/^E[12]$/","Y=w=>/^E[12]$/"),("for(const k of['E1','E2']){","World.union={open:(X,Z)=>inP(FAIR,X,Z)||PRES(X,Z)||X<-37900&&built(X,Z)<.18,grass:(X,Z)=>inP(FINE,X,Z)?.5:inP(FAIR,X,Z)?.03:PRES(X,Z)?.9:undefined};for(const k of['E1','E2']){"),("P.pick=(X,Z,u,own)=>{if(X>-36230)","World.union.thin=P.thin;World.union.pick=P.pick=(X,Z,u,own)=>{if(X>-36230)"),("if(this.part.key!=='E2')return;","if(this.part.key!=='E2'&&this.part.key!=='Y3')return;"))
put('ships.js',("'V1','E1','E2'","'V1','E1','E2','Y2','Y3'"))
s=rd(M+'plan.js')
for a,b in(('union:1','union:1,stockton:1'),('|union|','|union|stockton|'),("const WALK=[","const WALK=[['Powell and Market','Stockton and Market',3,.15],['Geary and Powell','Union Square, Stockton Street',2,.1],['Washington Square (E car)','Washington Square (F car)',1,.04],['Columbus and Lombard','Columbus and Taylor',2,.1],['Hyde and Beach','North Point and Larkin',4,.2],['Vallejo and Van Ness','Van Ness and Chestnut',12,.5],['Union and Fillmore','Chestnut and Fillmore',8,.35],")):assert s.count(a)==1,a;s=s.replace(a,b)
open(R+'plan.js','w').write(s)
s=rd(M+'marks.js');a='const MARKS=[\n';assert s.count(a)==1;open(R+'marks.js','w').write(s.replace(a,a+rd(H+'marks_fst.txt').strip()+'\n') if os.path.exists(H+'marks_fst.txt') else s)
