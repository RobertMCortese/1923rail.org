"""Adds San Francisco's D, C and A streetcars (new landscapes X5, X6, X7; Q1 and Q2 used again) to the ride. usage: join_gca.py LIVE_FOLDER TARGET_FOLDER. The live folder is only read; it must already hold the H Potrero line (hpo.js).
In TARGET_FOLDER: gca.js of this folder, and line, town, height, plants and far of X5, X6 and X7."""
import json,sys,os,re,copy
M,R=[a.rstrip('/')+'/' for a in sys.argv[1:3]];H=os.path.dirname(os.path.abspath(__file__))+'/'
rd=lambda f:open(f).read()
W_=set()
def put(f,*ab):
    s=rd((R if f in W_ else M)+f);W_.add(f)
    for a,b in ab:
        assert s.count(a)==1,(f,s.count(a),a[:90]);s=s.replace(a,b)
    open(R+f,'w').write(s)
m=json.load(open(M+'loop.json'));PT=m['parts'];keys=[p.get('key') for p in PT];assert 'X4' in keys,'add the H line first';assert 'X5' not in keys
N={p['key']:p for p in json.load(open(H+'loop_gca.json'))};first=lambda k:next(p for p in PT if p.get('key')==k and not p.get('as'))
s=rd(M+'parts.js');Q={k:re.search(r"^ inland\(\{key:'%s',[^\n]*\}\),"%k,s,re.M)[0] for k in('Q1','Q2')}
def again(k,base,tag,upto):
    p=copy.deepcopy(first(k));p['base']=base;p['as']=1;p['stations']=[[f"{q[0]} ({tag} car)",*q[1:]] for q in p['stations'] if q[1]<upto];return p
L5,L6,L7=[int(N[k]['len']) for k in('X5','X6','X7')];X=dict(crops='{hay:1}',beast='[]')
new=lambda k,w,L:" inland({key:'%s',electric:1,city:'muni',sea:.1,wide:%s,wet:0,streets:[[0,%d]],double:[0,%d],crops:{hay:1},beast:[]}),"%(k,w,L,L)
# each line: its first metre, its landscapes with the metre where the ride leaves them
LN=[dict(id='geary2',name='C Geary and California streetcar',dest='C GEARY-CALIF.',at=1890000,first=5.97,parts=[('Q1',1890000,None,4600),('Q2',1894200,N['X6']['base']+200,1845),('X6',)]),
 dict(id='geary3',name='D Geary and Van Ness streetcar',dest='D GEARY-VAN NESS',at=1985000,first=6.07,parts=[('Q1',1985000,N['X5']['base']+200,2500),('X5',)]),
 dict(id='geary4',name='A Geary and Tenth Avenue streetcar',dest='A GEARY-10TH AVE.',at=1992000,first=6.0,parts=[('Q1',1992000,None,4600),('Q2',1996200,N['X7']['base']+200,2500),('X7',)])]
TXT={'X5':(" // the D line: Van Ness Avenue, Union, Steiner and Greenwich Streets to the Presidio, metres from 1985000 (gca.js)",new('X5','[[0,6.9],[342,14],[1738,6.9]]',L5)),
 'X6':(" // the C line: Second Avenue, Cornwall and California Streets to 33rd Avenue, metres from 1890000 (gca.js)",new('X6','[[0,8.4],[304,6.9],[1010,8.2]]',L6)),
 'X7':(" // the A line: Tenth Avenue to Golden Gate Park, metres from 1992000 (gca.js)",new('X7','[[0,8.4],[304,6.9]]',L7))}
for l in LN:
    AT=l['at'];B=[p['base'] for p in PT];n=sum(b<AT for b in B);assert all(b<AT for b in B[:n]),'landscapes are not in the order of their metres'
    P=[];T=[]
    for q in l['parts']:
        if len(q)==1:P.append(N[q[0]]);T+=list(TXT[q[0]]);continue
        k,base,cut,upto=q;P.append(again(k,base,l['dest'][0],upto));T.append(Q[k].replace("{key:'%s',"%k,"{key:'%s',as:1,%s"%(k,'cut:%d,'%cut if cut else ''),1))
    if len(P)==3:T[0],T[1]=T[0],T[1]
    prev=PT[n-1]['key'];Lp=s.split('\n');y=[i for i,v in enumerate(Lp) if v.startswith(" inland({key:'%s'"%prev) and 'as:1' not in v[:40]];assert len(y)==1,(prev,y);T=[t for t in T if t.startswith(' //')]+[t for t in T if not t.startswith(' //')];Lp[y[0]+1:y[0]+1]=T;s='\n'.join(Lp);PT[n:n]=P;c=len(P);print(l['name'],'landscapes',n,'to',n+c-1,'after',prev)
    k=s.index('const LINES=[');e=k+re.search(r'[})]\];',s[k:]).end();t=s[k:e];t=re.sub(r"\ba:(\d+),b:(\d+)",lambda v:'a:%d,b:%d'%tuple(int(x)+(c if int(x)>=n else 0) for x in v.groups()),t)
    # San Jose's streetcars stand in LINES as a short list of [name, title, first, last landscape, metres]
    t=re.sub(r"(\['\w+','[^']*',)(\d+),(\d+),(\d+(?:e\d+)?)",lambda v:'%s%d,%d,%s'%(v[1],int(v[2])+(c if int(v[2])>=n else 0),int(v[3])+(c if int(v[3])>=n else 0),v[4]),t)
    line="{id:'%s',name:'%s',by:'San Francisco Municipal Railway',a:%d,b:%d,electric:1,town:1,stop:7.24,at:%d,dest:'%s',hours:Array.from({length:108},(_,i)=>%s+i/6)}"%(l['id'],l['name'],n,n+c-1,AT,l['dest'],l['first'])
    z=[v for v in re.finditer(r"\{id:'\w+'[^{}]*?at:(\d+(?:e\d+)?)\b",t) if float(v[1])>AT];q=t.find(' ...(k=>MSRLINES');assert z or q>0
    t=t[:z[0].start()]+line+",\n "+t[z[0].start():] if z else t[:q]+' '+line+',\n'+t[q:]
    s=s[:k]+t+s[e:]
open(R+'parts.js','w').write(s);json.dump(m,open(R+'loop.json','w'),separators=(',',':'))
put('index.html',('<script src="msrmarks.js"></script>','<script src="msrmarks.js"></script><script src="gca.js"></script>'))
s=rd(M+'pace.js')
def pace(E):
    global s
    AT=E[0][0];i=s.index(',...MSRPACE') if ',...MSRPACE' in s else s.index(']]};')+1
    for v in re.finditer(r",\[(\d{7,}),",s):
        if int(v[1])>AT:i=v.start();break
    s=s[:i]+''.join(',[%d,%g]'%tuple(x) for x in E)+s[i:]
def bends(b,L):return [x for q,v in L for x in((b+q-22,6.5),(b+q+20,v))]
b5,b6,b7=[int(N[k]['base']) for k in('X5','X6','X7')];TR=json.load(open(H+'turns.json'))
pace([(1890000,14),(1891040,18),(1894800,22)]+bends(b6,[(q,16) for q in TR['X6']])+[(b6+L6-70,8)])
pace([(1985000,14),(1986040,18)]+bends(b5,[(q,15) for q in TR['X5']])+[(b5+L5-70,8)])
pace([(1992000,14),(1993040,18),(1996800,22)]+bends(b7,[(q,16) for q in TR['X7']])+[(b7+L7-70,8)])
open(R+'pace.js','w').write(s)
put('muni.js',("C=(/^X[34]$/.test(w.part.key)?","C=({X5:[['73','D VAN NESS'],['104','D VAN NESS']],X6:[['131','C GEARY-CALIF.'],['88','C GEARY-CALIF.']],X7:[['52','A GEARY-10TH AVE.'],['67','A GEARY-10TH AVE.']]}[w.part.key]||(/^X[34]$/.test(w.part.key)?"),(":[['96','B GEARY'],['131','C GEARY-CALIF.']]).map(",":[['96','B GEARY'],['131','C GEARY-CALIF.']])).map("))
put('cable.js',("p.face([v[i][j],v[i+1][j],v[i+1][j+1],v[i][j+1]],j?st2:stone,[0,1,0])","{const a=v[i][j],b=v[i+1][j],c=v[i+1][j+1],d=v[i][j+1],k=j?st2:stone;p.face([a,b,c],k,[0,1,0]).face([a,c,d],k,[0,1,0])}"),("p.mesh('ballast',this.sc,this.stone)","(p.n.forEach((v,i,n)=>{if(i%3===1&&v<0){n[i]=-v;n[i-1]*=-1;n[i+1]*=-1}}),p.mesh('ballast',this.sc,this.stone))"),("Math.abs(q[0]-u)<14)","Math.abs(q[0]-u)<10)"),("!/^X[34]$/.test(this.part.key)","!/^X[345]$/.test(this.part.key)"))
put('ships.js',("'X3','X4'","'X3','X4','X5'"))
s=rd(M+'plan.js')
WK=[['Ferry Building','Ferry Building (%s car)',1,.02],['Market and Montgomery','Market and Montgomery (%s car)',1,.02],['Geary and Powell','Geary and Powell (%s car)',1,.02],['Geary and Leavenworth','Geary and Leavenworth (%s car)',1,.02]];FAR=[['Geary and Van Ness','Geary and Van Ness (%s car)',1,.02],['Geary and Fillmore','Geary and Fillmore (%s car)',1,.02],['Geary and Divisadero','Geary and Divisadero (%s car)',1,.02],['Geary and Presidio','Geary and Presidio (%s car)',1,.02],['Geary and Arguello','Geary and Arguello (%s car)',1,.02]]
K=[[a,b%c,x,y] for c in 'CDA' for a,b,x,y in WK]+[[a,b%c,x,y] for c in 'CA' for a,b,x,y in FAR]
K+=[['Geary and Van Ness','Geary and Van Ness (D car)',1,.02],['Van Ness and Geary','Geary and Van Ness (D car)',1,.03],['Van Ness and Sutter','Van Ness and Sutter (D car)',1,.02],['Van Ness and California','Van Ness and California (D car)',1,.02],['Van Ness Avenue','Van Ness and California (D car)',1,.03],['Van Ness and Broadway','Van Ness and Broadway (D car)',1,.02],['Union and Octavia','Union and Octavia (D car)',1,.02],['Union and Fillmore','Union and Fillmore (D car)',1,.02],['Greenwich and Lyon, the Presidio','Greenwich and Lyon, the Presidio (D car)',1,.02],['Union and Divisadero','Greenwich and Divisadero',5,.2],
 ['Geary and 10th Avenue','Geary and Tenth Avenue (A car)',1,.02],['Geary and Arguello','Geary and Second Avenue',4,.18],['California and Third Avenue (1 car)','Second Avenue and Clement',4,.18],['Clement and Seventh Avenue (1 car)','California and Sixth Avenue',5,.22],['Clement and 25th Avenue (1 car)','California and 25th Avenue',4,.17],['Clement and 33rd Avenue (1 car)','California and 33rd Avenue',4,.18],['Clement and 19th Avenue (1 car)','California and 19th Avenue',4,.17]]
# riders change straight from one shared stop to another: every walk that starts at a Geary stop also starts at the C, D and A cars' stops there
import re
_t={a:[c for c in 'CDA' if [a,a+' (%s car)'%c] in [k[:2] for k in K]] for a in sorted({k[0] for k in K})}
_t={a:v for a,v in _t.items() if v and a.startswith(('Ferry','Market','Geary'))}
_w=s[s.index('const WALK=[')+11:];_w=_w[:_w.index(']]')+2]
_have={frozenset(k[:2]) for k in K}
for m in re.finditer(r"""\[(["'])(.*?)\1,(["'])(.*?)\3,([\d.]+),([\d.]+)""",_w):
    p,q,x,y=m[2],m[4],float(m[5]),float(m[6])
    for u,v in((p,q),(q,p)):
        for c in _t.get(u,[]):
            n=u+' (%s car)'%c
            if frozenset((n,v)) not in _have:_have.add(frozenset((n,v)));K.append([v,n,x if x%1 else int(x),y])
for u,v in _t.items():
    for i,c in enumerate(v):
        for d in v[i+1:]:K.append([u+' (%s car)'%c,u+' (%s car)'%d,1,.02])
print(len(K),'walks')
ids='geary2:1,geary3:1,geary4:1'
for a,b in(('potrero:1','potrero:1,'+ids),('|potrero|','|potrero|geary2|geary3|geary4|'),("const WALK=[","const WALK=["+json.dumps(K,separators=(',',':'),ensure_ascii=False)[1:-1]+',')):assert s.count(a)==1,a;s=s.replace(a,b)
open(R+'plan.js','w').write(s)
s=rd(M+'marks.js');a='const MARKS=[\n';assert s.count(a)==1;open(R+'marks.js','w').write(s.replace(a,a+rd(H+'marks_gca.txt').strip().rstrip(',')+',\n'))
