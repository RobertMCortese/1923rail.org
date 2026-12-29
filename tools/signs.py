import json,re,numpy as np,collections
from scipy.spatial import cKDTree
R='/work/ride/';P=json.load(open(R+'loop.json'))['parts'];road=json.load(open('/tmp/w/roadnames.json'))
from pyproj import Transformer
T=Transformer.from_crs('EPSG:4326','EPSG:26910',always_xy=True);OX,OZ=map(round,T.transform(-122.002,37.106))
bad=re.compile(r'\b(Cahill Park|Orchard City|Tennant Station|Parkmoor|Lakehouse|Pamlar|Old W|Expy|Expressway|Hwy|Highway|Fwy|Freeway|Ramp|Rte|Route|I-|US-|SR|Ln|Cir|Ct|Pl|Loop|Trl|Way|Pkwy|Aly|Dwy|Driveway|Svc|Service|Lot|Ter|Trail|Off|On|State|Paseo|Bike|Path|Plz|Mall)\b',re.I)
def dens(p,st=6):
    p=np.array(p,float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];n=max(2,int(d[-1]/st)+1);t=np.linspace(0,d[-1],n);return np.c_[np.interp(t,d,p[:,0]),np.interp(t,d,p[:,1])]
def index(L):
    X=[];TT=[];N=[]
    for i,(n,p) in enumerate(L):
        q=dens(p);t=np.gradient(q,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]+1e-9;X.append(q);TT.append(t);N+= [i]*len(q)
    return cKDTree(np.vstack(X)),np.vstack(TT),np.array(N)
M=[(n,p) for n,p in road if not bad.search(n) and len(p)>1]
o=[]
for e in json.load(open('/tmp/w/ohmr/r.json'))['elements']:
    t=e['tags']
    if t.get('start_date','0')[:4]<='1919' and t.get('end_date','9999')[:4]>'1919':
        x,z=T.transform([g['lon'] for g in e['geometry']],[g['lat'] for g in e['geometry']]);o.append((t['name'],[[a-OX,b-OZ] for a,b in zip(x,z)]))
print(len(M),len(o));IM,IO=index(M),index(o)
ORD=dict(zip('1st 2nd 3rd 4th 5th 6th 7th 8th 9th 10th 11th 12th 13th 14th 15th 16th'.split(),'FIRST SECOND THIRD FOURTH FIFTH SIXTH SEVENTH EIGHTH NINTH TENTH ELEVENTH TWELFTH THIRTEENTH FOURTEENTH FIFTEENTH SIXTEENTH'.split()))
AB={'STREET':'ST','AVENUE':'AVE','ROAD':'RD','NORTH':'N','SOUTH':'S','EAST':'E','WEST':'W','SAINT':'ST','DRIVE':'DR','BOULEVARD':'BLVD','LANE':'LN'}
def nice(n):
    w=[];
    for q in re.sub(r'[^\w\s\'-]','',n).split():
        q=ORD.get(q.lower(),q.upper());w.append(AB.get(q,q))
    if w and w[0] in('N','S','E','W') and len(w)>2:w=w[1:]
    if len(w)<2 or len(w[0])<2:return None
    return ' '.join(w).replace('LOS GATOS SARATOGA','SARATOGA')
def name(pt,t,R=26):
    for (tree,TT,N),L,r in((IO,o,24),(IM,M,R)):
        d,i=tree.query(pt,k=24,distance_upper_bound=r)
        for a,b in zip(d,i):
            if np.isfinite(a) and abs((TT[b]*t).sum())>.9:
                nn=nice(L[N[b]][0])
                if nn:return nn,L is o
    return None
def line_names(p,dx,dz,R=26):
    q=dens(p,12);t=np.gradient(q,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]+1e-9;v=[name(a+[dx,dz],b,R) for a,b in zip(q,t)]
    return q,t,v
out={}
for k in range(1,11):
    p=P[k-1];f=R+('town%d.json'%k if k>2 else 'town.json');Tn=json.load(open(f));Tn=Tn if k>2 else Tn[k-1]
    L=json.load(open(R+('line%d.json'%k if k>1 else 'line.json')));lx=np.c_[L['x'],L['z']];tr=cKDTree(lx)
    A=[]
    for ri,r in enumerate(Tn['roads']):
        if r['k'] in('path','lane'):continue
        q,t,v=line_names(r['p'],p['dx'],p['dz'],38 if k<3 else 26);A.append((r,q,t,v))
    # smooth: name must hold for 4 of 7 neighbours
    S=[]
    for r,q,t,v in A:
        s=[]
        for i in range(len(v)):
            c=collections.Counter(x[0] if x else None for x in v[max(0,i-3):i+4]).most_common(1)[0];s.append(c[0] if c[1]>=min(4,len(v)) else None)
        if r['k']=='hwy':s=['MONTEREY RD']*len(v)
        if r['k']=='fourth':s=['FOURTH ST']*len(v)
        S.append((r,q,t,s))
    tot=sum(len(s) for *_,s in S);nm=sum(x is not None for *_,s in S for x in s)
    # crossings of the rails, and corners
    X=[];cr=0
    for r,q,t,s in S:
        d,_=tr.query(q);run=False;i=0
        while i<len(q):
            if d[i]<9 and (i==0 or d[i-1]>=9):
                j=i
                while j+1<len(q) and d[j+1]<9:j+=1
                m=i+int(np.argmin(d[i:j+1]));cr+=1
                if s[m] and j-i<6:X.append(['x',round(q[m][0],1),round(q[m][1],1),round(t[m][0],3),round(t[m][1],3),r['w'],s[m]])
                i=j
            i+=1
    # corners
    QP=np.vstack([q for _,q,_,_ in S]);QI=np.concatenate([[n]*len(q) for n,(_,q,_,_) in enumerate(S)]);QJ=np.concatenate([np.arange(len(q)) for _,q,_,_ in S]);kt=cKDTree(QP);used=[]
    for a,b in sorted(kt.query_pairs(9),key=lambda e:np.hypot(*(QP[e[0]]-QP[e[1]]))):
        if QI[a]==QI[b]:continue
        ra,_,ta,sa=S[QI[a]];rb,_,tb,sb=S[QI[b]];n1,n2=sa[QJ[a]],sb[QJ[b]]
        if not n1 or not n2 or n1==n2:continue
        c=(QP[a]+QP[b])/2;u=ta[QJ[a]];w=tb[QJ[b]]
        if abs((u*w).sum())>.75 or any(np.hypot(*(c-e))<26 for e in used):continue
        if tr.query(c)[0]>650:continue
        used.append(c);X.append(['c',round(c[0],1),round(c[1],1),round(u[0],3),round(u[1],3),ra['w'],n1,round(w[0],3),round(w[1],3),rb['w'],n2])
    out[k-1]=X;N=sorted({x[6] for x in X}|{x[10] for x in X if len(x)>7})
    print(k,'named %d/%d'%(nm,tot),'rail crossings',cr,'named',sum(x[0]=='x' for x in X),'corners',sum(x[0]=='c' for x in X),'names',len(N),N[:45] if k<3 or k==10 else '',[x[1:3]+x[6:7]+x[10:] for x in X if x[1]+p['dx']<2200 and x[2]+p['dz']>11800] if k in(1,10) else '')
json.dump(out,open('/tmp/w/signs.json','w'))
