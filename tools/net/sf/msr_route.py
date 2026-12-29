"""A car line's way through San Francisco from the names of its streets. route([start, street, street, ..., end]) gives the middle of the street every 5 m."""
from sf_lib import *
import heapq
from scipy.ndimage import gaussian_filter1d as gf
def names(k):
    k=k if isinstance(k,tuple) else(k,);return [n for a in k for n in S if n==a or n==a+' St' or (a.endswith('*') and n.startswith(a[:-1]))]
_P={}
# San Bruno Avenue as surveyed in 1915, under the freeway of today
S['San Bruno']=S['San Bruno']+[[[-36276,71041],[-36237,71050],[-36166,70980],[-36132,70888],[-36142,70788],[-36156,70690],[-36175,70592],[-36204,70496],[-36249,70407],[-36299,70321],[-36349,70234],[-36394,70145],[-36413,70048],[-36422,69948],[-36418,69848],[-36407,69749],[-36420,69640],[-36470,69590]]]
# from the survey of 1915: the way of its own between Geneva Avenue and Walbridge Street, which is the east end of Geneva Avenue today
_q=lambda *p:[[x*2.5-40600+90,68500-y*2.5+90] for x,y in p]
S['Private Way']=[_q((752,632),(790,655),(880,680),(960,712),(1005,748),(1045,785),(1095,797))]
S['Walbridge']=[[p for p in l if p[0]>-37880] for l in S['Geneva']];S['Walbridge']=[l for l in S['Walbridge'] if len(l)>1]
S['Geneva']=[[p for p in l if p[0]<-38560] for l in S['Geneva']];S['Geneva']=[l for l in S['Geneva'] if len(l)>1]
def spts(k):
    if k not in _P:
        ls=[np.asarray(l,float) for n in names(k) for l in S[n] if len(l)>1];assert ls,k
        _P[k]=(ls,np.vstack([np.array(LineString(l).segmentize(4).coords) for l in ls]))
    return _P[k]
def cross(a,b,near=None,w=.6):
    """where two streets meet; the meeting nearest to `near` when they meet more than once"""
    A,B=spts(a)[1],spts(b)[1];d,i=cKDTree(B).query(A);c=(A+B[i])/2;m=d<max(d.min()+6,30)
    if near is None:return c[d.argmin()]
    q=d+np.hypot(*(c-near).T)*w*.05+np.where(m,0,1e4);return c[q.argmin()]
def leg(k,a,b):
    """along street k from a to b by the shortest way on the map"""
    ls,_=spts(k);nodes={};pts=[];adj={}
    def nd(p):
        q=(round(p[0]*2),round(p[1]*2))
        if q not in nodes:nodes[q]=len(pts);pts.append(p);adj[nodes[q]]=[]
        return nodes[q]
    for l in ls:
        l=np.array(LineString(l).segmentize(12).coords);ii=[nd(p) for p in l]
        for u,v in zip(ii,ii[1:]):
            d=float(np.hypot(*(pts[u]-pts[v])))
            adj[u].append((v,d));adj[v].append((u,d))
    A=np.array(pts);t=cKDTree(A)
    for u,v in t.query_pairs(28):
        d=float(np.hypot(*(A[u]-A[v])));adj[u].append((v,d*2.5+4));adj[v].append((u,d*2.5+4))
    # gaps in the street of today: a bridge between loose ends
    s,e=t.query(a)[1],t.query(b)[1]
    for reach in(0,60,140,320,700):
        if reach:
            for u,v in t.query_pairs(reach):
                d=float(np.hypot(*(A[u]-A[v])))
                if d>reach*.4:adj[u].append((v,d*4+30));adj[v].append((u,d*4+30))
        D={s:0};pr={};h=[(0,s)]
        while h:
            c,u=heapq.heappop(h)
            if u==e:break
            if c>D[u]:continue
            for v,w in adj[u]:
                if c+w<D.get(v,1e18):D[v]=c+w;pr[v]=u;heapq.heappush(h,(c+w,v))
        if e in pr or s==e:break
    else:raise SystemExit(f'no way along {k}')
    o=[e]
    while o[-1]!=s:o.append(pr[o[-1]])
    P=A[o[::-1]]
    if len(P)<3:return np.array([a,b])
    # a street in two halves: ride down the middle
    l=LineString(P);n=max(2,int(l.length//10));P=np.array([l.interpolate(q).coords[0] for q in np.linspace(0,l.length,n)]);Q=spts(k)[1];tq=cKDTree(Q);g=np.gradient(gf(P,2,axis=0,mode='nearest'),axis=0);g/=np.linalg.norm(g,axis=1)[:,None]+1e-9;off=[]
    for p,x in zip(P,g):
        i=tq.query_ball_point(p,34);r=Q[i]-p;al=r@x;la=r@np.array([x[1],-x[0]]);z=la[abs(al)<3.5];off.append((z.max()+z.min())/2 if len(z) and 5<z.max()-z.min()<34 else 0)
    from scipy.ndimage import median_filter
    off=gf(median_filter(np.array(off),9,mode='nearest'),3,mode='nearest');return P+np.c_[g[:,1],-g[:,0]]*off[:,None]
def ease(P,rmin=11.5):
    P=P.copy()
    for _ in range(60):
        g=np.diff(P,axis=0);h=np.unwrap(np.arctan2(g[:,1],g[:,0]));k=abs(np.diff(h))/np.hypot(*g.T)[1:];b=np.flatnonzero(k>1/rmin)+1
        if not len(b):break
        m=np.zeros(len(P));
        for i in b:m[max(1,i-4):i+5]=1
        m[0]=m[-1]=0;q=P.copy();q[1:-1]=(P[:-2]+2*P[1:-1]+P[2:])/4;P=P+(q-P)*m[:,None]
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];s=np.arange(0,d[-1],5);return np.c_[np.interp(s,d,P[:,0]),np.interp(s,d,P[:,1])]
def route(R,sm=8.5):
    """R: [start, k1, k2, ..., end]; start and end are a street that crosses or a point. ('street',[x,z]) says which crossing with the next street is meant"""
    ks=[q[0] if isinstance(q,tuple) and isinstance(q[1],(list,np.ndarray)) else q for q in R[1:-1]];hint=[np.array(q[1],float) if isinstance(q,tuple) and isinstance(q[1],(list,np.ndarray)) else None for q in R[1:-1]]
    pt=lambda q,k,near=None:np.array(q,float) if isinstance(q,(list,np.ndarray)) else cross(k,q,near)
    a=pt(R[0],ks[0],hint[0] if len(ks)==1 else None);W=[a]
    for i in range(len(ks)-1):W.append(cross(ks[i],ks[i+1],hint[i] if hint[i] is not None else W[-1]))
    W.append(cross(ks[-1],R[-1][0],np.array(R[-1][1],float),9) if isinstance(R[-1],tuple) and isinstance(R[-1][1],list) else pt(R[-1],ks[-1],W[-1]));out=[]
    for i,k in enumerate(ks):
        q=leg(k,W[i],W[i+1]);q[0]=W[i];q[-1]=W[i+1]
        q=np.array(LineString(q).simplify(1.2).coords);out+=list(q if i==0 else q[1:])
    l=LineString(np.array(out));q=np.array([l.interpolate(e).coords[0] for e in np.arange(0,l.length,.5)]);q=gf(q,sm*2,axis=0,mode='nearest')   # curves of about 15 m at the corners
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];s=np.arange(0,d[-1],5);P=np.c_[np.interp(s,d,q[:,0]),np.interp(s,d,q[:,1])]
    P=right(P,1.55);d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];s=np.arange(0,d[-1],5);P=np.c_[np.interp(s,d,P[:,0]),np.interp(s,d,P[:,1])];return ease(P),W
