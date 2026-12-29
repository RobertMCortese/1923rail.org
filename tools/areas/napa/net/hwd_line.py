"""Hayward streetcar of 1923 (Key System, once the Oakland, San Leandro and Haywards Electric Railway): from the south end of Hayward along Mission Boulevard, East 14th Street
and the 12th Street dam to Broadway, on the federal road file. Shortest way over the named streets. Writes /tmp/w/net/hwd/line.json (5 m steps, middle of the street)."""
import json,numpy as np
from shapely.geometry import LineString
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
from scipy.ndimage import gaussian_filter1d as g1
O='/tmp/w/net/hwd/';S=json.load(open(O+'streets.json'))
K=['Mission Blvd','E 14th St','E 14th','International Blvd','1st Ave','Lake Merritt Blvd','12th St','E 12th St']
V=[];E=[]
for k in K:
    for l in S.get(k,[]):
        q=np.array(LineString(l).segmentize(15).coords)
        if len(q)<2:continue
        b=len(V);V+=list(q);E+=[(b+i,b+i+1,np.hypot(*(q[i+1]-q[i]))) for i in range(len(q)-1)]
V=np.array(V)
for i,j in cKDTree(V).query_pairs(22):E.append((i,j,np.hypot(*(V[i]-V[j]))*1.25+3))
E=np.array(E);G=coo_matrix((E[:,2],(E[:,0].astype(int),E[:,1].astype(int))),shape=(len(V),)*2).tocsr()
def way(*Q):
    out=[]
    for a,b in zip(Q[:-1],Q[1:]):
        i,j=cKDTree(V).query([a,b])[1];d,p=dijkstra(G,directed=False,indices=i,return_predecessors=True);assert np.isfinite(d[j]),(a,b)
        w=[j]
        while w[-1]!=i:w.append(p[w[-1]])
        out+=[V[k] for k in w[::-1]]
    return np.array(out)
pts=lambda k:np.vstack([np.array(LineString(q).segmentize(3).coords) for q in S[k]])
def X(a,b):
    d,i=cKDTree(pts(b)).query(pts(a));j=d.argmin();return (pts(a)[j]+pts(b)[i[j]])/2,round(d[j])
if __name__=='__main__':
    for a,b in(('Mission Blvd','B St'),('Mission Blvd','E St'),('Mission Blvd','Fletcher Ln'),('Mission Blvd','Jackson St'),('Mission Blvd','E Lewelling Blvd'),('E 14th St','Estudillo Ave'),('E 14th St','Davis St'),('E 14th St','Bancroft Ave'),('12th St','Broadway'),('12th St','Washington St'),('International Blvd','Fruitvale Ave'),('International Blvd','High St'),('International Blvd','14th Ave')):
        try:print(a,b,X(a,b))
        except KeyError as e:print('no',e)
    P=way((-7560,62420),(-14443,68739),(-20600,74500),X('International Blvd','14th Ave')[0],X('12th St','Broadway')[0]);d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];k=np.r_[True,np.diff(d)>1e-6];u=np.arange(0,d[-1],5.);Q=np.c_[np.interp(u,d[k],P[k,0]),np.interp(u,d[k],P[k,1])]
    # two one-way halves of a divided road wander: run down the middle
    allp=np.vstack([np.array(LineString(l).segmentize(3).coords) for k_ in K[:4] for l in S.get(k_,[])]);tr=cKDTree(allp);t=np.gradient(g1(Q,6,axis=0),axis=0);t/=np.linalg.norm(t,axis=1)[:,None];n=np.c_[t[:,1],-t[:,0]];off=np.zeros(len(Q))
    for i in range(len(Q)):
        q=allp[tr.query_ball_point(Q[i],26)]-Q[i]
        v=q@n[i];w=abs(q@t[i])<5;off[i]=(v[w].min()+v[w].max())/2 if w.any() else 0
    from scipy.ndimage import median_filter
    off=g1(median_filter(off,41),12);Q=Q+n*off[:,None];
    # the 12th Street dam as it lay in 1915, a little north of today's road
    DAM=np.array([(-23272,76630),(-23370,76582),(-23447,76612),(-23600,76668),(-23712,76698),(-23850,76748)],float);i0=int(np.hypot(*(Q-DAM[0]).T).argmin());i1=int(np.hypot(*(Q-DAM[-1]).T).argmin());print('dam',i0*5,i1*5,np.hypot(*(Q[i1]-DAM[-1])).round());Q=np.vstack([Q[:i0-1],DAM,Q[i1+6:]])
    # the federal file wavers by a metre or two: straight runs between its real bends
    # straight streets between the real bends: corners picked at 9 m, then moved so that the straights fit the road's middle best (carriageways of today's divided road jump from side to side)
    np.save(O+'middle.npy',Q)
    def straight(Q,tol=9.):
        C=np.array(LineString(Q).simplify(tol).coords)
        for it in range(900):
            I=[int(np.hypot(*(Q-c).T).argmin()) for c in C];I[0]=0;I[-1]=len(Q)-1;M=[]
            bad=[k for k in range(1,len(I)) if I[k]<=I[k-1]]
            if bad:C=np.delete(C,min(bad[0],len(C)-2),0);continue
            for a,b in zip(I[:-1],I[1:]):   # the line through the points between two corners, outliers counted less
                q=Q[a:b+1];w=np.ones(len(q))
                for _ in range(15):
                    m=(q*w[:,None]).sum(0)/w.sum();e=np.linalg.svd((q-m)*np.sqrt(w)[:,None],full_matrices=False)[2][0];e=e*np.sign(e@(q[-1]-q[0]));r=abs((q-m)@[e[1],-e[0]]);w=1/(1+(r/1.2)**2)
                M.append((m,e,b-a))
            weak=[k for k in range(len(M)-1) if abs(M[k][1][0]*M[k+1][1][1]-M[k][1][1]*M[k+1][1][0])<.02]
            short=[k for k in range(len(M)) if M[k][2]<14]
            if short and len(M)>2:k=short[0];C=np.delete(C,min(max(1,k if k==len(M)-1 else k+1),len(C)-2),0);continue
            if weak:k=min(weak,key=lambda k:abs(M[k][1][0]*M[k+1][1][1]-M[k][1][1]*M[k+1][1][0]));C=np.delete(C,k+1,0);continue
            D=[M[0][0]+M[0][1]*((Q[0]-M[0][0])@M[0][1])]
            for (m,e,_),(n,f,_) in zip(M[:-1],M[1:]):x=np.linalg.solve(np.c_[e,-f],n-m);D.append(m+e*x[0])
            D.append(M[-1][0]+M[-1][1]*((Q[-1]-M[-1][0])@M[-1][1]));D=np.array(D)
            if it>3 and np.abs(D-C).max()<1:break
            C=D
        g=LineString(D);from shapely.geometry import Point;r=[g.distance(Point(q)) for q in Q[::4]];print('straights',len(D)-1,'off the file by',np.percentile(r,[50,95,100]).round(1));return D
    j0=int(np.hypot(*(Q-DAM[0]).T).argmin());j1=int(np.hypot(*(Q-DAM[-1]).T).argmin());Q=np.vstack([straight(Q[:j0+1]),DAM[1:-1],straight(Q[j1:])]);print(Q.round().tolist())
    Q=np.array(LineString(Q).segmentize(1).coords);Q=np.c_[g1(Q[:,0],14,mode='nearest'),g1(Q[:,1],14,mode='nearest')];d=np.r_[0,np.cumsum(np.hypot(*np.diff(Q,axis=0).T))];u=np.arange(0,d[-1],5.);Q=np.c_[np.interp(u,d,Q[:,0]),np.interp(u,d,Q[:,1])]
    json.dump(dict(x=Q[:,0].round(2).tolist(),z=Q[:,1].round(2).tolist()),open(O+'line.json','w'));t=np.gradient(Q,axis=0);h=np.unwrap(np.arctan2(t[:,0],t[:,1]));c=abs(np.gradient(g1(h,2)))/5
    print('len',len(Q)*5,'offset',off.min().round(1),off.max().round(1));print('bends',[(i*5,round(1/c[i]),Q[i].round().tolist()) for i in range(3,len(c)-3) if c[i]>1/120 and c[i]==c[max(0,i-20):i+21].max()])
