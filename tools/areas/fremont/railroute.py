import pickle,numpy as np,shapely
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
from scipy.spatial import cKDTree
R=pickle.load(open('/tmp/w/net/fre/tnmrail.pkl','rb'))
V=[];E=[]
for r in R:
    q=np.array(r);b=len(V);V+=list(q);E+=[(b+i,b+i+1,np.hypot(*(q[i+1]-q[i]))) for i in range(len(q)-1)]
V=np.array(V)
for i,j in cKDTree(V).query_pairs(12):E.append((i,j,np.hypot(*(V[i]-V[j]))+.5))
E=np.array(E);n=len(V);G=coo_matrix((E[:,2],(E[:,0].astype(int),E[:,1].astype(int))),shape=(n,n)).tocsr()
def route(*pts):
    out=[];t=cKDTree(V);k=[t.query(p)[1] for p in pts];print('ends off',[int(t.query(p)[0]) for p in pts])
    for a,b in zip(k,k[1:]):
        d,p=dijkstra(G,False,a,return_predecessors=True);print('route',d[b]);q=[b]
        while q[-1]!=a and q[-1]>=0:q.append(p[q[-1]])
        out+=q[::-1]
    P=V[out];return P[np.r_[True,np.hypot(*np.diff(P,axis=0).T)>.5]]
if __name__=='__main__':
    A=route((5150,27700),(1866,36800),(-3300,46520),(-6900,54290),(-10900,58600));print(len(A));np.save('/tmp/w/net/fre/tr.npy',A)
    B=route((-3942,47032),(-3198,46727),(117,50759),(2222,51793),(1600,52480));print(len(B));np.save('/tmp/w/net/fre/tr2.npy',B)
    print(B.round().astype(int).tolist())
