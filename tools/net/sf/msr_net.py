"""Cuts every line into landscapes and re-uses the ones that already lie on its way. Writes plan.json: new landscapes with their points, and for each line its parts [key, from, to]."""
from msr_route import *;from msr_routes import R as RT
import sys,pickle
OLD=['A1','R1','R2','V1','V3','Q1','Q2']
def lib(P):
    t=np.gradient(P,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]+1e-9;return P,t,cKDTree(P)
LIB={k:lib(line_of(k)[0]) for k in OLD};NEW={};LINES={};PS={}
def run(P,i,k,tol):
    """how far the way P follows landscape k from point i on: (points, place in k at the start, at the end)"""
    Q,t,tr=LIB[k];g=np.gradient(P,axis=0);g/=np.linalg.norm(g,axis=1)[:,None]+1e-9;d,j=tr.query(P[i:]);ok=(d<tol)&((g[i:]*t[j]).sum(1)>.97)
    n=len(ok) if ok.all() else int(np.argmin(ok));return n,j[0],j[max(0,n-1)]
def snap(P):
    """where a line shares its street with one already built, put it on that one's rails"""
    P=P.copy()
    for k in OLD:
        Q,t,tr=LIB[k];g=np.gradient(P,axis=0);g/=np.linalg.norm(g,axis=1)[:,None]+1e-9;d,j=tr.query(P);m=(d<6)&((g*t[j]).sum(1)>.97)
        z=np.flatnonzero(np.diff(np.r_[0,m.astype(int),0]));w=np.zeros(len(P))
        for a,b in zip(z[::2],z[1::2]):
            if b-a>50:w[a+(6 if a else 0):b-(6 if b<len(P) else 0)]=1
        if not w.any():continue
        n=np.c_[g[:,1],-g[:,0]];off=((Q[j]-P)*n).sum(1);off=np.where(m,off,0);w=gf(w,4,mode='nearest')*(w>0) if 0 else gf(w,4,mode='nearest');lo=np.interp(np.arange(len(P)),np.flatnonzero(w>.5),off[w>.5]);P=P+n*(lo*w)[:,None]
    return P
MAXL=int(sys.argv[1]) if len(sys.argv)>1 else 4700
for no,r in RT.items():
    if no in('18','29'):continue
    P,W=route(r);P=snap(P);PS[no]=(P,W);L=(len(P)-1)*5;i=0;parts=[];e=np.gradient(P,axis=0)
    while i<len(P)-12:
        best=None
        for k in LIB:
            n,a,b=run(P,i,k,1.6 if k in OLD else .8)
            left=len(P)-i
            if n*5>=min(900 if k in OLD else 2000,left*5-60) and (best is None or n>best[0]):best=(n,k,a,b)
        if best and best[0]*5>=100:
            n,k,a,b=best;parts.append([k,int(a),int(b),i,i+n-1]);i=i+n-1
            if i>=len(P)-12:break
            i=max(0,i-36);continue
        # a new stretch, up to where a longer known one begins
        nxt=None;end=min(len(P),i+MAXL//5)
        if len(P)-end<300:end=len(P)
        for j in range(i+80,end,10):
            m=max((run(P,j,k,1.6 if k in OLD else .8)[0] for k in LIB),default=0)
            if m*5>=2200 or (m>=len(P)-j-12 and m*5>900):end=j+100;nxt=j;break
        a=max(0,i-60);k=f'N{len(NEW)+1:02d}';NEW[k]=dict(p=P[a:end],line=no);LIB[k]=lib(P[a:end]);parts.append([k,i-a,end-a-1,i,end-1])
        if end>=len(P)-12:break
        i=nxt if nxt is not None and end<len(P) else end-90
    LINES[no]=parts;print(no,L,[(q[0],q[1]*5,q[2]*5) for q in parts])
# two lines that ran wholly on rails of others: 18 from Fifth and Market on the San Mateo cars' way to Daly City, 29 on the 16's from Wilde Avenue to Broadway and Davis
a,b=[line_of(k)[0] for k in('R1','R2')];P=np.vstack([a[:1000],b[60:1233]]);print('18 joint',np.hypot(*(a[1000]-b[60])));PS['18']=(P,route(RT['18'])[1]);LINES['18']=[['R1',0,1175,0,1175],['R2',60,1232,1000,1172+1000]]
P,_=PS['16'];W=route(RT['29'])[1];t=cKDTree(P);i0,i1=[int(t.query(w)[1]) for w in(W[0],W[-1])];i1-=3;PS['29']=(P[i0:i1+1],W);q=[]
for k,x,y,u,v in LINES['16']:
    if v<i0 or u>i1:continue
    c=max(0,i0-u);q.append([k,x+c,min(y,x+i1-u),u+c-i0,min(v,i1)-i0])
LINES['29']=q;print('29',(i1-i0)*5,q)
print(len(NEW),'new',sum(len(v['p'])*5 for v in NEW.values()));pickle.dump((NEW,LINES,PS),open('/tmp/w/net/msr_plan.pkl','wb'))
