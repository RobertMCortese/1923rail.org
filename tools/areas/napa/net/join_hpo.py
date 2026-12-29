"""Adds San Francisco's H Potrero streetcar (landscapes X3, X4) to the ride. usage: join_hpo.py LIVE_FOLDER TEST_FOLDER. The live folder is only read; it must already hold the F Stockton line (fst.js).
In TEST_FOLDER: hpo.js of this folder, and line, town, height, plants and far of X3 and X4."""
import json,sys,os,re
M,R=[a.rstrip('/')+'/' for a in sys.argv[1:3]];H=os.path.dirname(os.path.abspath(__file__))+'/'
rd=lambda f:open(f).read()
W_=set()
def put(f,*ab):
    s=rd((R if f in W_ else M)+f);W_.add(f)
    for a,b in ab:
        assert s.count(a)==1,(f,s.count(a),a[:90]);s=s.replace(a,b)
    open(R+f,'w').write(s)
m=json.load(open(M+'loop.json'));B=[p['base'] for p in m['parts']];assert any(p.get('key')=='Y3' for p in m['parts']),'add the F line first';assert not any(p.get('key')=='X3' for p in m['parts']);P=json.load(open(H+'loop_hpo.json'));AT=1975e3
n=sum(b<AT for b in B);assert all(b<AT for b in B[:n])   # landscapes stand in the order of their metres
nx=m['parts'][n]['key'] if n<len(B) else None;m['parts'][n:n]=P;json.dump(m,open(R+'loop.json','w'),separators=(',',':'));print('landscapes',n,n+1,'before',nx)
L1,L2=[int(p['len']) for p in P]
new=""" // the H line up Potrero Avenue, along Van Ness Avenue and through Fort Mason, metres from 1975000 (hpo.js)
 inland({key:'X3',sfm:1,electric:1,city:'muni',sea:.1,wide:[[0,9.6],[2350,8.4],[3490,14]],wet:0,streets:[[0,%d]],double:[0,%d],crops:{hay:1},beast:[]}),
 inland({key:'X4',electric:1,city:'muni',sea:.1,way:[3318,%d],steamToo:1,wide:[[0,8.4],[90,14],[3318,6.9]],wet:0,streets:[[0,%d]],double:[0,%d],crops:{hay:1},beast:[]})"""%(L1,L1,L2+1,L2,L2)
s=rd(M+'parts.js');Lp=s.split('\n');y=[i for i,l in enumerate(Lp) if l.startswith(" inland({key:'Y3'")];assert len(y)==1 and Lp[y[0]].endswith(','),'no Y3 line, or it is the last'
assert not any(l.startswith(" inland({key:'X2'") for l in Lp[y[0]:]),'the J line stands after F in parts.js: run order31/fix_order.py first'
Lp[y[0]+1:y[0]+1]=(new+',').split('\n');s='\n'.join(Lp)
k=s.index('const LINES=[');e=k+re.search(r'[})]\];',s[k:]).end();t=s[k:e];t=re.sub(r"\ba:(\d+),b:(\d+)",lambda v:'a:%d,b:%d'%tuple(int(x)+(2 if int(x)>=n else 0) for x in v.groups()),t)
line="{id:'potrero',name:'H Potrero streetcar',by:'San Francisco Municipal Railway',a:%d,b:%d,electric:1,town:1,stop:7.24,at:1975000,dest:'H POTRERO',hours:Array.from({length:120},(_,i)=>5.9+i/6.6)}"%(n,n+1)
z=[v for v in re.finditer(r"\{id:'\w+'[^{}]*?at:(\d+(?:e\d+)?)\b",t) if float(v[1])>AT];q=t.find(' ...(k=>MSRLINES')
if q>0 and not z:t=t[:q]+' '+line+',\n'+t[q:]
else:t=t[:z[0].start()]+line+",\n "+t[z[0].start():] if z else t[:-2]+",\n "+line+"];"
open(R+'parts.js','w').write(s[:k]+t+s[e:])
put('index.html',('<script src="fst.js"></script>','<script src="fst.js"></script><script src="hpo.js"></script>'))
s=rd(M+'pace.js');i=s.index(',...MSRPACE') if ',...MSRPACE' in s else s.index(']]};')+1
for v in re.finditer(r",\[(\d{7,}),",s):
    if int(v[1])>AT:i=v.start();break
PB=[2335,2475,3460,3540];pc=',[1975000,15]'+''.join(',[%d,6.5],[%d,15]'%(1975000+b-22,1975000+b+18) for b in PB)+',[1981690,10],[1982370,6]'
open(R+'pace.js','w').write(s[:i]+pc+s[i:])
put('cable.js',("gaps.push([s-16,s+16])","if(!(this.part.way&&s>this.part.way[0]&&s<this.part.way[1]))gaps.push([s-16,s+16])"),(":[[70,L.len-70]]){",":[[70,L.len-70]]){if(B-A<120)continue;"),("  T(-37535,74386,g=>{g.box(120,24,90,0,12,0,gy)","  if(this.cityHallShape){if(!/^X[34]$/.test(this.part.key))this.fix(-37535,74386,A+Math.PI/2,20,20,12000,g=>this.cityHallShape(g),{far:1})}else T(-37535,74386,g=>{g.box(120,24,90,0,12,0,gy)"))   # City Hall itself in place of a rough block turned the wrong way
put('muni.js',(",P=[],span=[],",",P=[],P2=[],span=[],"),("for(const e of E)P.push(","for(const e of E)(S.concrete?.(w,s)?P2:P).push("),("pm.freezeWorldMatrix();w.groups.push({s:L.len/2,r:1e5,ms:[pm]});","pm.freezeWorldMatrix();w.groups.push({s:L.len/2,r:1e5,ms:[pm]});if(P2.length){const q=S.lampPole().mesh('poles',w.sc,w.solid);w.inst(q,P2);q.freezeWorldMatrix();w.groups.push({s:L.len/2,r:1e5,ms:[q]})}"),("C=(w.part.key==='X2'?","C=(/^X[34]$/.test(w.part.key)?[['98','H POTRERO'],['119','H POTRERO']]:w.part.key==='X2'?"))
if os.path.exists(M+'msrmarks.js'):put('msrmarks.js',("||this.part.key==='X2')this.carLineMarks()","||this.part.key==='X2'||this.part.key==='X3')this.carLineMarks()"),("    WARD.forEach((P,i)=>","    if(this.part.key!=='X3')WARD.forEach((P,i)=>"))   # X3 draws the hospital in more detail
put('ships.js',("'Y2','Y3'","'Y2','Y3','X3','X4'"))
s=rd(M+'plan.js')
for a,b in(('stockton:1','stockton:1,potrero:1'),('|stockton|','|stockton|potrero|'),("const WALK=[","const WALK=[['Van Ness and Geary','Geary and Van Ness',1,.05],['Van Ness and Union','Vallejo and Van Ness',4,.18],['Van Ness and Bay','Van Ness and Chestnut',3,.14],['Mission and Eleventh','Eleventh and Mission',1,.03],['Van Ness and Market (H car)','Market and Van Ness (K car)',2,.06],['Van Ness Avenue','Van Ness and California',1,.03],['Army and Potrero (30 car)','Potrero and Army',1,.02],['Army and Potrero (25 car)','Potrero and Army',1,.02],['Bryant and Ninth (25 car)','Division and Bryant',4,.18],['Bryant and Ninth (30 car)','Division and Bryant',4,.18],[\"O'Farrell and Van Ness (20 car)\",'Van Ness and Geary',2,.07],['Sutter and Van Ness (2 car)','Van Ness and Sutter',1,.02],['Sutter and Van Ness (3 car)','Van Ness and Sutter',1,.02],['McAllister and Van Ness (5 car)','City Hall, Van Ness Avenue',1,.04],")):assert s.count(a)==1,a;s=s.replace(a,b)
open(R+'plan.js','w').write(s)
s=rd(M+'marks.js');a='const MARKS=[\n';assert s.count(a)==1;open(R+'marks.js','w').write(s.replace(a,a+rd(H+'marks_hpo.txt').strip()+'\n') if os.path.exists(H+'marks_hpo.txt') else s)
