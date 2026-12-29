"""Adds San Francisco's K Ingleside car (landscapes V1, V2, V3) to the ride. usage: join_kin.py LIVE_FOLDER TEST_FOLDER. The live folder is only read; version 26 or later.
In TEST_FOLDER: kin.js of this folder, and the line, town, height, plants and far files of V1, V2 and V3."""
import json,sys,os,re
M,R=[a.rstrip('/')+'/' for a in sys.argv[1:3]];H=os.path.dirname(os.path.abspath(__file__))+'/'
rd=lambda f:open(f).read()
W_=set()
def put(f,*ab):
    s=rd((R if f in W_ else M)+f);W_.add(f)
    for a,b in ab:
        assert s.count(a)==1,(f,s.count(a),a[:90]);s=s.replace(a,b)
    open(R+f,'w').write(s)
m=json.load(open(M+'loop.json'));assert not any(p.get('key')=='V1' for p in m['parts']);P=json.load(open(H+'loop_kin.json'));AT=192e4
n=sum(p['base']<AT for p in m['parts']);assert all(p['base']<AT for p in m['parts'][:n]) and all(p['base']>AT for p in m['parts'][n:])   # landscapes stand in the order of their metres
nx=m['parts'][n]['key'] if n<len(m['parts']) else None;m['parts'][n:n]=P;json.dump(m,open(R+'loop.json','w'),separators=(',',':'));print('landscapes',n,n+1,n+2,'before',nx)
L3=int(P[2]['len'])
new=""" // San Francisco's Municipal Railway, the K line, metres from 1920000 (kin.js): Market Street, the Twin Peaks Tunnel, and Ingleside. lane: where the street ends at the tunnel's mouth; cut: where one landscape hands over to the next, inside the tunnel
 inland({key:'V1',electric:1,city:'muni',four:4960,lane:5046,cut:1925240,wide:[[0,13]],sea:.1,wet:0,streets:[[0,5046]],double:[0,5300],tunnels:['the Twin Peaks Tunnel'],crops:{hay:1},beast:[]}),
 inland({key:'V2',electric:1,muni:1,wideCut:1,cut:1928480,wet:0,streets:[[0,3350]],double:[0,3350],tunnels:['the Twin Peaks Tunnel'],crops:{hay:.3,pasture:.7},beast:['cow','horse']}),
 inland({key:'V3',electric:1,muni:1,wideCut:1,wet:0,streets:[[295,1150],[1600,%d]],double:[0,%d],tunnels:['the Twin Peaks Tunnel'],crops:{row:.6,hay:.2,pasture:.2},beast:['cow','horse']})"""%(L3,L3)
s=rd(M+'parts.js')
if nx:
    i=s.index("\n inland({key:'%s'"%nx)
    while s[s.rindex('\n',0,i)+1:i].strip().startswith('//'):i=s.rindex('\n',0,i)
    s=s[:i+1]+new+",\n"+s[i+1:]
else:
    k=s.index('const LINES=[');i=s.rindex('}))}',0,k);s=s[:i]+"}),\n"+new+")}"+s[i+4:]
k=s.index('const LINES=[');e=s.index('}];',k)+3;t=s[k:e];t=re.sub(r"\ba:(\d+),b:(\d+)",lambda v:'a:%d,b:%d'%tuple(int(x)+(3 if int(x)>=n else 0) for x in v.groups()),t)
line="{id:'ingleside',name:'K Ingleside streetcar',by:'San Francisco Municipal Railway',a:%d,b:%d,electric:1,stop:7.24,at:1920000,dest:'K INGLESIDE',hours:Array.from({length:108},(_,i)=>6.05+i/6)}"%(n,n+2)
z=[v for v in re.finditer(r"\{id:'\w+'[^{}]*?at:(\d+(?:e\d+)?)\b",t) if float(v[1])>AT];t=t[:z[0].start()]+line+",\n "+t[z[0].start():] if z else t[:-2]+",\n "+line+"];"
s=s[:k]+t+s[e:];a="P.end=k?P.base+q[1]+Math.max(42,l.stop+8):P.swap;";assert s.count(a)==1;s=s.replace(a,"P.end=P.cut||(k?P.base+q[1]+Math.max(42,l.stop+8):P.swap);");open(R+'parts.js','w').write(s)
put('index.html',('<script src="paloalto.js"></script>','<script src="paloalto.js"></script><script src="kin.js"></script>'))
s=rd(M+'pace.js');i=s.index(']]};')+1
for v in re.finditer(r",\[(\d{7,}),",s):
    if int(v[1])>AT:i=v.start();break
open(R+'pace.js','w').write(s[:i]+",[1920000,14],[1923050,20],[1925080,30],[1928600,15],[1928760,22],[1929450,15],[1929560,28],[1929870,12],[1930000,22],[1931640,9],[1931720,14]"+s[i:])
# ---- the city's street things stop where the street goes under the hill
put('cable.js',("World.street={M,H,shift,cab,","const lane=w=>{const E=w.part.lane,L=w.line;return E&&E<L.len?w.laneL??=Object.create(L,{len:{value:E},n:{value:Math.floor(E/L.st)+1}}):L};World.street={M,H,shift,cab,lane,"),
 ("return tk.call(this);const L=this.line,","return tk.call(this);const L=lane(this),"),("if(!cab(w))return;const L=w.line,m=new Map();for(let k=0;k<L.n;k++)","if(!cab(w))return;const L=lane(w),m=new Map();for(let k=0;k<L.n;k++)"),
 ("const ld=this.w.line,own=","const ld=lane(w),own="),("return s0.call(this);const L=w.line,","return s0.call(this);const L=lane(w),"),("if(w.line.len-14-s>14)o.push([s,w.line.len-14])","{const E=lane(w).len-14;if(E-s>14)o.push([s,E])}"),
 ("ci.call(this);const w=this.w;if(!cab(w))return;const L=w.line,","ci.call(this);const w=this.w;if(!cab(w))return;const L=lane(w),"),
 ("w.part.city?w.gripCar=new MuniCar(w)","w.part.city||w.part.muni?w.gripCar=new MuniCar(w)"),("if(w.part.city||w.part.car40){this.t","if(w.part.city||w.part.car40||w.part.muni){this.t"),("w.part.city?7:CABLE","w.part.city?7:w.part.muni?9:CABLE"))
s=rd(R+'cable.js');a="const W0=World.prototype,cab=w=>";assert s.count(a)==1
put('cable.js',("&&Z<77290?clamp(","&&Z<77290&&!this.part.tight?.(X,Z)?clamp("))
put('muni.js',("return ov.call(this);const L=w.line,","return ov.call(this);const L=S.lane(w),"),
 ("[mk('MUNICIPAL RAILWAY','96','B GEARY',G,'#7b8082'),mk('MUNICIPAL RAILWAY','131','C GEARY-CALIF.',G,'#7b8082')]","(/^V/.test(w.part.key)?[['117','K INGLESIDE'],['140','K INGLESIDE']]:[['96','B GEARY'],['131','C GEARY-CALIF.']]).map(([n,d])=>mk('MUNICIPAL RAILWAY',n,d,G,'#7b8082'))"),
 # on the long run up Market Street to Castro Street the company's cars turn off at their own streets, out of the rider's sight
 ("w.market=[['5 McALLISTER'","w.market=(w.part.lane?[['8 MARKET',-3.1,1,.06],['5 McALLISTER',-3.1,1,.3,2060],['21 HAYES',-3.1,1,.42,2600],['8 MARKET',-3.1,1,.72],['7 HAIGHT',-6.2,-1,.4,3350],['8 MARKET',-6.2,-1,.62],['8 MARKET',-6.2,-1,.86],['5 McALLISTER',-6.2,-1,.95,2060]]:[['5 McALLISTER'"),
 (".map(([d,o,k,u],i)=>({m:mk('MARKET STREET RAILWAY',String(151+i*73),d,V2,'#2a4433'),o,k,u:u*1500}))",").map(([d,o,k,u,r],i)=>({m:mk('MARKET STREET RAILWAY',String(151+i*73),d,V2,'#2a4433'),o,k,r,u:u*(w.part.lane?w.part.four-70:1500)}))"),
 ("w.mt=SURF.t;const len=1500;","w.mt=SURF.t;const len=w.part.lane?w.part.four-70:1500,away=(c,s)=>{const q=(c.f??=run(w,c.o))(clamp(s,8,len));return Math.hypot(q[0]-p.x,q[2]-p.z)>430};"),
 ("if(!ahead)c.u=(c.u+v*dt)%len;","if(!ahead){const n=c.u+v*dt;if(!w.part.lane)c.u=n%len;else{const r=c.r||len,end=c.k>0?r:len,s0=c.k>0?0:len-r;c.u=n>=end&&(n>len-5||c.u<end)&&away(c,c.k>0?end:0)&&away(c,c.k>0?0:r)?s0:Math.min(n,len-5)}}"),
 ("if(this.part.key!=='Q1')return q;","if(this.part.key!=='Q1'&&this.part.key!=='V1')return q;"),("if(this.part.key==='Q1')this.marketMarks()","if(this.part.key==='Q1'||this.part.key==='V1')this.marketMarks()"),("if(this.part.city)this.graves()","if(this.part.city&&this.part.key!=='V1')this.graves()"))
# a tunnel under a city: the second track, the ground and the poles above it keep out of the bore
put('peninsula.js',("pen=w=>/^P\\d/.test(w.part.key),","pen=w=>/^P\\d/.test(w.part.key),dig=w=>/^[PV]\\d/.test(w.part.key),"),("if(f===this.td&&this.own&&pen(this)&&this.line)","if(f===this.td&&this.own&&dig(this)&&this.line)"),("if(!pen(w)||!all.length)return gd.call(this)","if(!dig(w)||!all.length)return gd.call(this)"),
 ("if(!pen(this)||!this.d.tunnels.length)return tr.call(this)","if(!dig(this)||!this.d.tunnels.length)return tr.call(this)"),("s+=6){const p=L.off(s,1.98)","s+=6){const p=L.off(s,pen(this)?1.98:-1.55)"))
put('trolley.js',("n+=45)S.push(this.poleAt(n))","n+=45)if(!this.inT(n,14))S.push(this.poleAt(n))"),("s+45<L.len;s+=45){const a=top2(s)" if 0 else "for(let s=45;s+90<L.len;s+=45){","for(let s=45;s+90<L.len;s+=45){if(this.inT(s,60))continue;"))
put('southcity.js',("R5:[[5070,5215,-1.55,8.6],[5325,5705,-1.55,8.6]]}","R5:[[5070,5215,-1.55,8.6],[5325,5705,-1.55,8.6]],V3:[[300,1125,-1.55,9.4,s=>s<480?.35:s<800?.7:.95],[1640,3275,-1.55,8.4,s=>s>2700?.45:s>2300?.72:.97],[3345,%d,-1.55,7,()=>1]]}"%(L3-6)),
 ("for(const[a,b,c]of main(this)||[]){const L=this.line,G=","for(const[a,b,c,h,f]of main(this)||[]){const L=this.line,G="),(":s<2300?.2:.08:.1)",":s<2300?.2:.08:f?f(s):.1)"),("e*(y?18.9:19.3)","e*(y?18.9:f?h+11.2:19.3)"),("const L=q.L;for(let k=0;k<L.n;k++)this.node(L.x[k],L.z[k],8.5","const L=q.L;for(let k=0;k<L.n;k++)if(!w.part.muni||!w.inT(k*L.st,14))this.node(L.x[k],L.z[k],8.5"))
put('ships.js',("'K3','Q1','Q2']","'K3','Q1','Q2','V1']"))
put('map.js',("g>=13e5&&g<14e5?'sf'","g>=13e5&&g<14e5||g>=192e4&&g<2e6?'sf'"))
s=rd(M+'plan.js');a='paloaltob:1';assert s.count(a)==1;s=s.replace(a,a+',ingleside:1');s=s.replace('(santacruz|geary|','(santacruz|geary|ingleside|');a="const WALK=[";assert s.count(a)==1
s=s.replace(a,a+"['Ferry Building','Ferry Building (K car)',1,.05],['Market Street and California','Ferry Building (K car)',4,.2],['Market and Montgomery','Market and Montgomery (K car)',1,.05],['Powell and Market','Market and Fifth (K car)',2,.1],['San Francisco','Market and Fifth (K car)',19,.9],");open(R+'plan.js','w').write(s)
s=rd(M+'marks.js');a='const MARKS=[\n';assert s.count(a)==1;open(R+'marks.js','w').write(s.replace(a,a+rd(H+'marks_kin.txt').strip()+'\n') if os.path.exists(H+'marks_kin.txt') else s)
put('hotels.js',("'Market and Montgomery':'Palace Hotel'","'Market and Montgomery':'Palace Hotel','Market and Montgomery (K car)':'Palace Hotel'"))
