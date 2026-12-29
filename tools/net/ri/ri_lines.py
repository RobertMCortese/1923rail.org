"""Stops, lengths and names of the East Bay's city lines: writes ebnet.js and the loop.json entries at the end. RIDE=folder"""
from ri_lib import *;import pickle,re,os,json
from scipy.spatial import cKDTree
from ri_routes import R as RT
NEW,LINES,PS=pickle.load(open('/tmp/w/net/ri/plan.pkl','rb'));RIDE=os.environ.get('RIDE','/work/ride')+'/'
# name, sign at the outer/first end, sign at the last end, minutes between cars (all guesses), tag of its stops, names of the ends where the streets do not give one
I={'Ri':('San Pablo Avenue and Richmond','COUNTY LINE','RICHMOND',12,'Richmond',('San Pablo and County Line','Standard Oil Refinery')),'Gc':('San Pablo and Grand Canyon Park','SAN PABLO','EAST RICHMOND',20,'East Richmond',('Church Lane and Market','Grand Canyon Park')),
'Oh':('Ohio and Sixth Street, Richmond','POTRERO AVE.','NORTH RICHMOND',20,'Sixth Street',('14th and Potrero',None))}
WORD=dict(zip(range(1,12),['First','Second','Third','Fourth','Fifth','Sixth','Seventh','Eighth','Ninth','Tenth','Eleventh']))
OLDN={'S Marina Way':'14th','Marina Way':'14th','S Harbor Way':'Tenth','Harbor Way':'Tenth','Mc Bryde Ave':'McBryde','el Cerrito Plaza':'','Eastshore Blvd':'','S 11 Th St':'11th','Carlson Blvd':'Pullman','14th way':'14th','Garrard way':'Garrard','Standard way':'Standard','Park Avenue way':'McBryde','Church Ln':'Church Lane','Martin Luther King Jr Way':'Grove','International Blvd':'East 14th','Frank Ogawa':'14th','W Grand Ave':'22nd','Mandela Pkwy':'Cypress','Lakeshore Ave':'Lake Shore','State Rte 24':'','State Rte 13':'','Highway 13':'','Walavista Ave':'Walla Vista','Ashby':'Ashby','Leona way':'Leona','the dam':'the lake','Twelfth':'Twelfth','East 14th':'East 14th','12th St':'Twelfth','Hearst Ave':'Hearst','W Macarthur Blvd':'38th'}
SUF=re.compile(r' (Ave|St|Blvd|Way|Rd|Ln|Dr|Ter|Pl|Ct|Cir|Pkwy|Plz)$');NO=re.compile(r'Fwy|Ramp|^I-|Connector|Path|Trail|Aly| Ct$| Ln$|Driveway|Access|Hwy|Frontage|Plz|Cir$| Pl$|Parking|Tunnel|Bridge|Mall|Station|Embarcadero|Private|^Alley|State Rte|Bay Trail',re.I)
def nice(n,p):
    n=re.sub(r'^S (\d)',r'\1',n)
    if n in OLDN:return OLDN[n]
    if 'Macarthur' in n:return '38th' if p[0]<-23100 else 'Moss' if p[0]<-22000 else 'Hopkins'
    if n=='7th Ave':return 'Seventh Avenue'
    m=re.match(r'^(E |W )?(\d+)(st|nd|rd|th) (St|Ave|Ter|Way)$',n)
    if m:
        k=int(m[2]);w=WORD.get(k,m[2]+m[3]);return ('East '+m[2]+m[3] if m[1]=='E ' else w)+(' Avenue' if m[4]=='Ave' else '')
    m=re.match(r'^(\d+)(st|nd|rd|th)$',n)
    if m:return WORD.get(int(m[1]),n)+(' Avenue' if p[0]>-23150 and p[1]<77600 else '')
    return SUF.sub('',n)
W={n:sum(float(np.hypot(*np.diff(np.array(l,float),axis=0).T).sum()) for l in S[n] if len(l)>1) for n in S}
BIG=[(n,np.array(LineString(l).segmentize(6).coords)) for n in S for l in S[n] if len(l)>1 and W[n]>120 and not NO.search(n)]
WIDE={'Macdonald Ave':10,'Potrero Ave':8.2,'Carlson Blvd':8.2,'23rd St':8.2,'Broadway':9.6,'San Pablo Ave':9.1,'Telegraph Ave':8.6,'Shattuck Ave':9.6,'University Ave':9.1,'Martin Luther King Jr Way':8.6,'Grand Ave':9.1,'Adeline St':10,'12th St':8.2,'14th St':8.2,'Foothill Blvd':8.2,'the dam':9.1,'Park Blvd':8,'Fruitvale Ave':7.6,'Lakeshore Ave':8.2,'Hearst Ave':8,'7th St':9}
def crossings(P):
    T=cKDTree(P);o={};g=np.gradient(P,axis=0);g/=np.linalg.norm(g,axis=1)[:,None]
    for n,l in BIG:
        d,i=T.query(l);k=np.flatnonzero(d<6)
        if not len(k):continue
        j=k[d[k].argmin()];a=max(0,j-4);b=min(len(l)-1,j+4);v=l[b]-l[a];v=v/(np.hypot(*v)+1e-9)
        if abs(v[0]*g[i[j]][1]-v[1]*g[i[j]][0])>.45:o.setdefault(n,[]).append(int(i[j])*5)
    out=[]
    for n,v in o.items():
        q=[]
        for s in sorted(v):
            if not q or s-q[-1]>60:q.append(s)
        out+=[(s,n) for s in q]
    return sorted(out)
pts=[];nm=[];tg=[]
for n,l in [(n,np.array(LineString(l).segmentize(6).coords)) for n in S for l in S[n] if len(l)>1 and not re.search('Fwy|Ramp|^I-',n)]:
    g=np.gradient(l,axis=0);g/=np.linalg.norm(g,axis=1)[:,None]+1e-9;pts.append(l);nm+=[n]*len(l);tg.append(g)
ST=cKDTree(np.vstack(pts));TG=np.vstack(tg)
def on(P,i):
    i=int(min(len(P)-1,max(0,i)));a=P[max(0,i-3)];b=P[min(len(P)-1,i+3)];v=(b-a)/(np.hypot(*(b-a))+1e-9);best=None
    for j in ST.query_ball_point(P[i],16):
        if abs(TG[j]@v)>.85:
            d=np.hypot(*(ST.data[j]-P[i]))
            if best is None or d<best[0]:best=(d,nm[j])
    return best and best[1]
def main():
    allP={n:PS[n][0] for n in LINES};TA={n:cKDTree(p) for n,p in allP.items()};loop=json.load(open(RIDE+'loop.json'));loop['parts']=[p for p in loop['parts'] if p['base']<3330000];OFF={p['key']:p for p in loop['parts'] if p.get('key')}
    base=3330000.;parts=[];js=[];rep=[]
    for no in I:
        P=allP[no];n=len(P);L=(n-1)*5;X=crossings(P);pp=LINES[no];sw=[pp[i+1][3]*5+(60 if pp[i+1][0][0]=='O' else 40) for i in range(len(pp)-1)];far=lambda s:all(abs(s-q)>75 for q in sw)
        ang=np.unwrap(np.arctan2(*np.diff(P,axis=0).T));turn=np.array([abs(ang[min(n-2,i+5)]-ang[max(0,i-5)]) for i in range(n)])
        name=lambda s:nice(on(P,s/5) or '',P[int(min(n-1,s/5))])
        def bonus(s,m):
            v=W[m]/2500
            for q,t in TA.items():
                if q!=no and t.query(P[int(s/5)])[0]<14:v+=1.2
            return v
        C=[(s-14,m) for s,m in X if 0<s-14<L-30 and turn[int((s-14)/5)]<.2 and nice(m,P[int(s/5)]) not in('',name(s-14)) and name(s-14)]
        C2=C;C=[(s,m) for s,m in C if W[m]>700]
        def label(s,m):
            a,b=name(s),nice(m,P[int(s/5)])
            if a=='the lake':return 'Lake Merritt dam'
            return f'{a} and {b}'
        def end(e):
            if I[no][5][e]:return I[no][5][e]
            s=25 if e==0 else L-25;a=name(s) or name(60 if e==0 else L-60);c=P[0 if e==0 else -1];k=[(ST.data[j],nm[j]) for j in ST.query_ball_point(c,45)];k=sorted((float(np.hypot(*(p-c)))-min(1,W.get(q,0)/3000)*14,q) for p,q in k if nice(q,c)!=a and not NO.search(q))
            return f'{a} and {nice(k[0][1],c)}' if k else {'Eighth':'Eighth and Lincoln'}.get(a,a)
        st=[(40,end(0))];last=40
        while True:
            c=[(s,m) for s,m in C if last+330<=s<=last+760 and far(s) and s<L-260]
            if not c:c=[(s,m) for s,m in C2 if last+380<=s<=last+800 and far(s) and s<L-260]
            if not c:
                c=[(s,m) for s,m in C if last+760<s<L-260 and far(s)][:1]
                if not c:break
            s,m=max(c,key=lambda q:bonus(*q));st.append((s,label(s,m)));last=s
        st.append((L-42,end(1)));seen=set();s2=[]
        for s,m in st:
            q=f'{m} (Key {I[no][4]} car)'
            if q in seen:continue
            seen.add(q);s2.append((int(s),q))
        st=s2;PT=[]
        for i,(k,a,b,i0,i1) in enumerate(pp):
            if i==0:R0=base+a*5
            bs=R0+i0*5-a*5;lo=0 if i==0 else sw[i-1];hi=sw[i] if i<len(sw) else 1e9
            PT.append(dict(key=k,base=float(bs),as_=int(k[0]!='O' or NEW[k]['line']!=no),st=[[m,int(R0+s-bs)] for s,m in st if lo<=s<hi],cut=None if hi>1e8 else R0+hi))
        E=[]
        for q in PT:
            k=q['key']
            if k=='I4':pk={a:v for a,v in OFF[k].items() if a not in('as','stations','base')};wd=None
            else:
                pk=json.load(open(f'/tmp/w/net/part{k}.json'));Kp=NEW[k]['p'];wd=[]
                for u in range(0,int(pk['len']),40):
                    c=Kp[min(len(Kp)-1,u//5)];w_=WIDE.get(on(Kp,u//5),6.9 if k!='OR6' else 6.75)
                    if not wd or wd[-1][1]!=w_:wd.append([u,w_])
                wd=[w for i_,w in enumerate(wd) if i_==len(wd)-1 or wd[i_+1][0]-w[0]>60 or i_==0];wd=[w for i_,w in enumerate(wd) if not i_ or w[1]!=wd[i_-1][1]]
            parts.append({**pk,'base':q['base'],**({'as':1} if q['as_'] else {}),'stations':[[m,s,1,0] for m,s in q['st']]});E.append(dict(key=k,as_=q['as_'],cut=q['cut'],len=pk['len'],wide=wd))
        js.append(dict(no=no,at=base,L=L,parts=E));rep.append((no,L,base,[(m.split(' (Key')[0],s) for s,m in st]));base=np.ceil((PT[-1]['base']+parts[-1]['len']+1500)/1000)*1000
    return loop,parts,js,rep
if __name__=='__main__':
    loop,parts,js,rep=main()
    for r in rep:print(*r[:3],', '.join(f'{m} {s}' for m,s in r[3]))
    use={}
    for l in js:
        for p in l['parts']:use.setdefault(p['key'],[]).append(l['no'])
    out=[];num=lambda n:str(300+sum(map(ord,n))*37%420)
    for l in js:
        no=l['no'];Q=[]
        for p in l['parts']:
            oth=[n for n in use[p['key']] if n!=no] or [no];o={'key':p['key'],'mates':[[num(no),*I[no][1:3]],[num(oth[0]+'x'),*(I[oth[0]][1:3])]],'ends':[I[no][2],I[no][1]],'no':num(no+'y')}
            if p['as_']:o['as']=1
            if p['key']!='I4':o.update(wide=p['wide'],streets=[[0,int(p['len'])]],double=[0,int(p['len'])])
            if p['cut']:o['cut']=round(p['cut'],1)
            Q.append(o)
        out.append(dict(id='k'+no.lower(),name=I[no][0]+' streetcar',dest=I[no][2],at=l['at'],every=round(I[no][3]/60,4),first=round(5.7+len(out)*7%11/60,3),parts=Q))
    SP=[]
    for p in loop['parts']+parts:
        if not p.get('pts'):continue
        q=np.array(p['pts'],float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]
        for t in p['stations']:SP.append((t[0],np.interp(t[1],d,q[:,0]),np.interp(t[1],d,q[:,1]),p['base']))
    A=np.array([a[1:3] for a in SP]);lid=lambda b:next((o['id'] for o in reversed(out) if b>=o['at']),'x'+str(int(b//10000)));best={}
    for i,j in cKDTree(A).query_pairs(190):
        if SP[j][3]<3330000 and SP[i][3]<3330000 or SP[i][0]==SP[j][0]:continue
        a,b=lid(SP[i][3]),lid(SP[j][3])
        if a==b:continue
        d=float(np.hypot(*(A[i]-A[j])));best[(SP[i][0],b)]=min(d,best.get((SP[i][0],b),1e9));best[(SP[j][0],a)]=min(d,best.get((SP[j][0],a),1e9));best[(SP[i][0],SP[j][0],1)]=(d,a,b)
    WK=[[k[0],k[1],max(1,round(v[0]/70)),round(v[0]*1.2/1609,2)] for k,v in best.items() if len(k)==3 and (v[0]<=best[(k[0],v[2])]+1 or v[0]<=best[(k[1],v[1])]+1)]
    pc=[]
    for l in js:
        b=l['at'];pc+=[[b,9],[b+200,13]]
        if l['L']>5000:pc+=[[b+2600,17],[b+l['L']-400,11]]
    J=lambda v:json.dumps(v,separators=(',',':'),ensure_ascii=False)
    open(RIDE+'rinet.js','w').write('''// Richmond's streetcars of 1923, once the East Shore and Suburban, made by tools/net/ri (ri_routes.py holds the streets; ri_lines.py writes this file).
// Where the cars stopped, how often they ran, their numbers and signs are guesses. The streets are on record (notes/notes_richmond.md).
'use strict';
EBLINES.push(
 '''+',\n '.join(J(o) for o in out)+''');
for(const l of EBLINES)if(l.at>=3330000)for(const p of l.parts){p.steamToo=1;p.wet={OR2:.3,OR3:.6}[p.key]||0} // the railroads beside the streets
Object.assign(EBPLACES,'''+J({k:v for k,v in __import__('json').load(open('/tmp/w/net/ri/places.json')).items() if k in('alvarado','nicholl')})+''');
EBWALK.push(["Macdonald and Fifth (Key Richmond car)","Sixth and Bissell (Key Sixth Street car)",3,.12],...'''+J(WK)+''');
EBPACE.push(...'''+J(pc)+''');
''')
    loop['parts']+=parts;json.dump(loop,open(RIDE+'loop.json','w'),separators=(',',':'));B=[p['base'] for p in loop['parts']];N=[t[0] for p in loop['parts'] for t in p['stations']]
    print([(loop['parts'][i]['key'],b) for i,b in enumerate(B) if i and b<B[i-1]]);print('ascending',B==sorted(B),len(B),'last',B[-1],'walks',len(WK),'stops',sum(len(p['stations']) for p in parts),os.path.getsize(RIDE+'rinet.js'),os.path.getsize(RIDE+'loop.json'),'doubles',[n for n in set(N) if N.count(n)>1 and 'Key' in n])
